import { Link, NavLink } from "react-router";

const liens = [
  {
    adresse: "/technicien",
    titre: "Accueil",
  },
  {
    adresse: "/technicien/position",
    titre: "Position et disponibilité",
  },
  {
    adresse: "/technicien/proches",
    titre: "Interventions proches",
  },
  {
    adresse: "/technicien/missions",
    titre: "Mes missions",
  },
];

export default function TechnicienHeader({ onLogout }) {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4">
        <Link
          to="/technicien"
          className="text-xl font-bold tracking-tight text-slate-900"
        >
          GeoAssist
        </Link>

        <nav
          aria-label="Navigation technicien"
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