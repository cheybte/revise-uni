import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client.js';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

// Fabrique une fausse adresse de PDF (les vrais fichiers arriveront à l'étape 5)
function cle(nom: string): string {
  return `documents/exemple/${nom}.pdf`;
}

async function main() {
  // 1. On vide les tables (dans l'ordre, à cause des liens entre elles)
  await prisma.consultation.deleteMany();
  await prisma.document.deleteMany();
  await prisma.matiere.deleteMany();
  await prisma.specialite.deleteMany();
  await prisma.faculte.deleteMany();

  // 2. Les facultés
  const economie = await prisma.faculte.create({
    data: { nom: 'Économie', slug: 'economie', ordre: 1 },
  });
  await prisma.faculte.create({ data: { nom: 'Droit', slug: 'droit', ordre: 2 } });
  await prisma.faculte.create({ data: { nom: 'Sciences', slug: 'sciences', ordre: 3 } });

  // 3. Les spécialités de la faculté d'Économie
  const gestion = await prisma.specialite.create({
    data: { faculteId: economie.id, niveau: 'LICENCE', nom: 'Gestion', slug: 'gestion' },
  });
  await prisma.specialite.create({
    data: { faculteId: economie.id, niveau: 'LICENCE', nom: 'Finance et comptabilité', slug: 'finance-comptabilite' },
  });
  await prisma.specialite.create({
    data: { faculteId: economie.id, niveau: 'MASTER', nom: 'Économie appliquée', slug: 'economie-appliquee' },
  });

  // 4. Les matières de la Licence Gestion
  const micro = await prisma.matiere.create({
    data: { specialiteId: gestion.id, semestre: 3, code: 'ECO301', nom: 'Microéconomie' },
  });
  await prisma.matiere.createMany({
    data: [
      { specialiteId: gestion.id, semestre: 3, code: 'STA301', nom: 'Statistiques' },
      { specialiteId: gestion.id, semestre: 3, code: 'CPT301', nom: 'Comptabilité générale' },
      { specialiteId: gestion.id, semestre: 1, code: 'ECO101', nom: "Introduction à l'économie" },
      { specialiteId: gestion.id, semestre: 1, code: 'MAT101', nom: 'Mathématiques 1' },
    ],
  });

  // 5. Les documents de Microéconomie
  await prisma.document.create({
    data: { matiereId: micro.id, type: 'COURS', titre: 'Chapitre 1 — Le consommateur', cleStockage: cle('micro-cours-1'), tailleOctets: 850_000 },
  });
  await prisma.document.create({
    data: { matiereId: micro.id, type: 'COURS', titre: 'Chapitre 2 — Le producteur', cleStockage: cle('micro-cours-2'), tailleOctets: 920_000 },
  });

  // Examen 2025-2026 + sa correction
  const exam2026 = await prisma.document.create({
    data: { matiereId: micro.id, type: 'EXAMEN', titre: 'Examen final', anneeUniversitaire: '2025-2026', cleStockage: cle('micro-examen-2026'), tailleOctets: 400_000 },
  });
  await prisma.document.create({
    data: { matiereId: micro.id, type: 'CORRECTION', titre: 'Correction — Examen final', anneeUniversitaire: '2025-2026', cleStockage: cle('micro-examen-2026-corr'), tailleOctets: 600_000, correctionDeId: exam2026.id },
  });

  // Examen 2024-2025 + sa correction
  const exam2025 = await prisma.document.create({
    data: { matiereId: micro.id, type: 'EXAMEN', titre: 'Examen final', anneeUniversitaire: '2024-2025', cleStockage: cle('micro-examen-2025'), tailleOctets: 380_000 },
  });
  await prisma.document.create({
    data: { matiereId: micro.id, type: 'CORRECTION', titre: 'Correction — Examen final', anneeUniversitaire: '2024-2025', cleStockage: cle('micro-examen-2025-corr'), tailleOctets: 550_000, correctionDeId: exam2025.id },
  });

  // Rattrapage 2024-2025, SANS correction
  await prisma.document.create({
    data: { matiereId: micro.id, type: 'RATTRAPAGE', titre: 'Rattrapage', anneeUniversitaire: '2024-2025', cleStockage: cle('micro-rattrapage-2025'), tailleOctets: 350_000 },
  });

  // Devoir 2025-2026 + sa correction
  const devoir = await prisma.document.create({
    data: { matiereId: micro.id, type: 'DEVOIR', titre: 'Devoir 1', anneeUniversitaire: '2025-2026', cleStockage: cle('micro-devoir-1'), tailleOctets: 200_000 },
  });
  await prisma.document.create({
    data: { matiereId: micro.id, type: 'CORRECTION', titre: 'Correction — Devoir 1', anneeUniversitaire: '2025-2026', cleStockage: cle('micro-devoir-1-corr'), tailleOctets: 300_000, correctionDeId: devoir.id },
  });

  // 6. Petit résumé
  console.log('✔ Données d\'exemple créées :');
  console.log(`  ${await prisma.faculte.count()} facultés`);
  console.log(`  ${await prisma.specialite.count()} spécialités`);
  console.log(`  ${await prisma.matiere.count()} matières`);
  console.log(`  ${await prisma.document.count()} documents`);
}

main()
  .catch((erreur) => {
    console.error('✖ Erreur pendant le seed :', erreur);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });