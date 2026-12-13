import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router";

import TechnicienHeader from "../components/layout/TechnicienHeader.jsx";
import InterventionsMap from "../components/maps/InterventionsMap.jsx";

import { getMe } from "../services/auth.service.js";

import {
  getInterventionsProches,
  prendreEnCharge,
} from "../services/intervention.service.js";

export default function InterventionsProchesPage({ token, onLogout }) {
  const navigate = useNavigate();

  const [technicien, setTechnicien] = useState(null);
  const [chargement, setChargement] = useState(true);
  const [erreurChargement, setErreurChargement] = useState("");
  const [tentative, setTentative] = useState(0);

  const [rayon, setRayon] = useState("5");
  const [recherche, setRecherche] = useState(null);
  const [erreur, setErreur] = useState("");

  const [action, setAction] = useState("");
  const [priseAVerifier, setPriseAVerifier] = useState("");

  // Le verrou est immédiat : il empêche deux clics rapprochés
  // de déclencher deux opérations avant le prochain affichage.
  const verrou = useRef(false);

  useEffect(() => {
    let actif = true;

    async function chargerProfil() {
      try {
        const utilisateur = await getMe(token);

        if (actif) {
          setTechnicien(utilisateur);
        }
      } catch (error) {
        if (!actif) return;

        if (error.status === 401) {
          onLogout();
          return;
        }

        setErreurChargement(
          error.message || "Impossible de charger votre profil."
        );
      } finally {
        if (actif) {
          setChargement(false);
        }
      }
    }

    chargerProfil();

    return () => {
      actif = false;
    };
  }, [token, tentative, onLogout]);

  const operationEnCours = action !== "";
  const rechercheEnCours = action === "recherche";

  const positionEnregistree = Boolean(
    technicien?.localisation && technicien?.datePosition
  );

  const peutRechercher =
    technicien?.disponible && positionEnregistree;

  function rechargerProfil() {
    setErreurChargement("");
    setChargement(true);
    setTentative((valeur) => valeur + 1);
  }

  async function chargerResultats(rayonRecherche) {
    const utilisateur = await getMe(token);

    setTechnicien(utilisateur);

    if (!utilisateur.disponible) {
      throw new Error(
        "Vous devez vous rendre disponible avant de rechercher."
      );
    }

    if (!utilisateur.localisation || !utilisateur.datePosition) {
      throw new Error(
        "Vous devez enregistrer votre position avant de rechercher."
      );
    }

    const interventions = await getInterventionsProches(
      token,
      rayonRecherche
    );

    setRecherche({
      rayon: rayonRecherche,
      position: utilisateur.localisation,
      interventions,
    });
  }

  async function rechercher(event) {
    event.preventDefault();

    if (verrou.current) return;

    setErreur("");

    const rayonNombre = Number(rayon);

    if (
      !Number.isFinite(rayonNombre) ||
      rayonNombre < 0.1 ||
      rayonNombre > 50
    ) {
      setErreur("Le rayon doit être compris entre 0,1 et 50 km.");
      return;
    }

    verrou.current = true;
    setAction("recherche");
    setRecherche(null);

    try {
      await chargerResultats(rayonNombre);
    } catch (error) {
      if (error.status === 401) {
        onLogout();
        return;
      }

      setErreur(
        error.message || "La recherche n’a pas pu être effectuée."
      );
    } finally {
      verrou.current = false;
      setAction("");
    }
  }

  async function prendreIntervention(id) {
    if (verrou.current || !recherche) return;

    const rayonUtilise = recherche.rayon;

    verrou.current = true;
    setAction(`prise:${id}`);
    setErreur("");
    setPriseAVerifier("");

    try {
      const intervention = await prendreEnCharge(
        token,
        id,
        rayonUtilise
      );

      navigate(`/technicien/missions/${intervention._id}`);
    } catch (error) {
      if (error.status === 401) {
        onLogout();
        return;
      }

      setErreur(error.message || "La prise en charge a échoué.");

      // Retirer les anciens résultats pour éviter de proposer
      // des demandes dont l’état a pu changer.
      setRecherche(null);

      if (!error.status) {
        // La requête a pu réussir sans que sa confirmation arrive.
        setPriseAVerifier(id);
      }

      if (error.status === 409 || error.status === 404) {
        try {
          await chargerResultats(rayonUtilise);
        } catch (actualisationError) {
          if (actualisationError.status === 401) {
            onLogout();
            return;
          }

          setErreur(
            `${error.message} Actualisation : ${actualisationError.message}`
          );
        }
      }
    } finally {
      verrou.current = false;
      setAction("");
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <TechnicienHeader onLogout={onLogout} />

      <main className="mx-auto max-w-6xl px-4 py-8">
        <h1 className="text-2xl font-bold text-slate-900">
          Interventions proches
        </h1>

        <p className="mt-2 text-sm text-slate-600">
          Recherchez jusqu’à cinq demandes, de la plus proche à la plus
          éloignée. Les distances sont calculées à vol d’oiseau.
        </p>

        {chargement ? (
          <div
            role="status"
            className="mt-6 rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-600"
          >
            Chargement de votre profil…
          </div>
        ) : erreurChargement ? (
          <div
            role="alert"
            className="mt-6 rounded-xl border border-red-200 bg-red-50 p-6"
          >
            <p className="text-sm text-red-700">
              {erreurChargement}
            </p>

            <button
              type="button"
              onClick={rechargerProfil}
              className="mt-4 cursor-pointer text-sm font-medium text-red-700 underline"
            >
              Réessayer
            </button>
          </div>
        ) : (
          <>
            {!peutRechercher && (
              <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                <p>
                  {!technicien?.disponible
                    ? "Vous êtes actuellement indisponible."
                    : "Vous n’avez pas encore enregistré votre position."}
                </p>

                <Link
                  to="/technicien/position"
                  className="mt-2 inline-block font-medium underline"
                >
                  Gérer ma position et ma disponibilité
                </Link>
              </div>
            )}

            <form
              onSubmit={rechercher}
              aria-busy={operationEnCours}
              className="mt-6 rounded-xl border border-slate-200 bg-white p-6"
            >
              <div className="flex flex-wrap items-end gap-4">
                <div>
                  <label
                    htmlFor="rayon-recherche"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Rayon de recherche en kilomètres
                  </label>

                  <input
                    id="rayon-recherche"
                    type="number"
                    min="0.1"
                    max="50"
                    step="0.1"
                    required
                    value={rayon}
                    onChange={(event) => setRayon(event.target.value)}
                    disabled={operationEnCours}
                    aria-describedby="aide-rayon"
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 sm:w-64"
                  />
                </div>

                <button
                  type="submit"
                  disabled={operationEnCours || !peutRechercher}
                  className="cursor-pointer rounded-md bg-indigo-600 px-5 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {rechercheEnCours
                    ? "Recherche en cours…"
                    : "Rechercher"}
                </button>
              </div>

              <p id="aide-rayon" className="mt-3 text-xs text-slate-500">
                Entre 0,1 et 50 km, autour de votre position enregistrée.
              </p>
            </form>

            {erreur && (
              <div
                role="alert"
                className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                <p>{erreur}</p>

                {priseAVerifier && (
                  <Link
                    to={`/technicien/missions/${priseAVerifier}`}
                    className="mt-3 inline-block font-medium underline"
                  >
                    Vérifier cette prise en charge
                  </Link>
                )}
              </div>
            )}

            {rechercheEnCours ? (
              <p
                role="status"
                className="mt-6 text-sm text-slate-600"
              >
                Recherche des interventions à proximité…
              </p>
            ) : recherche ? (
              <div className="mt-6">
                <h2 className="text-lg font-semibold text-slate-900">
                  Résultats dans un rayon de {recherche.rayon} km
                </h2>

                <p role="status" className="mt-2 text-sm text-slate-500">
                  {recherche.interventions.length} intervention(s) trouvée(s)
                </p>

                <div className="mt-5 grid items-start gap-6 lg:grid-cols-2">
                  <section aria-label="Liste des interventions proches">
                    {recherche.interventions.length === 0 ? (
                      <div className="rounded-xl border border-slate-200 bg-white p-6">
                        <h3 className="font-semibold text-slate-900">
                          Aucune intervention dans ce rayon
                        </h3>

                        <p className="mt-2 text-sm leading-6 text-slate-600">
                          Vous pouvez augmenter le rayon ou rechercher
                          de nouveau plus tard.
                        </p>
                      </div>
                    ) : (
                      <ol className="space-y-4">
                        {recherche.interventions.map(
                          (intervention, index) => (
                            <li
                              key={intervention._id}
                              className="rounded-xl border border-slate-200 bg-white p-5"
                            >
                              <div className="flex items-start gap-3">
                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700">
                                  {index + 1}
                                </span>

                                <div className="min-w-0 flex-1">
                                  <h3 className="break-words font-semibold text-slate-900">
                                    {intervention.titre}
                                  </h3>

                                  <p className="mt-2 text-sm text-slate-600">
                                    {intervention.nomSite}
                                  </p>

                                  <p className="mt-1 text-xs text-slate-500">
                                    {intervention.secteur?.libelle || "—"}
                                  </p>

                                  <p className="mt-3 text-sm font-medium text-indigo-700">
                                    À {intervention.distanceKm.toFixed(2)} km
                                  </p>

                                  <button
                                    type="button"
                                    onClick={() =>
                                      prendreIntervention(intervention._id)
                                    }
                                    disabled={operationEnCours}
                                    className="mt-4 cursor-pointer rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                                  >
                                    {action ===
                                    `prise:${intervention._id}`
                                      ? "Prise en charge…"
                                      : "Prendre en charge"}
                                  </button>
                                </div>
                              </div>
                            </li>
                          )
                        )}
                      </ol>
                    )}
                  </section>

                  <section
                    aria-label="Carte des interventions proches"
                    className="rounded-xl border border-slate-200 bg-white p-4"
                  >
                    <InterventionsMap
                      position={recherche.position}
                      rayon={recherche.rayon}
                      interventions={recherche.interventions}
                    />
                  </section>
                </div>
              </div>
            ) : !erreur ? (
              <p className="mt-6 text-sm text-slate-500">
                Choisissez un rayon, puis lancez votre recherche.
              </p>
            ) : null}
          </>
        )}
      </main>
    </div>
  );
}