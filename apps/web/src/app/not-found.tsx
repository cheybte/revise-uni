import Link from "next/link";

// Page affichée quand une adresse n'existe pas (erreur 404)
export default function PageIntrouvable() {
  return (
    <div className="py-16 text-center">
      <p className="text-5xl">🔍</p>
      <h1 className="mt-4 text-2xl font-bold">Page introuvable</h1>
      <p className="mt-2 text-slate-600">
        Cette faculté, spécialité ou matière n&apos;existe pas.
      </p>
      <Link
        href="/"
        className="mt-6 inline-block rounded-lg bg-primaire px-5 py-2.5 font-semibold text-white"
      >
        Retour à l&apos;accueil
      </Link>
    </div>
  );
}