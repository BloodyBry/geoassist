import { useEffect, useState } from "react";
import { Link } from "react-router";
import { getSites } from "../services/site.service.js";

import SiteForm from "../components/sites/SiteForm.jsx";

export default function SitesPage({ token, onLogout }) {
  const [sites, setSites] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [tentative, setTentative] = useState(0);
  const [afficherFormulaire, setAfficherFormulaire] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let actif = true;

    async function chargerSites() {
      try {
        const resultat = await getSites(token);

        if (actif) {
          setSites(resultat);
        }
      } catch (error) {
        if (!actif) return;

        if (error.status === 401) {
          onLogout();
          return;
        }

        setErreur(error.message);
      } finally {
        if (actif) {
          setChargement(false);
        }
      }
    }

    chargerSites();

    return () => {
      actif = false;
    };
  }, [token, tentative, onLogout]);

  function reessayer() {
    setErreur("");
    setChargement(true);
    setTentative((valeur) => valeur + 1);
  }

  function handleSiteCreated() {
    setAfficherFormulaire(false);
    setMessage("Le site a été créé avec succès.");
    reessayer();
  }

  return (
    <div className="min-h-screen bg-slate-50">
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
            className="flex items-center gap-5 text-sm"
          >
            <Link
              to="/client"
              className="text-slate-600 hover:text-indigo-600"
            >
              Accueil
            </Link>

            <span
              aria-current="page"
              className="font-medium text-indigo-600"
            >
              Mes sites
            </span>
          </nav>

          <button
            type="button"
            onClick={onLogout}
            className="cursor-pointer rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            Se déconnecter
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Mes sites
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Retrouvez les sites associés à votre compte.
            </p>
          </div>

          {!chargement && !erreur && (
            <span className="rounded-full bg-indigo-50 px-3 py-1 text-sm font-medium text-indigo-700">
              {sites.length} site{sites.length > 1 ? "s" : ""}
            </span>
          )}
        </div>

          <div className="mb-6 flex justify-end">
            {!afficherFormulaire && (
                <button
                type="button"
                onClick={() => {
                    setMessage("");
                    setAfficherFormulaire(true);
                }}
                className="cursor-pointer rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                >
                Nouveau site
                </button>
            )}
            </div>

            {message && (
            <p
                role="status"
                className="mb-6 rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800"
            >
                {message}
            </p>
            )}

            {afficherFormulaire && (
            <SiteForm
                token={token}
                onCreated={handleSiteCreated}
                onCancel={() => setAfficherFormulaire(false)}
                onLogout={onLogout}
            />
            )}

        {chargement ? (
          <p role="status" className="py-8 text-sm text-slate-600">
            Chargement de vos sites…
          </p>
        ) : erreur ? (
          <section
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-6"
          >
            <p className="text-sm text-red-700">{erreur}</p>

            <button
              type="button"
              onClick={reessayer}
              className="mt-4 cursor-pointer rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
            >
              Réessayer
            </button>
          </section>
        ) : sites.length === 0 ? (
          <section className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center">
            <h2 className="font-semibold text-slate-900">
              Aucun site enregistré
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Vos sites apparaîtront ici une fois créés.
            </p>
          </section>
        ) : (
          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-sm">
                <caption className="sr-only">
                  Liste des sites du client connecté
                </caption>

                <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <tr>
                    <th scope="col" className="px-6 py-4 font-medium">
                      Nom
                    </th>
                    <th scope="col" className="px-6 py-4 font-medium">
                      Adresse
                    </th>
                    <th scope="col" className="px-6 py-4 font-medium">
                      Secteur
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {sites.map((site) => (
                    <tr key={site._id} className="hover:bg-slate-50">
                      <td className="px-6 py-4 font-medium text-slate-900">
                        {site.nom}
                      </td>

                      <td className="px-6 py-4 text-slate-600">
                        {site.adresse}
                      </td>

                      <td className="px-6 py-4">
                        <p className="text-slate-700">
                          {site.secteurId?.libelle ||
                            "Secteur indisponible"}
                        </p>

                        {site.secteurId?.actif === false && (
                          <span className="mt-1 inline-block rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-500">
                            Inactif
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}