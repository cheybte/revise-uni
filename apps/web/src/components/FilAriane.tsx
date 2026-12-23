import Link from "next/link";

type Element = { libelle: string; lien?: string };

// Le fil d'Ariane : Accueil › Économie › Licence Gestion › S3 › Microéconomie
export default function FilAriane({ elements }: { elements: Element[] }) {
  return (
    <nav aria-label="Fil d'Ariane" className="mb-6 text-sm text-slate-500">
      <ol className="flex flex-wrap items-center gap-1">
        {elements.map((element, index) => (
          <li key={index} className="flex items-center gap-1">
            {index > 0 && <span aria-hidden="true">›</span>}
            {element.lien ? (
              <Link href={element.lien} className="hover:text-primaire hover:underline">
                {element.libelle}
              </Link>
            ) : (
              <span className="font-medium text-slate-800">{element.libelle}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}