import { Suspense } from "react";

type ApiHealth = { status: string; service: string; date: string };

// Appelle l'API NestJS pour vérifier qu'elle répond
async function getApiHealth(): Promise<ApiHealth | null> {
  try {
    const res = await fetch("http://localhost:4000/api/v1/health");
    if (!res.ok) return null;
    return (await res.json()) as ApiHealth;
  } catch {
    return null;
  }
}

// Petit bloc qui affiche l'état de l'API
async function ApiStatus() {
  const api = await getApiHealth();

  if (!api) {
    return (
      <p className="font-medium text-orange-600">
        ✖ API non joignable : lance « npm run start:dev » dans apps/api
      </p>
    );
  }

  return (
    <p className="font-medium text-green-700">
      ✔ API connectée ({api.service})
    </p>
  );
}

export default function Home() {
  return (
    <main className="flex flex-1 items-center justify-center bg-slate-50 p-8">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow">
        <h1 className="text-3xl font-bold text-[#1E5AA8]">RéviseUni</h1>
        <p className="mt-2 text-slate-600">
          Plateforme de révision universitaire
        </p>

        <div className="mt-6 rounded-xl border border-slate-200 p-4">
          <Suspense
            fallback={<p className="text-slate-500">Vérification de l&apos;API…</p>}
          >
            <ApiStatus />
          </Suspense>
        </div>
      </div>
    </main>
  );
}