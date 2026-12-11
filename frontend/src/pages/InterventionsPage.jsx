import { useEffect, useState } from "react";
import { Link } from "react-router";

import ClientHeader from "../components/layout/ClientHeader.jsx";
import { getInterventions } from "../services/intervention.service.js";

const STATUTS = {
  a_prendre_en_charge: {
    libelle: "À prendre en charge",
    couleur: "bg-amber-100 text-amber-800",
  },
  affectee: {
    libelle: "Affectée",
    couleur: "bg-indigo-100 text-indigo-700",
  },
  en_cours: {
    libelle: "En cours",
    couleur: "bg-blue-100 text-blue-700",
  },
  terminee: {
    libelle: "Terminée",
    couleur: "bg-green-100 text-green-800",
  },
};

const selectClass =
  "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100";

function afficherDate(valeur) {
  if (!valeur) return "—";

  const date = new Date(valeur);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("fr-FR");
}

export default function InterventionsPage({ token, onLogout }) {
  const [interventions, setInterventions] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [tentative, setTentative] = useState(0);

  const [statut, setStatut] = useState("");
  const [secteurId, setSecteurId] = useState("");

  useEffect(() => {
    let actif = true;

    async function chargerInterventions() {
      try {
        const resultat = await getInterventions(token);

        if (actif) {
          setInterventions(resultat);
        }
      } catch (error) {
        if (!actif) return;

        if (error.status === 401) {
          onLogout();
          return;
        }

        setErreur(
          error.message || "Impossible de charger vos interventions."
        );
      } finally {
        if (actif) {
          setChargement(false);
        }
      }
    }

    chargerInterventions();

    return () => {
      actif = false;
    };
  }, [token, tentative, onLogout]);

  function recharger() {
    setErreur("");
    setChargement(true);
    setTentative((valeur) => valeur + 1);
  }

  function reinitialiserFiltres() {
    setStatut("");
    setSecteurId("");
  }

  // Retrouver les secteurs présents dans les interventions,
  // en conservant aussi les secteurs devenus inactifs.
  const secteursParId = new Map();

  for (const intervention of interventions) {
    const secteur = intervention.secteurId;

    if (secteur?._id) {
      secteursParId.set(secteur._id, secteur);
    }
  }

  const secteurs = Array.from(secteursParId.values()).sort((a, b) =>
    a.libelle.localeCompare(b.libelle, "fr")
  );

  // Les deux filtres s'appliquent ensemble.
  const interventionsFiltrees = interventions.filter((intervention) => {
    const correspondStatut = !statut || intervention.statut === statut;

    const correspondSecteur =
      !secteurId || intervention.secteurId?._id === secteurId;

    return correspondStatut && correspondSecteur;
  });

  return (
    <div className="min-h-screen bg-slate-50">
      <ClientHeader onLogout={onLogout} />

      <main className="mx-auto max-w-6xl px-4 py-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Mes interventions
            </h1>

            <p className="mt-2 text-sm text-slate-600">
              Retrouvez vos signalements et suivez leur avancement.
            </p>
          </div>

          <Link
            to="/client/interventions/nouvelle"
            className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            Signaler une panne
          </Link>
        </div>

        {chargement ? (
          <div
            role="status"
            className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-600"
          >
            Chargement de vos interventions…
          </div>
        ) : erreur ? (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-6"
          >
            <p className="text-sm text-red-700">{erreur}</p>

            <button
              type="button"
              onClick={recharger}
              className="mt-4 cursor-pointer rounded-md border border-red-300 bg-white px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-100"
            >
              Réessayer
            </button>
          </div>
        ) : (
          <>
            <section
              aria-label="Filtres des interventions"
              className="mb-6 rounded-xl border border-slate-200 bg-white p-5"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="filtre-statut"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Statut
                  </label>

                  <select
                    id="filtre-statut"
                    value={statut}
                    onChange={(event) => setStatut(event.target.value)}
                    className={selectClass}
                  >
                    <option value="">Tous les statuts</option>

                    {Object.entries(STATUTS).map(([valeur, informations]) => (
                      <option key={valeur} value={valeur}>
                        {informations.libelle}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="filtre-secteur"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Secteur
                  </label>

                  <select
                    id="filtre-secteur"
                    value={secteurId}
                    onChange={(event) => setSecteurId(event.target.value)}
                    className={selectClass}
                  >
                    <option value="">Tous les secteurs</option>

                    {secteurs.map((secteur) => (
                      <option key={secteur._id} value={secteur._id}>
                        {secteur.libelle}
                        {secteur.actif === false ? " (inactif)" : ""}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <p role="status" className="text-sm text-slate-500">
                  {interventionsFiltrees.length} résultat(s) sur{" "}
                  {interventions.length} intervention(s)
                </p>

                <button
                  type="button"
                  onClick={reinitialiserFiltres}
                  className="cursor-pointer text-sm font-medium text-indigo-600 hover:underline"
                >
                  Réinitialiser les filtres
                </button>
              </div>
            </section>

            {interventionsFiltrees.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
                <h2 className="text-lg font-semibold text-slate-900">
                  Aucune intervention
                </h2>

                <p className="mt-2 text-sm text-slate-600">
                  {interventions.length === 0
                    ? "Vous n’avez pas encore signalé de panne."
                    : "Aucune intervention ne correspond à vos filtres."}
                </p>
              </div>
            ) : (
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <caption className="sr-only">
                      Interventions du client connecté
                    </caption>

                    <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                      <tr>
                        <th scope="col" className="px-5 py-4 font-medium">
                          Titre
                        </th>
                        <th scope="col" className="px-5 py-4 font-medium">
                          Site
                        </th>
                        <th scope="col" className="px-5 py-4 font-medium">
                          Secteur
                        </th>
                        <th scope="col" className="px-5 py-4 font-medium">
                          Statut
                        </th>
                        <th scope="col" className="px-5 py-4 font-medium">
                          Créée le
                        </th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                      {interventionsFiltrees.map((intervention) => {
                        const informations = STATUTS[intervention.statut];

                        return (
                          <tr
                            key={intervention._id}
                            className="hover:bg-slate-50"
                          >
                            <td className="px-5 py-4 font-medium">
                                <Link
                                    to={`/client/interventions/${intervention._id}`}
                                    className="text-indigo-600 hover:underline"
                                >
                                    {intervention.titre}
                                </Link>
                            </td>

                            <td className="px-5 py-4 text-slate-600">
                              {intervention.siteId?.nom || "—"}
                            </td>

                            <td className="px-5 py-4 text-slate-600">
                              {intervention.secteurId?.libelle || "—"}
                            </td>

                            <td className="px-5 py-4">
                              <span
                                className={`inline-block whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${
                                  informations?.couleur ||
                                  "bg-slate-100 text-slate-700"
                                }`}
                              >
                                {informations?.libelle || intervention.statut}
                              </span>
                            </td>

                            <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                              {afficherDate(intervention.dateCreation)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}