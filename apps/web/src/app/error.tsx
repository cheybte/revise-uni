"use client";

// Page affichée quand quelque chose se passe mal (par exemple, l'API est éteinte)
export default function Erreur({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="py-16 text-center">
      <p className="text-5xl">⚠️</p>
      <h1 className="mt-4 text-2xl font-bold">Une erreur est survenue</h1>
      <p className="mt-2 text-slate-600">
        Impossible de charger les données. Vérifie que l&apos;API est lancée
        (npm run start:dev dans apps/api).
      </p>
      <button
        onClick={reset}
        className="mt-6 rounded-lg bg-primaire px-5 py-2.5 font-semibold text-white"
      >
        Réessayer
      </button>
    </div>
  );
}