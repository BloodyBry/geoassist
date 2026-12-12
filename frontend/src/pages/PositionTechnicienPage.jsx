import { useEffect, useState } from "react";

import TechnicienHeader from "../components/layout/TechnicienHeader.jsx";
import PositionPicker from "../components/maps/PositionPicker.jsx";

import { getMe } from "../services/auth.service.js";

import {
  enregistrerPosition,
  changerDisponibilite,
} from "../services/technicien.service.js";

function afficherDate(valeur) {
  if (!valeur) return "Aucune position enregistrée";

  const date = new Date(valeur);

  if (Number.isNaN(date.getTime())) return "Date indisponible";

  return date.toLocaleString("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function PositionTechnicienPage({ token, onLogout }) {
  const [technicien, setTechnicien] = useState(null);
  const [position, setPosition] = useState(null);

  const [chargement, setChargement] = useState(true);
  const [erreurChargement, setErreurChargement] = useState("");
  const [tentative, setTentative] = useState(0);

  const [action, setAction] = useState("");
  const [erreur, setErreur] = useState("");
  const [message, setMessage] = useState("");
  const [positionModifiee, setPositionModifiee] = useState(false);

  useEffect(() => {
    let actif = true;

    async function chargerTechnicien() {
      try {
        const utilisateur = await getMe(token);

        if (actif) {
          setTechnicien(utilisateur);
          setPosition(utilisateur.localisation || null);
          setPositionModifiee(false);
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

    chargerTechnicien();

    return () => {
      actif = false;
    };
  }, [token, tentative, onLogout]);

  const actionEnCours = action !== "";

  function reessayer() {
    setErreurChargement("");
    setChargement(true);
    setTentative((valeur) => valeur + 1);
  }

  function selectionnerPosition(nouvellePosition) {
    setPosition(nouvellePosition);
    setPositionModifiee(true);
    setErreur("");
    setMessage("");
  }

  async function utiliserMaPosition() {
    if (actionEnCours) return;

    setErreur("");
    setMessage("");

    if (!navigator.geolocation) {
      setErreur(
        "La géolocalisation est indisponible. Choisissez votre position sur la carte."
      );
      return;
    }

    setAction("geolocalisation");

    try {
      const resultat = await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0,
        });
      });

      setPosition({
        type: "Point",
        coordinates: [
          resultat.coords.longitude,
          resultat.coords.latitude,
        ],
      });

      setPositionModifiee(true);

      setMessage(
        "Position récupérée. Cliquez sur « Enregistrer ma position » pour la sauvegarder."
      );
    } catch (error) {
      if (error.code === 1) {
        setErreur(
          "L’accès à votre position a été refusé. Vous pouvez sélectionner un point sur la carte."
        );
      } else if (error.code === 3) {
        setErreur(
          "La recherche de position a pris trop de temps. Réessayez ou utilisez la carte."
        );
      } else {
        setErreur(
          "Votre position n’a pas pu être déterminée. Utilisez la sélection sur la carte."
        );
      }
    } finally {
      setAction("");
    }
  }

  async function sauvegarderPosition() {
    if (actionEnCours) return;

    setErreur("");
    setMessage("");

    if (!position) {
      setErreur("Sélectionnez d’abord une position.");
      return;
    }

    setAction("position");

    try {
      const resultat = await enregistrerPosition(token, position);

      setTechnicien((actuel) => ({
        ...actuel,
        ...resultat,
      }));

      setPosition(resultat.localisation);
      setPositionModifiee(false);
      setMessage("Votre position a bien été enregistrée.");
    } catch (error) {
      if (error.status === 401) {
        onLogout();
        return;
      }

      setErreur(error.message || "L’enregistrement a échoué.");
    } finally {
      setAction("");
    }
  }

  async function modifierDisponibilite() {
    if (actionEnCours || !technicien) return;

    setErreur("");
    setMessage("");
    setAction("disponibilite");

    try {
      const resultat = await changerDisponibilite(
        token,
        !technicien.disponible
      );

      setTechnicien((actuel) => ({
        ...actuel,
        ...resultat,
      }));

      setMessage(
        resultat.disponible
          ? "Vous êtes maintenant disponible."
          : "Vous êtes maintenant indisponible."
      );
    } catch (error) {
      if (error.status === 401) {
        onLogout();
        return;
      }

      setErreur(error.message || "La modification a échoué.");
    } finally {
      setAction("");
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <TechnicienHeader onLogout={onLogout} />

      <main className="mx-auto max-w-6xl px-4 py-8">
        <h1 className="text-2xl font-bold text-slate-900">
          Position et disponibilité
        </h1>

        <p className="mt-2 text-sm text-slate-600">
          Enregistrez votre position pour rechercher les interventions proches.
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
              onClick={reessayer}
              className="mt-4 cursor-pointer text-sm font-medium text-red-700 underline"
            >
              Réessayer
            </button>
          </div>
        ) : (
          <>
            {erreur && (
              <p
                role="alert"
                className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {erreur}
              </p>
            )}

            {message && (
              <p
                role="status"
                className="mt-6 rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm text-indigo-800"
              >
                {message}
              </p>
            )}

            <div className="mt-6 grid items-start gap-6 lg:grid-cols-3">
              <section className="rounded-xl border border-slate-200 bg-white p-6">
                <h2 className="text-lg font-semibold text-slate-900">
                  Ma disponibilité
                </h2>

                <span
                  className={`mt-4 inline-block rounded-full px-3 py-1 text-sm font-medium ${
                    technicien?.disponible
                      ? "bg-green-100 text-green-800"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {technicien?.disponible
                    ? "Disponible"
                    : "Indisponible"}
                </span>

                <p className="mt-4 text-sm leading-6 text-slate-600">
                  Vous devez être disponible pour rechercher et prendre
                  en charge une nouvelle intervention.
                </p>

                <button
                  type="button"
                  onClick={modifierDisponibilite}
                  disabled={actionEnCours}
                  className="mt-5 w-full cursor-pointer rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {action === "disponibilite"
                    ? "Enregistrement…"
                    : technicien?.disponible
                      ? "Me rendre indisponible"
                      : "Me rendre disponible"}
                </button>

                <p className="mt-4 text-xs leading-5 text-slate-500">
                  Passer indisponible ne supprime pas une mission déjà
                  prise en charge.
                </p>
              </section>

              <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-2">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <h2 className="text-lg font-semibold text-slate-900">
                    Ma position
                  </h2>

                  <button
                    type="button"
                    onClick={utiliserMaPosition}
                    disabled={actionEnCours}
                    className="cursor-pointer rounded-md border border-indigo-200 bg-indigo-50 px-4 py-2 text-sm font-medium text-indigo-700 hover:bg-indigo-100 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {action === "geolocalisation"
                      ? "Recherche en cours…"
                      : "Utiliser ma position"}
                  </button>
                </div>

                <p className="mb-5 mt-3 text-sm leading-6 text-slate-600">
                  Utilisez la géolocalisation ou cliquez sur la carte.
                  La position sera sauvegardée lorsque vous cliquerez
                  sur le bouton d’enregistrement.
                </p>

                <PositionPicker
                  value={position}
                  onChange={selectionnerPosition}
                  disabled={actionEnCours}
                />

                {positionModifiee && (
                  <p className="mt-3 text-sm font-medium text-amber-700">
                    La position sélectionnée n’est pas encore enregistrée.
                  </p>
                )}

                <div className="mt-5 border-t border-slate-100 pt-4">
                  <p className="text-xs text-slate-500">
                    Dernier enregistrement :
                  </p>

                  <p className="mt-1 text-sm text-slate-700">
                    {afficherDate(technicien?.datePosition)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={sauvegarderPosition}
                  disabled={actionEnCours || !position}
                  className="mt-5 cursor-pointer rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {action === "position"
                    ? "Enregistrement…"
                    : "Enregistrer ma position"}
                </button>
              </section>
            </div>
          </>
        )}
      </main>
    </div>
  );
}