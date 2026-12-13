import { useEffect, useState } from "react";
import { Link } from "react-router";

import ClientHeader from "../components/layout/ClientHeader.jsx";
import SiteForm from "../components/sites/SiteForm.jsx";
import { getSites } from "../services/site.service.js";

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

        setErreur(error.message || "Impossible de charger vos sites.");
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

  function ouvrirFormulaire() {
    setMessage("");
    setAfficherFormulaire(true);
  }

  function handleSiteCreated() {
    setAfficherFormulaire(false);
    setMessage("Votre site a bien été créé.");
    reessayer();
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <ClientHeader onLogout={onLogout} />

      <main className="mx-auto max-w-6xl px-4 py-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-slate-900">
                Mes sites
              </h1>

              {!chargement && !erreur && (
                <span className="rounded-full bg-indigo-100 px-3 py-1 text-sm font-medium text-indigo-700">
                  {sites.length}
                </span>
              )}
            </div>

            <p className="mt-2 text-sm text-slate-600">
              Consultez vos sites et ajoutez leurs emplacements sur la carte.
            </p>
          </div>

          {!afficherFormulaire && (
            <button
              type="button"
              onClick={ouvrirFormulaire}
              className="cursor-pointer rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              Nouveau site
            </button>
          )}
        </div>

        {message && (
          <div
            role="status"
            className="mb-6 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800"
          >
            {message}
          </div>
        )}

        {afficherFormulaire && (
          <div className="mb-8">
            <SiteForm
              token={token}
              onCreated={handleSiteCreated}
              onCancel={() => setAfficherFormulaire(false)}
              onLogout={onLogout}
            />
          </div>
        )}

        {chargement ? (
          <div
            role="status"
            className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-600"
          >
            Chargement de vos sites…
          </div>
        ) : erreur ? (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-6"
          >
            <p className="text-sm text-red-700">{erreur}</p>

            <button
              type="button"
              onClick={reessayer}
              className="mt-4 cursor-pointer rounded-md border border-red-300 bg-white px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-100"
            >
              Réessayer
            </button>
          </div>
        ) : sites.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
            <h2 className="text-lg font-semibold text-slate-900">
              Aucun site pour le moment
            </h2>

            <p className="mt-2 text-sm text-slate-600">
              Ajoutez votre premier site pour pouvoir signaler une panne.
            </p>

            {!afficherFormulaire && (
              <button
                type="button"
                onClick={ouvrirFormulaire}
                className="mt-5 cursor-pointer rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
              >
                Ajouter mon premier site
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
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

                    <th scope="col" className="px-6 py-4 font-medium">
                      Actions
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
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-slate-700">
                            {site.secteurId?.libelle || "Secteur indisponible"}
                          </span>

                          {site.secteurId?.actif === false && (
                            <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-medium text-slate-500">
                              Inactif
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex flex-wrap items-center gap-4">
                          <Link
                            to={`/client/sites/${site._id}/modifier`}
                            className="font-medium text-indigo-600 hover:underline"
                            aria-label={`Modifier le site ${site.nom}`}
                          >
                            Modifier
                          </Link>

                          {site.secteurId?.actif === true ? (
                            <Link
                              to={`/client/interventions/nouvelle?siteId=${site._id}`}
                              className="font-medium text-indigo-600 hover:underline"
                              aria-label={`Signaler une panne pour ${site.nom}`}
                            >
                              Signaler une panne
                            </Link>
                          ) : (
                            <span
                              className="text-slate-400"
                              title="Les nouveaux signalements nécessitent un secteur actif."
                            >
                              Signalement indisponible
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}