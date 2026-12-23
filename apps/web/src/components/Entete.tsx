import Link from "next/link";

// La barre du haut, présente sur toutes les pages
export default function Entete() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-6">
        <Link href="/" className="text-xl font-bold text-primaire">
          🎓 RéviseUni
        </Link>
        <nav className="flex items-center gap-6 text-sm font-medium text-slate-600">
          <Link href="/" className="hover:text-primaire">
            Accueil
          </Link>
        </nav>
      </div>
    </header>
  );
}