import { Link, NavLink } from "react-router";

const liens = [
  {
    adresse: "/client",
    titre: "Accueil",
  },
  {
    adresse: "/client/sites",
    titre: "Mes sites",
  },
  {
    adresse: "/client/interventions",
    titre: "Mes interventions",
  },
  {
    adresse: "/client/statistiques",
    titre: "Statistiques",
  },
  {
    adresse: "/client/interventions/nouvelle",
    titre: "Signaler une panne",
  },
];

export default function ClientHeader({ onLogout }) {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4">
        <Link
          to="/client"
          className="text-xl font-bold tracking-tight text-slate-900"
        >
          GeoAssist
        </Link>

        <nav
          aria-label="Navigation client"
          className="flex flex-wrap items-center gap-5 text-sm"
        >
          {liens.map((lien) => (
            <NavLink
              key={lien.adresse}
              to={lien.adresse}
              end
              className={({ isActive }) =>
                isActive
                  ? "font-medium text-indigo-600"
                  : "text-slate-600 hover:text-indigo-600"
              }
            >
              {lien.titre}
            </NavLink>
          ))}
        </nav>

        <button
          type="button"
          onClick={onLogout}
          className="cursor-pointer rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
        >
          Se déconnecter
        </button>
      </div>
    </header>
  );
}