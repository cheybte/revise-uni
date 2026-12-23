import Link from "next/link";
import FilAriane from "@/components/FilAriane";
import Onglets from "@/components/Onglets";
import { getSpecialite } from "@/lib/api";
import { NOMS_NIVEAUX } from "@/lib/format";

// Écran E7 : choix du semestre et liste des matières
export default async function PageSpecialite({
  params,
  searchParams,
}: PageProps<"/specialite/[id]">) {
  const { id } = await params;
  const { s } = await searchParams;

  // Le semestre vient de l'adresse (?s=3). Par défaut : S1
  const semestre = Math.min(Math.max(Number(s) || 1, 1), 6);
  const specialite = await getSpecialite(id, semestre);
  const niveau = NOMS_NIVEAUX[specialite.niveau];

  // S1 … S6 pour une Licence, S1 … S4 pour un Master
  const semestres = Array.from(
    { length: specialite.nombreSemestres },
    (_, i) => i + 1,
  );

  return (
    <div>
      <FilAriane
        elements={[
          { libelle: "Accueil", lien: "/" },
          {
            libelle: specialite.faculte.nom,
            lien: `/${specialite.faculte.slug}/${specialite.niveau.toLowerCase()}`,
          },
          { libelle: `${niveau} ${specialite.nom}` },
        ]}
      />
      <h1 className="mb-6 text-3xl font-bold">
        {niveau} {specialite.nom}
      </h1>

      <Onglets
        onglets={semestres.map((numero) => ({
          libelle: `S${numero}`,
          lien: `/specialite/${id}?s=${numero}`,
          actif: numero === semestre,
        }))}
      />

      {specialite.matieres.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">
          Aucune matière pour le semestre {semestre} pour le moment.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {specialite.matieres.map((matiere) => (
            <Link
              key={matiere.id}
              href={`/matiere/${matiere.id}`}
              className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-primaire hover:shadow-md"
            >
              <p className="text-lg font-semibold">{matiere.nom} →</p>
              {matiere.code && (
                <p className="text-xs text-slate-400">{matiere.code}</p>
              )}
              <p className="mt-3 flex flex-wrap gap-3 text-sm text-slate-600">
                <span title="Cours">📘 {matiere.compteurs.cours}</span>
                <span title="Devoirs">📝 {matiere.compteurs.devoirs}</span>
                <span title="Examens">📄 {matiere.compteurs.examens}</span>
                <span title="Rattrapages">🔁 {matiere.compteurs.rattrapages}</span>
                <span title="Corrections" className="text-succes">
                  ✔ {matiere.compteurs.corrections}
                </span>
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}