import { useEffect, useState } from "react";
import { Link } from "react-router";

import TechnicienHeader from "../components/layout/TechnicienHeader.jsx";
import { getInterventions } from "../services/intervention.service.js";

const STATUTS = {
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

export default function MissionsPage({ token, onLogout }) {
  const [missions, setMissions] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [tentative, setTentative] = useState(0);
  const [statut, setStatut] = useState("");

  useEffect(() => {
    let actif = true;

    async function chargerMissions() {
      try {
        const resultat = await getInterventions(token);

        if (actif) {
          setMissions(resultat);
        }
      } catch (error) {
        if (!actif) return;

        if (error.status === 401) {
          onLogout();
          return;
        }

        setErreur(error.message || "Impossible de charger vos missions.");
      } finally {
        if (actif) {
          setChargement(false);
        }
      }
    }

    chargerMissions();

    return () => {
      actif = false;
    };
  }, [token, tentative, onLogout]);

  function reessayer() {
    setErreur("");
    setChargement(true);
    setTentative((valeur) => valeur + 1);
  }

  const missionsFiltrees = missions.filter(
    (mission) => !statut || mission.statut === statut
  );

  return (
    <div className="min-h-screen bg-slate-50">
      <TechnicienHeader onLogout={onLogout} />

      <main className="mx-auto max-w-6xl px-4 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Mes missions
            </h1>

            <p className="mt-2 text-sm text-slate-600">
              Retrouvez vos interventions et suivez leur avancement.
            </p>
          </div>

          <Link
            to="/technicien/proches"
            className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            Rechercher une intervention
          </Link>
        </div>

        {chargement ? (
          <div
            role="status"
            className="mt-6 rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-600"
          >
            Chargement de vos missions…
          </div>
        ) : erreur ? (
          <div
            role="alert"
            className="mt-6 rounded-xl border border-red-200 bg-red-50 p-6"
          >
            <p className="text-sm text-red-700">{erreur}</p>

            <button
              type="button"
              onClick={reessayer}
              className="mt-4 cursor-pointer text-sm font-medium text-red-700 underline"
            >
              Réessayer
            </button>
          </div>
        ) : (
          <>
            <section
              aria-label="Filtrer les missions"
              className="mt-6 rounded-xl border border-slate-200 bg-white p-5"
            >
              <label
                htmlFor="statut-mission"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Statut
              </label>

              <select
                id="statut-mission"
                value={statut}
                onChange={(event) => setStatut(event.target.value)}
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 sm:w-64"
              >
                <option value="">Tous les statuts</option>

                {Object.entries(STATUTS).map(([valeur, informations]) => (
                  <option key={valeur} value={valeur}>
                    {informations.libelle}
                  </option>
                ))}
              </select>

              <p role="status" className="mt-3 text-sm text-slate-500">
                {missionsFiltrees.length} mission(s) affichée(s)
              </p>
            </section>

            {missionsFiltrees.length === 0 ? (
              <div className="mt-6 rounded-xl border border-slate-200 bg-white p-8 text-center">
                <h2 className="font-semibold text-slate-900">
                  Aucune mission
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  {missions.length === 0
                    ? "Vous n’avez pas encore de mission affectée."
                    : "Aucune mission ne correspond au statut sélectionné."}
                </p>
              </div>
            ) : (
              <div className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <caption className="sr-only">
                      Missions du technicien connecté
                    </caption>

                    <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                      <tr>
                        <th scope="col" className="px-5 py-4 font-medium">
                          Intervention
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
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                      {missionsFiltrees.map((mission) => {
                        const informations = STATUTS[mission.statut];

                        return (
                          <tr key={mission._id} className="hover:bg-slate-50">
                            <td className="px-5 py-4">
                              <Link
                                to={`/technicien/missions/${mission._id}`}
                                className="font-medium text-indigo-600 hover:underline"
                              >
                                {mission.titre}
                              </Link>
                            </td>

                            <td className="px-5 py-4 text-slate-600">
                              {mission.siteId?.nom || "—"}
                            </td>

                            <td className="px-5 py-4 text-slate-600">
                              {mission.secteurId?.libelle || "—"}
                            </td>

                            <td className="px-5 py-4">
                              <span
                                className={`inline-block whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${
                                  informations?.couleur ||
                                  "bg-slate-100 text-slate-700"
                                }`}
                              >
                                {informations?.libelle || mission.statut}
                              </span>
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