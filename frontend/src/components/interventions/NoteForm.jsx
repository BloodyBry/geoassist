import { useRef, useState } from "react";

import { ajouterNote } from "../../services/intervention.service.js";

export default function NoteForm({
  interventionId,
  token,
  onUpdated,
  onLogout,
}) {
  const [texte, setTexte] = useState("");
  const [enregistrement, setEnregistrement] = useState(false);
  const [verificationRequise, setVerificationRequise] = useState(false);

  const [erreur, setErreur] = useState("");
  const [message, setMessage] = useState("");

  const verrou = useRef(false);

  async function envoyerNote(event) {
    event.preventDefault();

    if (verrou.current || verificationRequise) return;

    setErreur("");
    setMessage("");

    const texteNettoye = texte.trim();

    if (!texteNettoye) {
      setErreur("La note ne peut pas être vide.");
      return;
    }

    if (texteNettoye.length > 1000) {
      setErreur("La note ne doit pas dépasser 1 000 caractères.");
      return;
    }

    verrou.current = true;
    setEnregistrement(true);

    let ajoutConfirme = false;

    try {
      await ajouterNote(token, interventionId, texteNettoye);

      ajoutConfirme = true;
      setTexte("");

      await onUpdated();

      setMessage("Votre note a bien été ajoutée.");
    } catch (error) {
      if (error.status === 401) {
        onLogout();
        return;
      }

      setVerificationRequise(true);

      setErreur(
        ajoutConfirme
          ? "La note a été enregistrée, mais le suivi n’a pas pu être rechargé. Actualisez les notes."
          : error.message || "L’ajout de la note a échoué."
      );
    } finally {
      verrou.current = false;
      setEnregistrement(false);
    }
  }

  async function actualiserNotes() {
    if (verrou.current) return;

    verrou.current = true;
    setEnregistrement(true);
    setMessage("");

    try {
      await onUpdated();

      setErreur("");
      setVerificationRequise(false);

      setMessage(
        "Le suivi a été actualisé. Vérifiez les notes affichées avant un nouvel envoi."
      );
    } catch (error) {
      if (error.status === 401) {
        onLogout();
        return;
      }

      setErreur(
        error.message || "Impossible d’actualiser les notes."
      );
    } finally {
      verrou.current = false;
      setEnregistrement(false);
    }
  }

  return (
    <form
      onSubmit={envoyerNote}
      aria-busy={enregistrement}
      className="mt-5 border-b border-slate-100 pb-6"
    >
      {erreur && (
        <p
          role="alert"
          className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700"
        >
          {erreur}
        </p>
      )}

      {message && (
        <p
          role="status"
          className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-800"
        >
          {message}
        </p>
      )}

      <label
        htmlFor="nouvelle-note"
        className="mb-2 block text-sm font-medium text-slate-700"
      >
        Ajouter une observation
      </label>

      <textarea
        id="nouvelle-note"
        rows={4}
        required
        maxLength={1000}
        value={texte}
        onChange={(event) => setTexte(event.target.value)}
        disabled={enregistrement || verificationRequise}
        aria-describedby="compteur-note"
        placeholder="Décrivez une observation utile au suivi de l’intervention."
        className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-50 disabled:opacity-60"
      />

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <p id="compteur-note" className="text-xs text-slate-500">
          {texte.length} / 1 000 caractères
        </p>

        {verificationRequise ? (
          <button
            type="button"
            onClick={actualiserNotes}
            disabled={enregistrement}
            className="cursor-pointer rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            {enregistrement ? "Actualisation…" : "Actualiser les notes"}
          </button>
        ) : (
          <button
            type="submit"
            disabled={enregistrement}
            className="cursor-pointer rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {enregistrement ? "Envoi…" : "Ajouter la note"}
          </button>
        )}
      </div>
    </form>
  );
}