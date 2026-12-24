import {
  BadRequestException,
  ConflictException,
  HttpException,
  HttpStatus,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { MailService } from '../mail/mail.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { RedisService } from '../redis/redis.service.js';
import {
  ConnexionDto,
  EmailDto,
  InscriptionDto,
  ReinitialiserDto,
  VerifierCodeDto,
} from './auth.dto.js';
import {
  egalSecurise,
  genererCode,
  genererJeton,
  hacherMotDePasse,
  sha256,
  verifierMotDePasse,
} from './securite.js';

const DUREE_CODE = 5 * 60; // le code OTP expire après 5 minutes
const DELAI_RENVOI = 60; // 1 minute entre deux envois de code
const ESSAIS_MAX = 5; // 5 essais de code au maximum
const DUREE_SESSION_JOURS = 30; // on reste connecté 30 jours

// Ce qu'on garde dans Redis pendant les 5 minutes du code
type CodeEnAttente = {
  codeHache: string;
  essais: number;
  motDePasseHache?: string; // seulement pour l'inscription
};

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly mail: MailService,
    private readonly jwt: JwtService,
  ) {}

  // ================== INSCRIPTION ==================

  // Étape 1 : email + mot de passe → on envoie un code (aucun compte créé)
  async inscrire(dto: InscriptionDto) {
    if (dto.motDePasse !== dto.confirmation) {
      throw new BadRequestException('Les deux mots de passe ne correspondent pas');
    }
    await this.verifierEmailLibre(dto.email);
    await this.bloquerSiTropRapide(`inscription:delai:${dto.email}`);

    const code = genererCode();
    await this.enregistrerCode(`inscription:${dto.email}`, code, {
      motDePasseHache: await hacherMotDePasse(dto.motDePasse),
    });
    await this.mail.envoyerCode(
      dto.email,
      'Ton code de confirmation RéviseUni',
      'Bienvenue sur RéviseUni ! Voici ton code pour confirmer ton adresse email :',
      code,
    );
    return { message: 'Un code de confirmation a été envoyé à ton adresse email.' };
  }

  // Étape 2 : le bon code → le compte est créé et l'étudiant est connecté
  async verifierInscription(dto: VerifierCodeDto) {
    const cle = `inscription:${dto.email}`;
    const attente = await this.verifierCode(cle, dto.code);

    await this.verifierEmailLibre(dto.email);
    const utilisateur = await this.prisma.utilisateur.create({
      data: { email: dto.email, motDePasseHache: attente.motDePasseHache! },
    });
    await this.redis.del(cle, `inscription:delai:${dto.email}`);

    return this.ouvrirSession(utilisateur);
  }

  // Renvoyer un nouveau code (si l'étudiant ne l'a pas reçu)
  async renvoyerCodeInscription(dto: EmailDto) {
    const cle = `inscription:${dto.email}`;
    const attente = await this.lireAttente(cle);
    if (!attente) {
      throw new BadRequestException(
        "Le code a expiré ou n'existe pas. Recommence l'inscription.",
      );
    }
    await this.bloquerSiTropRapide(`inscription:delai:${dto.email}`);

    const code = genererCode();
    await this.enregistrerCode(cle, code, { motDePasseHache: attente.motDePasseHache });
    await this.mail.envoyerCode(
      dto.email,
      'Ton nouveau code de confirmation RéviseUni',
      'Voici ton nouveau code pour confirmer ton adresse email :',
      code,
    );
    return { message: 'Un nouveau code a été envoyé.' };
  }

  // ================== CONNEXION ==================

  async connecter(dto: ConnexionDto) {
    const utilisateur = await this.prisma.utilisateur.findUnique({
      where: { email: dto.email },
    });
    const valide =
      utilisateur !== null &&
      (await verifierMotDePasse(dto.motDePasse, utilisateur.motDePasseHache));

    // Même message dans les deux cas : on ne révèle pas si l'email existe
    if (!utilisateur || !valide) {
      throw new UnauthorizedException('Email ou mot de passe incorrect');
    }
    if (!utilisateur.estActif) {
      throw new UnauthorizedException('Ce compte est désactivé');
    }

    await this.prisma.utilisateur.update({
      where: { id: utilisateur.id },
      data: { derniereConnexion: new Date() },
    });
    return this.ouvrirSession(utilisateur);
  }

  // Le jeton d'accès (15 min) a expiré : on en donne un nouveau
  async rafraichir(jeton: string) {
    const session = await this.prisma.sessionRefresh.findUnique({
      where: { jetonHache: sha256(jeton) },
      include: { utilisateur: true },
    });
    if (!session || session.expireLe < new Date() || !session.utilisateur.estActif) {
      throw new UnauthorizedException('Session expirée, reconnecte-toi');
    }
    if (session.revoque) {
      // Un ancien jeton est réutilisé : quelqu'un l'a peut-être volé.
      // Par sécurité, on ferme toutes les sessions de cet utilisateur.
      await this.fermerToutesLesSessions(session.utilisateurId);
      throw new UnauthorizedException('Session expirée, reconnecte-toi');
    }

    // Rotation : l'ancien jeton ne servira plus jamais
    await this.prisma.sessionRefresh.update({
      where: { id: session.id },
      data: { revoque: true },
    });
    return this.ouvrirSession(session.utilisateur);
  }

  async deconnecter(jeton: string) {
    await this.prisma.sessionRefresh.updateMany({
      where: { jetonHache: sha256(jeton) },
      data: { revoque: true },
    });
    return { message: 'Tu es déconnecté.' };
  }

  async profil(utilisateurId: number) {
    const utilisateur = await this.prisma.utilisateur.findUnique({
      where: { id: utilisateurId },
      select: { id: true, email: true, role: true, langue: true, creeLe: true },
    });
    if (!utilisateur) throw new UnauthorizedException();
    return utilisateur;
  }

  // ================== MOT DE PASSE OUBLIÉ ==================

  // Étape 1 : on envoie un code (seulement si le compte existe)
  async motDePasseOublie(dto: EmailDto) {
    const reponse = {
      message: 'Si un compte existe avec cet email, un code a été envoyé.',
    };
    const utilisateur = await this.prisma.utilisateur.findUnique({
      where: { email: dto.email },
    });
    // On répond la même chose si le compte n'existe pas,
    // pour ne pas révéler quels emails sont inscrits
    if (!utilisateur || !utilisateur.estActif) return reponse;

    await this.bloquerSiTropRapide(`reinit:delai:${dto.email}`);
    const code = genererCode();
    await this.enregistrerCode(`reinit:${dto.email}`, code, {});
    await this.mail.envoyerCode(
      dto.email,
      'Réinitialisation de ton mot de passe RéviseUni',
      'Tu as demandé à changer ton mot de passe. Voici ton code :',
      code,
    );
    return reponse;
  }

  // Étape 2 : le bon code + le nouveau mot de passe
  async reinitialiser(dto: ReinitialiserDto) {
    if (dto.motDePasse !== dto.confirmation) {
      throw new BadRequestException('Les deux mots de passe ne correspondent pas');
    }
    const cle = `reinit:${dto.email}`;
    await this.verifierCode(cle, dto.code);

    const utilisateur = await this.prisma.utilisateur.update({
      where: { email: dto.email },
      data: { motDePasseHache: await hacherMotDePasse(dto.motDePasse) },
    });
    await this.redis.del(cle, `reinit:delai:${dto.email}`);

    // Par sécurité : tous les appareils connectés sont déconnectés
    await this.fermerToutesLesSessions(utilisateur.id);
    return { message: 'Ton mot de passe a été changé. Tu peux te connecter.' };
  }

  // ================== OUTILS INTERNES ==================

  private async verifierEmailLibre(email: string) {
    const existe = await this.prisma.utilisateur.findUnique({
      where: { email },
      select: { id: true },
    });
    if (existe) {
      throw new ConflictException('Cet email est déjà utilisé');
    }
  }

  // Empêche d'envoyer des codes en boucle (1 par minute)
  private async bloquerSiTropRapide(cle: string) {
    const libre = await this.redis.set(cle, '1', 'EX', DELAI_RENVOI, 'NX');
    if (!libre) {
      throw new HttpException(
        'Attends une minute avant de redemander un code',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
  }

  private async enregistrerCode(
    cle: string,
    code: string,
    extra: Omit<CodeEnAttente, 'codeHache' | 'essais'>,
  ) {
    const valeur: CodeEnAttente = { codeHache: sha256(code), essais: 0, ...extra };
    await this.redis.set(cle, JSON.stringify(valeur), 'EX', DUREE_CODE);
  }

  private async lireAttente(cle: string): Promise<CodeEnAttente | null> {
    const brut = await this.redis.get(cle);
    return brut ? (JSON.parse(brut) as CodeEnAttente) : null;
  }

  // Vérifie le code : expiré ? trop d'essais ? faux ?
  private async verifierCode(cle: string, code: string): Promise<CodeEnAttente> {
    const attente = await this.lireAttente(cle);
    if (!attente) {
      throw new BadRequestException('Le code a expiré. Demande un nouveau code.');
    }
    if (attente.essais >= ESSAIS_MAX) {
      await this.redis.del(cle);
      throw new BadRequestException('Trop d’essais. Demande un nouveau code.');
    }
    if (!egalSecurise(sha256(code), attente.codeHache)) {
      attente.essais += 1;
      // KEEPTTL : on garde le temps restant (le code expire toujours à 5 min)
      await this.redis.set(cle, JSON.stringify(attente), 'KEEPTTL');
      const restants = ESSAIS_MAX - attente.essais;
      throw new BadRequestException(
        restants > 0
          ? `Code incorrect. Il te reste ${restants} essai(s).`
          : 'Trop d’essais. Demande un nouveau code.',
      );
    }
    return attente;
  }

  // Crée les deux jetons : accès (15 min) et rafraîchissement (30 jours)
  private async ouvrirSession(utilisateur: { id: number; email: string; role: string }) {
    const jetonAcces = await this.jwt.signAsync({
      sub: utilisateur.id,
      role: utilisateur.role,
    });

    const jetonRafraichissement = genererJeton();
    await this.prisma.sessionRefresh.create({
      data: {
        utilisateurId: utilisateur.id,
        jetonHache: sha256(jetonRafraichissement),
        expireLe: new Date(Date.now() + DUREE_SESSION_JOURS * 24 * 3600 * 1000),
      },
    });

    return {
      jetonAcces,
      jetonRafraichissement,
      utilisateur: { id: utilisateur.id, email: utilisateur.email, role: utilisateur.role },
    };
  }

  private async fermerToutesLesSessions(utilisateurId: number) {
    await this.prisma.sessionRefresh.updateMany({
      where: { utilisateurId, revoque: false },
      data: { revoque: true },
    });
  }
}