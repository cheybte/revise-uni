// ===================================================================
//  Le format attendu pour chaque demande (vérifié automatiquement)
// ===================================================================
import { Transform } from 'class-transformer';
import { IsEmail, IsString, Matches, MaxLength, MinLength } from 'class-validator';

// L'email est toujours nettoyé : espaces retirés, en minuscules
const nettoyerEmail = () =>
  Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value));

const EMAIL_INVALIDE = { message: "L'adresse email n'est pas valide" };
const MOT_DE_PASSE_COURT = {
  message: 'Le mot de passe doit contenir au moins 8 caractères',
};
const CODE_INVALIDE = { message: 'Le code doit contenir 6 chiffres' };

export class InscriptionDto {
  @nettoyerEmail()
  @IsEmail({}, EMAIL_INVALIDE)
  email!: string;

  @IsString()
  @MinLength(8, MOT_DE_PASSE_COURT)
  @MaxLength(128)
  motDePasse!: string;

  @IsString()
  confirmation!: string;
}

export class VerifierCodeDto {
  @nettoyerEmail()
  @IsEmail({}, EMAIL_INVALIDE)
  email!: string;

  @Matches(/^\d{6}$/, CODE_INVALIDE)
  code!: string;
}

export class EmailDto {
  @nettoyerEmail()
  @IsEmail({}, EMAIL_INVALIDE)
  email!: string;
}

export class ConnexionDto {
  @nettoyerEmail()
  @IsEmail({}, EMAIL_INVALIDE)
  email!: string;

  @IsString()
  @MinLength(1, { message: 'Le mot de passe est obligatoire' })
  motDePasse!: string;
}

export class JetonDto {
  @IsString()
  @MinLength(1)
  jetonRafraichissement!: string;
}

export class ReinitialiserDto {
  @nettoyerEmail()
  @IsEmail({}, EMAIL_INVALIDE)
  email!: string;

  @Matches(/^\d{6}$/, CODE_INVALIDE)
  code!: string;

  @IsString()
  @MinLength(8, MOT_DE_PASSE_COURT)
  @MaxLength(128)
  motDePasse!: string;

  @IsString()
  confirmation!: string;
}