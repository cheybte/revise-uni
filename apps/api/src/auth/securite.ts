// ===================================================================
//  Petites fonctions de sécurité (toutes intégrées à Node.js)
// ===================================================================
import {
  createHash,
  randomBytes,
  randomInt,
  scrypt,
  timingSafeEqual,
} from 'node:crypto';
import { promisify } from 'node:util';

const scryptAsync = promisify(scrypt) as (
  motDePasse: string,
  sel: Buffer,
  longueur: number,
  options: { N: number; r: number; p: number; maxmem: number },
) => Promise<Buffer>;

// Réglages de scrypt (recommandés par l'OWASP)
const N = 2 ** 15;
const R = 8;
const P = 1;
const LONGUEUR = 64;
const MAXMEM = 64 * 1024 * 1024;

// Transforme un mot de passe en « empreinte » impossible à inverser.
// Format stocké : scrypt$N$r$p$sel$empreinte
export async function hacherMotDePasse(motDePasse: string): Promise<string> {
  const sel = randomBytes(16);
  const empreinte = await scryptAsync(motDePasse, sel, LONGUEUR, {
    N, r: R, p: P, maxmem: MAXMEM,
  });
  return ['scrypt', N, R, P, sel.toString('base64'), empreinte.toString('base64')].join('$');
}

// Vérifie un mot de passe contre l'empreinte stockée
export async function verifierMotDePasse(
  motDePasse: string,
  stocke: string,
): Promise<boolean> {
  const [algo, n, r, p, sel, empreinte] = stocke.split('$');
  if (algo !== 'scrypt' || !sel || !empreinte) return false;
  const attendue = Buffer.from(empreinte, 'base64');
  const calculee = await scryptAsync(motDePasse, Buffer.from(sel, 'base64'), attendue.length, {
    N: Number(n), r: Number(r), p: Number(p), maxmem: MAXMEM,
  });
  return timingSafeEqual(attendue, calculee);
}

// Code OTP à 6 chiffres : « 048213 »
export function genererCode(): string {
  return randomInt(0, 1_000_000).toString().padStart(6, '0');
}

// Empreinte SHA-256 (pour stocker les codes et les jetons sans les garder en clair)
export function sha256(valeur: string): string {
  return createHash('sha256').update(valeur).digest('hex');
}

// Compare deux empreintes sans laisser deviner le résultat par le temps de calcul
export function egalSecurise(a: string, b: string): boolean {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  return ba.length === bb.length && timingSafeEqual(ba, bb);
}

// Jeton long et aléatoire (pour rester connecté 30 jours)
export function genererJeton(): string {
  return randomBytes(32).toString('base64url');
}