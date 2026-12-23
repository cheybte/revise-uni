import { Injectable, NotFoundException } from '@nestjs/common';
import { Niveau, TypeDocument } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';

// Compte les documents d'une matière par type (pour les petits compteurs 📘 📝 📄)
function compterParType(documents: { type: TypeDocument }[]) {
  const compter = (type: TypeDocument) =>
    documents.filter((d) => d.type === type).length;
  return {
    cours: compter('COURS'),
    devoirs: compter('DEVOIR'),
    examens: compter('EXAMEN'),
    rattrapages: compter('RATTRAPAGE'),
    corrections: compter('CORRECTION'),
  };
}

@Injectable()
export class CatalogueService {
  constructor(private readonly prisma: PrismaService) {}

  // Liste de toutes les facultés (page d'accueil)
  async listerFacultes() {
    const facultes = await this.prisma.faculte.findMany({
      orderBy: [{ ordre: 'asc' }, { nom: 'asc' }],
      select: {
        id: true,
        nom: true,
        slug: true,
        _count: { select: { specialites: true } },
      },
    });

    return facultes.map((f) => ({
      id: f.id,
      nom: f.nom,
      slug: f.slug,
      nombreSpecialites: f._count.specialites,
    }));
  }

  // Une faculté et ses spécialités (filtrées par niveau si demandé)
  async trouverFaculte(slug: string, niveau?: Niveau) {
    const faculte = await this.prisma.faculte.findUnique({
      where: { slug },
      select: {
        id: true,
        nom: true,
        slug: true,
        specialites: {
          where: niveau ? { niveau } : undefined,
          orderBy: { nom: 'asc' },
          select: {
            id: true,
            nom: true,
            slug: true,
            niveau: true,
            _count: { select: { matieres: true } },
          },
        },
      },
    });

    if (!faculte) {
      throw new NotFoundException('Faculté introuvable');
    }

    return {
      id: faculte.id,
      nom: faculte.nom,
      slug: faculte.slug,
      specialites: faculte.specialites.map((s) => ({
        id: s.id,
        nom: s.nom,
        slug: s.slug,
        niveau: s.niveau,
        nombreMatieres: s._count.matieres,
      })),
    };
  }

  // Une spécialité et ses matières (filtrées par semestre si demandé)
  async trouverSpecialite(id: number, semestre?: number) {
    const specialite = await this.prisma.specialite.findUnique({
      where: { id },
      select: {
        id: true,
        nom: true,
        slug: true,
        niveau: true,
        faculte: { select: { id: true, nom: true, slug: true } },
        matieres: {
          where: semestre ? { semestre } : undefined,
          orderBy: [{ semestre: 'asc' }, { nom: 'asc' }],
          select: {
            id: true,
            nom: true,
            code: true,
            semestre: true,
            documents: { where: { estPublie: true }, select: { type: true } },
          },
        },
      },
    });

    if (!specialite) {
      throw new NotFoundException('Spécialité introuvable');
    }

    return {
      id: specialite.id,
      nom: specialite.nom,
      slug: specialite.slug,
      niveau: specialite.niveau,
      // Licence = 6 semestres, Master = 4 semestres
      nombreSemestres: specialite.niveau === 'LICENCE' ? 6 : 4,
      faculte: specialite.faculte,
      matieres: specialite.matieres.map((m) => ({
        id: m.id,
        nom: m.nom,
        code: m.code,
        semestre: m.semestre,
        compteurs: compterParType(m.documents),
      })),
    };
  }

  // Une matière, avec de quoi afficher le fil d'Ariane
  async trouverMatiere(id: number) {
    const matiere = await this.prisma.matiere.findUnique({
      where: { id },
      select: {
        id: true,
        nom: true,
        code: true,
        semestre: true,
        specialite: {
          select: {
            id: true,
            nom: true,
            slug: true,
            niveau: true,
            faculte: { select: { id: true, nom: true, slug: true } },
          },
        },
      },
    });

    if (!matiere) {
      throw new NotFoundException('Matière introuvable');
    }

    const { faculte, ...specialite } = matiere.specialite;
    return {
      id: matiere.id,
      nom: matiere.nom,
      code: matiere.code,
      semestre: matiere.semestre,
      specialite,
      faculte,
    };
  }
}