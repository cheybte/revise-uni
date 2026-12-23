import Link from "next/link";

type Onglet = { libelle: string; lien: string; actif: boolean };

// Une rangée d'onglets (Licence/Master, S1…S6, Cours/Devoirs/Examens…)
export default function Onglets({ onglets }: { onglets: Onglet[] }) {
  return (
    <div className="mb-6 flex flex-wrap gap-2">
      {onglets.map((onglet) => (
        <Link
          key={onglet.lien}
          href={onglet.lien}
          aria-current={onglet.actif ? "page" : undefined}
          className={
            onglet.actif
              ? "rounded-full bg-primaire px-4 py-2 text-sm font-semibold text-white"
              : "rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:border-primaire hover:text-primaire"
          }
        >
          {onglet.libelle}
        </Link>
      ))}
    </div>
  );
}