import { useRef, useState } from "react";

import { modifierStatutIntervention } from "../../services/intervention.service.js";

export default function ActionsMission({
  intervention,
  token,
  onUpdated,
  onLogout,
}) {
  const [enregistrement, setEnregistrement] = useState(false);
  const [verificationRequise, setVerificationRequise] = useState(false);
  const [erreur, setErreur] = useState("");
  const [message, setMessage] = useState("");

  const verrou = useRef(false);

  const prochaineEtape =
    intervention.statut === "affectee"
      ? "en_cours"
      : intervention.statut === "en_cours"
        ? "terminee"
        : null;

  async function modifierStatut() {
    if (verrou.current || !prochaineEtape || verificationRequise) return;

    const confirmation =
      prochaineEtape === "en_cours"
        ? "Voulez-vous démarrer cette intervention ?"
        : "Voulez-vous terminer cette intervention ? Cette action clôturera la mission.";

    if (!window.confirm(confirmation)) return;

    verrou.current = true;
    setEnregistrement(true);
    setErreur("");
    setMessage("");

    let changementConfirme = false;

    try {
      await modifierStatutIntervention(
        token,
        intervention._id,
        prochaineEtape
      );

      changementConfirme = true;

      // Recharger le détail complet avec le site et l’historique.
      await onUpdated();

      setMessage(
        prochaineEtape === "en_cours"
          ? "L’intervention a bien démarré."
          : "L’intervention a bien été terminée."
      );
    } catch (error) {
      if (error.status === 401) {
        onLogout();
        return;
      }

      setVerificationRequise(true);

      setErreur(
        changementConfirme
          ? "Le changement a été enregistré, mais le détail n’a pas pu être rechargé. Actualisez l’état de la mission."
          : error.message || "Le changement de statut a échoué."
      );
    } finally {
      verrou.current = false;
      setEnregistrement(false);
    }
  }

  async function verifierEtat() {
    if (verrou.current) return;

    verrou.current = true;
    setEnregistrement(true);
    setMessage("");

    try {
      await onUpdated();

      setVerificationRequise(false);
      setErreur("");
      setMessage("Les informations de la mission ont été actualisées.");
    } catch (error) {
      if (error.status === 401) {
        onLogout();
        return;
      }

      setErreur(
        error.message || "Impossible d’actualiser la mission."
      );
    } finally {
      verrou.current = false;
      setEnregistrement(false);
    }
  }

  return (
    <section
      aria-busy={enregistrement}
      className="rounded-xl border border-slate-200 bg-white p-6"
    >
      <h2 className="text-lg font-semibold text-slate-900">
        Actions de la mission
      </h2>

      {erreur && (
        <p
          role="alert"
          className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700"
        >
          {erreur}
        </p>
      )}

      {message && (
        <p
          role="status"
          className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-800"
        >
          {message}
        </p>
      )}

      {verificationRequise ? (
        <button
          type="button"
          onClick={verifierEtat}
          disabled={enregistrement}
          className="mt-4 cursor-pointer rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {enregistrement
            ? "Actualisation…"
            : "Actualiser l’état de la mission"}
        </button>
      ) : prochaineEtape ? (
        <button
          type="button"
          onClick={modifierStatut}
          disabled={enregistrement}
          className="mt-4 cursor-pointer rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {enregistrement
            ? "Enregistrement…"
            : prochaineEtape === "en_cours"
              ? "Démarrer l’intervention"
              : "Terminer l’intervention"}
        </button>
      ) : (
        <p className="mt-4 text-sm text-slate-500">
          Cette mission est terminée. Son historique reste consultable.
        </p>
      )}
    </section>
  );
}