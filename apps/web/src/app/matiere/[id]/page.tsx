import FilAriane from "@/components/FilAriane";
import Onglets from "@/components/Onglets";
import {
  getDocumentsMatiere,
  getMatiere,
  type DocumentResume,
  type GroupeAnnee,
} from "@/lib/api";
import { NOMS_NIVEAUX, formaterTaille } from "@/lib/format";

const TYPES = [
  { cle: "cours", libelle: "Cours" },
  { cle: "devoirs", libelle: "Devoirs" },
  { cle: "examens", libelle: "Examens" },
  { cle: "rattrapages", libelle: "Rattrapages" },
] as const;

type CleType = (typeof TYPES)[number]["cle"];

// Bouton « Ouvrir » : il fonctionnera à l'étape 5 (lecture des PDF)
function BoutonOuvrir({ document }: { document: DocumentResume }) {
  return (
    <button
      type="button"
      disabled
      title="Disponible à l'étape 5"
      className="cursor-not-allowed rounded-lg bg-primaire/60 px-3 py-1.5 text-sm font-semibold text-white"
      data-document-id={document.id}
    >
      Ouvrir
    </button>
  );
}

// Les sujets d'une année, chacun avec sa correction (ou non)
function ListeParAnnee({ groupes }: { groupes: GroupeAnnee[] }) {
  if (groupes.length === 0) {
    return <EtatVide />;
  }
  return (
    <div className="space-y-4">
      {groupes.map((groupe, index) => (
        // La plus récente est ouverte par défaut
        <details
          key={groupe.annee}
          open={index === 0}
          className="rounded-xl border border-slate-200 bg-white"
        >
          <summary className="cursor-pointer px-5 py-3 font-semibold">
            {groupe.annee}
          </summary>
          <ul className="divide-y divide-slate-100 border-t border-slate-100">
            {groupe.documents.map((sujet) => (
              <li
                key={sujet.id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-3"
              >
                <div>
                  <p className="font-medium">📄 {sujet.titre}</p>
                  <p className="text-xs text-slate-400">
                    {formaterTaille(sujet.tailleOctets)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <BoutonOuvrir document={sujet} />
                  {sujet.correction ? (
                    <span className="rounded-lg border border-succes px-3 py-1.5 text-sm font-semibold text-succes">
                      ✔ Correction
                    </span>
                  ) : (
                    <span className="rounded-lg bg-alerte/10 px-3 py-1.5 text-sm font-semibold text-alerte">
                      ⚠ Pas de correction
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </details>
      ))}
    </div>
  );
}

function ListeCours({ cours }: { cours: DocumentResume[] }) {
  if (cours.length === 0) {
    return <EtatVide />;
  }
  return (
    <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
      {cours.map((document) => (
        <li
          key={document.id}
          className="flex items-center justify-between gap-3 px-5 py-3"
        >
          <div>
            <p className="font-medium">📘 {document.titre}</p>
            <p className="text-xs text-slate-400">
              {formaterTaille(document.tailleOctets)}
            </p>
          </div>
          <BoutonOuvrir document={document} />
        </li>
      ))}
    </ul>
  );
}

function EtatVide() {
  return (
    <p className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">
      Aucun document disponible pour le moment.
    </p>
  );
}

// Écran E8 : la page d'une matière
export default async function PageMatiere({
  params,
  searchParams,
}: PageProps<"/matiere/[id]">) {
  const { id } = await params;
  const { type } = await searchParams;

  // L'onglet vient de l'adresse (?type=cours). Par défaut : les examens
  const typeActif: CleType =
    TYPES.find((t) => t.cle === type)?.cle ?? "examens";

  // On demande les deux à l'API en même temps
  const [matiere, documents] = await Promise.all([
    getMatiere(id),
    getDocumentsMatiere(id),
  ]);

  // Nombre de documents par onglet
  const compter = (cle: CleType) =>
    cle === "cours"
      ? documents.cours.length
      : documents[cle].reduce((total, g) => total + g.documents.length, 0);

  const niveau = NOMS_NIVEAUX[matiere.specialite.niveau];

  return (
    <div>
      <FilAriane
        elements={[
          { libelle: "Accueil", lien: "/" },
          {
            libelle: matiere.faculte.nom,
            lien: `/${matiere.faculte.slug}/${matiere.specialite.niveau.toLowerCase()}`,
          },
          {
            libelle: `${niveau} ${matiere.specialite.nom}`,
            lien: `/specialite/${matiere.specialite.id}?s=${matiere.semestre}`,
          },
          { libelle: `S${matiere.semestre}` },
          { libelle: matiere.nom },
        ]}
      />
      <h1 className="text-3xl font-bold">{matiere.nom}</h1>
      {matiere.code && <p className="mb-6 text-sm text-slate-400">{matiere.code}</p>}

      <Onglets
        onglets={TYPES.map((t) => ({
          libelle: `${t.libelle} (${compter(t.cle)})`,
          lien: `/matiere/${id}?type=${t.cle}`,
          actif: t.cle === typeActif,
        }))}
      />

      {typeActif === "cours" ? (
        <ListeCours cours={documents.cours} />
      ) : (
        <ListeParAnnee groupes={documents[typeActif]} />
      )}
    </div>
  );
}