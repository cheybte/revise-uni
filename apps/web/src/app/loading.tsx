// Affiché pendant que la page attend les données de l'API
export default function Chargement() {
  return (
    <div className="animate-pulse space-y-4" aria-label="Chargement">
      <div className="h-4 w-64 rounded bg-slate-200" />
      <div className="h-8 w-80 rounded bg-slate-200" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="h-28 rounded-xl bg-slate-200" />
        <div className="h-28 rounded-xl bg-slate-200" />
        <div className="h-28 rounded-xl bg-slate-200" />
      </div>
    </div>
  );
}