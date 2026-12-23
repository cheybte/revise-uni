import Link from "next/link";
import { notFound } from "next/navigation";
import FilAriane from "@/components/FilAriane";
import Onglets from "@/components/Onglets";
import { getFaculte } from "@/lib/api";
import { pluriel } from "@/lib/format";

// Écrans E5 / E6 : choix du niveau (Licence / Master) et de la spécialité
export default async function PageNiveau({
  params,
}: PageProps<"/[faculte]/[niveau]">) {
  const { faculte: slug, niveau } = await params;

  // Seuls « licence » et « master » sont acceptés dans l'adresse
  if (niveau !== "licence" && niveau !== "master") notFound();

  const faculte = await getFaculte(slug, niveau);

  return (
    <div>
      <FilAriane
        elements={[{ libelle: "Accueil", lien: "/" }, { libelle: faculte.nom }]}
      />
      <h1 className="mb-6 text-3xl font-bold">{faculte.nom}</h1>

      <Onglets
        onglets={[
          { libelle: "Licence", lien: `/${slug}/licence`, actif: niveau === "licence" },
          { libelle: "Master", lien: `/${slug}/master`, actif: niveau === "master" },
        ]}
      />

      {faculte.specialites.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">
          Aucune spécialité disponible pour le moment.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {faculte.specialites.map((specialite) => (
            <Link
              key={specialite.id}
              href={`/specialite/${specialite.id}`}
              className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-primaire hover:shadow-md"
            >
              <p className="text-lg font-semibold">{specialite.nom} →</p>
              <p className="mt-1 text-sm text-slate-500">
                {pluriel(specialite.nombreMatieres, "matière")}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}