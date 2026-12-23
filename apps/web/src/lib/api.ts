// =====================================================================
//  Toutes les demandes du site vers l'API NestJS passent par ce fichier
// =====================================================================
import { notFound } from "next/navigation";

const API_URL = process.env.API_URL ?? "http://localhost:4000/api/v1";

// ---------- Les types des réponses de l'API ----------

export type Niveau = "LICENCE" | "MASTER";

export type Faculte = {
  id: number;
  nom: string;
  slug: string;
  nombreSpecialites: number;
};

export type FaculteDetail = {
  id: number;
  nom: string;
  slug: string;
  specialites: {
    id: number;
    nom: string;
    slug: string;
    niveau: Niveau;
    nombreMatieres: number;
  }[];
};

export type Compteurs = {
  cours: number;
  devoirs: number;
  examens: number;
  rattrapages: number;
  corrections: number;
};

export type SpecialiteDetail = {
  id: number;
  nom: string;
  slug: string;
  niveau: Niveau;
  nombreSemestres: number;
  faculte: { id: number; nom: string; slug: string };
  matieres: {
    id: number;
    nom: string;
    code: string | null;
    semestre: number;
    compteurs: Compteurs;
  }[];
};

export type MatiereDetail = {
  id: number;
  nom: string;
  code: string | null;
  semestre: number;
  specialite: { id: number; nom: string; slug: string; niveau: Niveau };
  faculte: { id: number; nom: string; slug: string };
};

export type DocumentResume = { id: number; titre: string; tailleOctets: number };

export type Sujet = DocumentResume & { correction: DocumentResume | null };

export type GroupeAnnee = { annee: string; documents: Sujet[] };

export type DocumentsMatiere = {
  matiere: { id: number; nom: string; semestre: number };
  cours: DocumentResume[];
  devoirs: GroupeAnnee[];
  examens: GroupeAnnee[];
  rattrapages: GroupeAnnee[];
};

// ---------- La fonction commune ----------

async function lire<T>(chemin: string): Promise<T> {
  const reponse = await fetch(`${API_URL}${chemin}`);

  // L'API dit « introuvable » : on affiche la page 404 du site
  if (reponse.status === 404) notFound();

  if (!reponse.ok) {
    throw new Error(`Erreur de l'API (${reponse.status}) sur ${chemin}`);
  }
  return (await reponse.json()) as T;
}

// ---------- Une fonction par route de l'API ----------

export function getFacultes() {
  return lire<Faculte[]>("/facultes");
}

export function getFaculte(slug: string, niveau: string) {
  return lire<FaculteDetail>(
    `/facultes/${encodeURIComponent(slug)}?niveau=${niveau}`,
  );
}

export function getSpecialite(id: string, semestre: number) {
  return lire<SpecialiteDetail>(
    `/specialites/${encodeURIComponent(id)}?semestre=${semestre}`,
  );
}

export function getMatiere(id: string) {
  return lire<MatiereDetail>(`/matieres/${encodeURIComponent(id)}`);
}

export function getDocumentsMatiere(id: string) {
  return lire<DocumentsMatiere>(`/matieres/${encodeURIComponent(id)}/documents`);
}