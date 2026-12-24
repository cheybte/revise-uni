import { Body, Controller, Get, HttpCode, Post, Req, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import {
  ConnexionDto,
  EmailDto,
  InscriptionDto,
  JetonDto,
  ReinitialiserDto,
  VerifierCodeDto,
} from './auth.dto.js';
import { AuthService } from './auth.service.js';
import { JwtAuthGuard, type UtilisateurConnecte } from './jwt-auth.guard.js';

// Toutes les routes commencent par /api/v1/auth
// Limite : 10 demandes par minute et par adresse IP (contre les robots)
@Throttle({ default: { limit: 10, ttl: 60_000 } })
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('inscription')
  @HttpCode(200)
  inscrire(@Body() dto: InscriptionDto) {
    return this.auth.inscrire(dto);
  }

  @Post('inscription/verifier')
  @HttpCode(200)
  verifierInscription(@Body() dto: VerifierCodeDto) {
    return this.auth.verifierInscription(dto);
  }

  @Post('inscription/renvoyer')
  @HttpCode(200)
  renvoyerCode(@Body() dto: EmailDto) {
    return this.auth.renvoyerCodeInscription(dto);
  }

  @Post('connexion')
  @HttpCode(200)
  connecter(@Body() dto: ConnexionDto) {
    return this.auth.connecter(dto);
  }

  @Post('rafraichir')
  @HttpCode(200)
  rafraichir(@Body() dto: JetonDto) {
    return this.auth.rafraichir(dto.jetonRafraichissement);
  }

  @Post('deconnexion')
  @HttpCode(200)
  deconnecter(@Body() dto: JetonDto) {
    return this.auth.deconnecter(dto.jetonRafraichissement);
  }

  @Post('mot-de-passe/oublie')
  @HttpCode(200)
  motDePasseOublie(@Body() dto: EmailDto) {
    return this.auth.motDePasseOublie(dto);
  }

  @Post('mot-de-passe/reinitialiser')
  @HttpCode(200)
  reinitialiser(@Body() dto: ReinitialiserDto) {
    return this.auth.reinitialiser(dto);
  }

  // Route protégée : seulement avec un jeton valide
  @Get('moi')
  @UseGuards(JwtAuthGuard)
  moi(@Req() requete: { utilisateur: UtilisateurConnecte }) {
    return this.auth.profil(requete.utilisateur.sub);
  }
}