import Link from "next/link";
import { getFacultes } from "@/lib/api";
import { pluriel } from "@/lib/format";

// Écran E1 : l'accueil, avec le choix de la faculté
export default async function Accueil() {
  const facultes = await getFacultes();

  return (
    <div>
      <h1 className="text-3xl font-bold">Bienvenue 👋</h1>
      <p className="mt-2 text-slate-600">
        Choisis ta faculté pour retrouver les cours, devoirs et examens de tes
        matières.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {facultes.map((faculte) => (
          <Link
            key={faculte.id}
            href={`/${faculte.slug}/licence`}
            className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-primaire hover:shadow-md"
          >
            <p className="text-lg font-semibold">{faculte.nom}</p>
            <p className="mt-1 text-sm text-slate-500">
              {pluriel(faculte.nombreSpecialites, "spécialité")}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}