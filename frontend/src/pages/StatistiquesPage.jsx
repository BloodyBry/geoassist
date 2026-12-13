import { useEffect, useState } from "react";

import ClientHeader from "../components/layout/ClientHeader.jsx";
import { getStatistiquesSecteurs } from "../services/statistique.service.js";

function creerFiltres(periode) {
  if (!periode.debut || !periode.fin) {
    return {};
  }

  const debut = new Date(`${periode.debut}T00:00:00`);
  const fin = new Date(`${periode.fin}T00:00:00`);

  fin.setDate(fin.getDate() + 1);

  return {
    dateDebut: debut.toISOString(),
    dateFin: fin.toISOString(),
  };
}

function afficherDate(valeur) {
  return valeur.split("-").reverse().join("/");
}

function afficherMoyenne(valeur) {
  if (valeur === null || valeur === undefined) {
    return "—";
  }

  return `${valeur.toLocaleString("fr-FR", {
    maximumFractionDigits: 2,
  })} min`;
}

export default function StatistiquesPage({ token, onLogout }) {
  const [statistiques, setStatistiques] = useState([]);

  const [dateDebut, setDateDebut] = useState("");
  const [dateFin, setDateFin] = useState("");

  const [periode, setPeriode] = useState({
    debut: "",
    fin: "",
  });

  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [erreurFormulaire, setErreurFormulaire] = useState("");
  const [tentative, setTentative] = useState(0);

  useEffect(() => {
    let actif = true;

    setChargement(true);
    setErreur("");

    async function chargerStatistiques() {
      try {
        const filtres = creerFiltres(periode);

        const resultat = await getStatistiquesSecteurs(
          token,
          filtres
        );

        if (actif) {
          setStatistiques(resultat);
        }
      } catch (error) {
        if (!actif) return;

        if (error.status === 401) {
          onLogout();
          return;
        }

        setErreur(
          error.message || "Impossible de charger les statistiques."
        );
      } finally {
        if (actif) {
          setChargement(false);
        }
      }
    }

    chargerStatistiques();

    return () => {
      actif = false;
    };
  }, [token, periode, tentative, onLogout]);

  function appliquerPeriode(event) {
    event.preventDefault();

    setErreurFormulaire("");

    if ((!dateDebut && dateFin) || (dateDebut && !dateFin)) {
      setErreurFormulaire(
        "Renseignez les deux dates ou laissez les deux champs vides."
      );
      return;
    }

    if (dateDebut && dateFin && dateDebut > dateFin) {
      setErreurFormulaire(
        "La date de début ne peut pas être après la date de fin."
      );
      return;
    }

    setChargement(true);

    setPeriode({
      debut: dateDebut,
      fin: dateFin,
    });
  }

  function toutesLesPeriodes() {
    setDateDebut("");
    setDateFin("");
    setErreurFormulaire("");
    setChargement(true);

    setPeriode({
      debut: "",
      fin: "",
    });
  }

  const totalInterventions = statistiques.reduce(
    (total, ligne) => total + ligne.total,
    0
  );

  const totalTerminees = statistiques.reduce(
    (total, ligne) => total + ligne.terminees,
    0
  );

  const resume = [
    {
      titre: "Interventions",
      valeur: totalInterventions,
    },
    {
      titre: "Terminées",
      valeur: totalTerminees,
    },
    {
      titre: "Secteurs représentés",
      valeur: statistiques.length,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <ClientHeader onLogout={onLogout} />

      <main className="mx-auto max-w-6xl px-4 py-8">
        <h1 className="text-2xl font-bold text-slate-900">
          Mes statistiques
        </h1>

        <p className="mt-2 text-sm leading-6 text-slate-600">
          Consultez vos interventions par secteur. Le filtre porte sur
          la date de création des signalements. Le délai moyen mesure
          le temps entre leur création et leur clôture.
        </p>

        <form
          onSubmit={appliquerPeriode}
          className="mt-6 rounded-xl border border-slate-200 bg-white p-6"
        >
          <fieldset disabled={chargement}>
            <legend className="mb-4 text-sm font-semibold text-slate-900">
              Période des signalements
            </legend>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="stat-date-debut"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Date de début
                </label>

                <input
                  id="stat-date-debut"
                  type="date"
                  value={dateDebut}
                  onChange={(event) => setDateDebut(event.target.value)}
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 disabled:opacity-50"
                />
              </div>

              <div>
                <label
                  htmlFor="stat-date-fin"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Date de fin incluse
                </label>

                <input
                  id="stat-date-fin"
                  type="date"
                  value={dateFin}
                  onChange={(event) => setDateFin(event.target.value)}
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 disabled:opacity-50"
                />
              </div>
            </div>

            {erreurFormulaire && (
              <p role="alert" className="mt-4 text-sm text-red-700">
                {erreurFormulaire}
              </p>
            )}

            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="submit"
                className="cursor-pointer rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Appliquer
              </button>

              <button
                type="button"
                onClick={toutesLesPeriodes}
                className="cursor-pointer rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Toutes les périodes
              </button>
            </div>
          </fieldset>
        </form>

        {chargement ? (
          <div
            role="status"
            className="mt-6 rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-600"
          >
            Calcul des statistiques…
          </div>
        ) : erreur ? (
          <div
            role="alert"
            className="mt-6 rounded-xl border border-red-200 bg-red-50 p-6"
          >
            <p className="text-sm text-red-700">{erreur}</p>

            <button
              type="button"
              onClick={() => setTentative((valeur) => valeur + 1)}
              className="mt-4 cursor-pointer text-sm font-medium text-red-700 underline"
            >
              Réessayer
            </button>
          </div>
        ) : (
          <>
            <p className="mt-6 text-sm text-slate-500">
              {periode.debut
                ? `Signalements du ${afficherDate(periode.debut)} au ${afficherDate(periode.fin)}`
                : "Toutes les périodes"}
            </p>

            <section
              aria-label="Résumé des statistiques"
              className="mt-4 grid gap-4 sm:grid-cols-3"
            >
              {resume.map((indicateur) => (
                <article
                  key={indicateur.titre}
                  className="rounded-xl border border-slate-200 bg-white p-5"
                >
                  <h2 className="text-sm text-slate-500">
                    {indicateur.titre}
                  </h2>

                  <p className="mt-3 text-3xl font-bold text-slate-900">
                    {indicateur.valeur}
                  </p>
                </article>
              ))}
            </section>

            {statistiques.length === 0 ? (
              <div className="mt-6 rounded-xl border border-slate-200 bg-white p-8 text-center">
                <h2 className="font-semibold text-slate-900">
                  Aucune donnée
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  Aucune intervention n’a été créée dans la période
                  sélectionnée.
                </p>
              </div>
            ) : (
              <div className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <caption className="sr-only">
                      Statistiques du client connecté par secteur
                    </caption>

                    <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                      <tr>
                        <th scope="col" className="px-5 py-4 font-medium">
                          Secteur
                        </th>

                        <th scope="col" className="px-5 py-4 font-medium">
                          Total
                        </th>

                        <th scope="col" className="px-5 py-4 font-medium">
                          Terminées
                        </th>

                        <th scope="col" className="px-5 py-4 font-medium">
                          Délai moyen
                        </th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                      {statistiques.map((ligne) => (
                        <tr
                          key={ligne.secteurId}
                          className="hover:bg-slate-50"
                        >
                          <td className="px-5 py-4">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-medium text-slate-900">
                                {ligne.secteur.libelle}
                              </span>

                              {ligne.secteur.actif === false && (
                                <span className="rounded-full bg-slate-100 px-2 py-1 text-xs text-slate-500">
                                  Inactif
                                </span>
                              )}
                            </div>

                            <p className="mt-1 text-xs text-slate-500">
                              {ligne.secteur.code}
                            </p>
                          </td>

                          <td className="px-5 py-4 text-slate-700">
                            {ligne.total}
                          </td>

                          <td className="px-5 py-4 text-slate-700">
                            {ligne.terminees}
                          </td>

                          <td className="px-5 py-4 font-medium text-slate-900">
                            {afficherMoyenne(ligne.delaiMoyenMinutes)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <p className="border-t border-slate-100 px-5 py-4 text-xs leading-5 text-slate-500">
                  Le délai moyen utilise uniquement les interventions
                  terminées. « — » signifie qu’aucune durée de résolution
                  n’est disponible.
                </p>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}