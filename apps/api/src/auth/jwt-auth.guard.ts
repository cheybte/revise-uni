import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

export type UtilisateurConnecte = { sub: number; role: string };

// Le « gardien » : laisse passer seulement les demandes avec un jeton valide
// (en-tête « Authorization: Bearer <jeton> »)
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwt: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requete = context.switchToHttp().getRequest<{
      headers: Record<string, string | undefined>;
      utilisateur?: UtilisateurConnecte;
    }>();
    const [type, jeton] = (requete.headers.authorization ?? '').split(' ');
    if (type !== 'Bearer' || !jeton) {
      throw new UnauthorizedException('Tu dois être connecté');
    }
    try {
      requete.utilisateur = await this.jwt.verifyAsync<UtilisateurConnecte>(jeton);
    } catch {
      throw new UnauthorizedException('Session expirée, reconnecte-toi');
    }
    return true;
  }
}