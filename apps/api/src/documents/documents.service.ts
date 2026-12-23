import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

type Sujet = {
  id: number;
  titre: string;
  anneeUniversitaire: string | null;
  tailleOctets: number;
};

type Correction = { id: number; titre: string; tailleOctets: number };

// Range les sujets par année : [{ annee: "2025-2026", documents: [...] }, ...]
function grouperParAnnee(
  sujets: Sujet[],
  corrections: Map<number, Correction>,
) {
  const groupes = new Map<string, unknown[]>();
  for (const sujet of sujets) {
    const annee = sujet.anneeUniversitaire ?? 'Sans année';
    if (!groupes.has(annee)) groupes.set(annee, []);
    groupes.get(annee)!.push({
      id: sujet.id,
      titre: sujet.titre,
      tailleOctets: sujet.tailleOctets,
      correction: corrections.get(sujet.id) ?? null,
    });
  }
  return [...groupes.entries()].map(([annee, documents]) => ({
    annee,
    documents,
  }));
}

@Injectable()
export class DocumentsService {
  constructor(private readonly prisma: PrismaService) {}

  // Tous les documents publiés d'une matière, rangés par type puis par année
  async documentsDeMatiere(matiereId: number) {
    const matiere = await this.prisma.matiere.findUnique({
      where: { id: matiereId },
      select: { id: true, nom: true, semestre: true },
    });
    if (!matiere) {
      throw new NotFoundException('Matière introuvable');
    }

    const documents = await this.prisma.document.findMany({
      where: { matiereId, estPublie: true },
      orderBy: [{ anneeUniversitaire: 'desc' }, { titre: 'asc' }],
      // On n'envoie JAMAIS cleStockage : l'adresse du PDF reste secrète
      select: {
        id: true,
        type: true,
        titre: true,
        anneeUniversitaire: true,
        tailleOctets: true,
        correctionDeId: true,
      },
    });

    // On range les corrections selon le sujet qu'elles corrigent
    const corrections = new Map<number, Correction>();
    for (const d of documents) {
      if (d.type === 'CORRECTION' && d.correctionDeId !== null) {
        corrections.set(d.correctionDeId, {
          id: d.id,
          titre: d.titre,
          tailleOctets: d.tailleOctets,
        });
      }
    }

    const deType = (type: string) => documents.filter((d) => d.type === type);

    return {
      matiere,
      cours: deType('COURS').map((d) => ({
        id: d.id,
        titre: d.titre,
        tailleOctets: d.tailleOctets,
      })),
      devoirs: grouperParAnnee(deType('DEVOIR'), corrections),
      examens: grouperParAnnee(deType('EXAMEN'), corrections),
      rattrapages: grouperParAnnee(deType('RATTRAPAGE'), corrections),
    };
  }
}