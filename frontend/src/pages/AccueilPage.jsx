import { Link } from "react-router";

export default function AccueilPage({ user, onLogout }) {
  const estClient = user?.role === "client";

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <main className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <p className="text-sm font-medium text-indigo-600">
          GeoAssist
        </p>

        <h1 className="mt-3 text-2xl font-bold text-slate-900">
          Bienvenue, {user?.nom}
        </h1>

        <p className="mt-2 text-sm text-slate-600">
          Vous êtes connecté à votre espace{" "}
          {estClient ? "client" : "technicien"}.
        </p>

        <div className="mt-6 rounded-lg bg-slate-50 p-4">
          <p className="text-sm font-medium text-slate-900">
            {user?.nom}
          </p>

          <p className="mt-1 break-words text-sm text-slate-500">
            {user?.email}
          </p>

          <span className="mt-3 inline-block rounded-full bg-indigo-100 px-3 py-1 text-xs font-medium text-indigo-700">
            {estClient ? "Client" : "Technicien"}
          </span>
        </div>

        <div className="mt-6">
            <Link
                to={estClient ? "/client/sites" : "/technicien/position"}
                className="block rounded-md bg-indigo-600 px-4 py-3 text-center text-sm font-medium text-white hover:bg-indigo-700"
            >
                {estClient ? "Mes sites" : "Position et disponibilité"}
            </Link>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="mt-4 w-full cursor-pointer rounded-md border border-slate-300 px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Se déconnecter
        </button>
      </main>
    </div>
  );
}