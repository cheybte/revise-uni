// Petites fonctions d'affichage

export const NOMS_NIVEAUX = { LICENCE: "Licence", MASTER: "Master" } as const;

// 850000 → « 850 Ko », 1500000 → « 1,5 Mo »
export function formaterTaille(octets: number): string {
  if (octets >= 1_000_000) {
    return `${(octets / 1_000_000).toFixed(1).replace(".", ",")} Mo`;
  }
  return `${Math.round(octets / 1000)} Ko`;
}

// 1 → « 1 spécialité », 3 → « 3 spécialités »
export function pluriel(nombre: number, mot: string): string {
  return `${nombre} ${mot}${nombre > 1 ? "s" : ""}`;
}