import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";

import ClientHeader from "../components/layout/ClientHeader.jsx";
import { getIntervention } from "../services/intervention.service.js";

import TechnicienHeader from "../components/layout/TechnicienHeader.jsx";

import ActionsMission from "../components/interventions/ActionsMission.jsx";

import NoteForm from "../components/interventions/NoteForm.jsx";

const STATUTS = {
  a_prendre_en_charge: {
    libelle: "À prendre en charge",
    evenement: "Signalement créé",
    couleur: "bg-amber-100 text-amber-800",
  },
  affectee: {
    libelle: "Affectée",
    evenement: "Intervention affectée",
    couleur: "bg-indigo-100 text-indigo-700",
  },
  en_cours: {
    libelle: "En cours",
    evenement: "Intervention démarrée",
    couleur: "bg-blue-100 text-blue-700",
  },
  terminee: {
    libelle: "Terminée",
    evenement: "Intervention clôturée",
    couleur: "bg-green-100 text-green-800",
  },
};

function afficherDate(valeur) {
  if (!valeur) return "—";

  const date = new Date(valeur);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function DetailInterventionPage({
  token,
  onLogout,
  role = "client",
}) {
  const { id } = useParams();

  const [intervention, setIntervention] = useState(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [tentative, setTentative] = useState(0);

  useEffect(() => {
    let actif = true;

    setChargement(true);
    setErreur("");
    setIntervention(null);

    async function chargerIntervention() {
      try {
        const resultat = await getIntervention(token, id);

        if (actif) {
          setIntervention(resultat);
        }
      } catch (error) {
        if (!actif) return;

        if (error.status === 401) {
          onLogout();
          return;
        }

        setErreur(
          error.message || "Impossible de charger cette intervention."
        );
      } finally {
        if (actif) {
          setChargement(false);
        }
      }
    }

    chargerIntervention();

    return () => {
      actif = false;
    };
  }, [id, token, tentative, onLogout]);

  function reessayer() {
    setTentative((valeur) => valeur + 1);
  }

  async function actualiserIntervention() {
    const resultat = await getIntervention(token, id);
    setIntervention(resultat);
  }

  const statut = STATUTS[intervention?.statut];

  const historique = Array.isArray(intervention?.historique)
    ? [...intervention.historique].sort(
        (a, b) => new Date(a.dateChangement) - new Date(b.dateChangement)
      )
    : [];

  const notes = Array.isArray(intervention?.notes)
    ? intervention.notes
    : [];

  return (
    <div className="min-h-screen bg-slate-50">
      {role === "technicien" ? (
        <TechnicienHeader onLogout={onLogout} />
      ) : (
        <ClientHeader onLogout={onLogout} />
      )}

      <main className="mx-auto max-w-6xl px-4 py-8">
        <Link
          to={
            role === "technicien"
              ? "/technicien/missions"
              : "/client/interventions"
          }
          className="text-sm font-medium text-indigo-600 hover:underline"
        >
          {role === "technicien"
            ? "← Retour à mes missions"
            : "← Retour à mes interventions"}
        </Link>

        {chargement ? (
          <div
            role="status"
            className="mt-6 rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-600"
          >
            Chargement de l’intervention…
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
              className="mt-4 cursor-pointer rounded-md border border-red-300 bg-white px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-100"
            >
              Réessayer
            </button>
          </div>
        ) : intervention ? (
          <>
            <div className="mb-8 mt-6 flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-sm text-slate-500">
                  Détail de l’intervention
                </p>

                <h1 className="mt-2 break-words text-2xl font-bold text-slate-900">
                  {intervention.titre}
                </h1>
              </div>

              <span
                className={`rounded-full px-3 py-1 text-sm font-medium ${
                  statut?.couleur || "bg-slate-100 text-slate-700"
                }`}
              >
                {statut?.libelle || intervention.statut}
              </span>
            </div>

            {role === "technicien" && (
              <div className="mb-6">
                <ActionsMission
                  intervention={intervention}
                  token={token}
                  onUpdated={actualiserIntervention}
                  onLogout={onLogout}
                />
              </div>
            )}

            <div className="grid items-start gap-6 lg:grid-cols-3">
              <div className="space-y-6 lg:col-span-2">
                <section className="rounded-xl border border-slate-200 bg-white p-6">
                  <h2 className="text-lg font-semibold text-slate-900">
                    Description de la panne
                  </h2>

                  <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-7 text-slate-600">
                    {intervention.description}
                  </p>
                </section>

                <section className="rounded-xl border border-slate-200 bg-white p-6">
                  <h2 className="text-lg font-semibold text-slate-900">
                    Informations de l’intervention
                  </h2>

                  <dl className="mt-5 grid gap-6 sm:grid-cols-2">
                    <div>
                      <dt className="text-sm text-slate-500">Site</dt>
                      <dd className="mt-1 text-sm font-medium text-slate-900">
                        {intervention.siteId?.nom || "Site indisponible"}
                      </dd>

                      <dd className="mt-1 text-sm text-slate-600">
                        {intervention.siteId?.adresse || "—"}
                      </dd>
                    </div>

                    <div>
                      <dt className="text-sm text-slate-500">Secteur</dt>
                      <dd className="mt-1 text-sm font-medium text-slate-900">
                        {intervention.secteurId?.libelle || "—"}
                      </dd>

                      {intervention.secteurId?.actif === false && (
                        <dd className="mt-1 text-xs text-slate-500">
                          Secteur actuellement inactif
                        </dd>
                      )}
                    </div>

                    <div>
                      <dt className="text-sm text-slate-500">
                        Technicien affecté
                      </dt>

                      <dd className="mt-1 text-sm font-medium text-slate-900">
                        {intervention.technicienId?.nom ||
                          "Aucun technicien affecté"}
                      </dd>
                    </div>

                    <div>
                      <dt className="text-sm text-slate-500">
                        Date de création
                      </dt>

                      <dd className="mt-1 text-sm font-medium text-slate-900">
                        {afficherDate(intervention.dateCreation)}
                      </dd>
                    </div>

                    {intervention.dateCloture && (
                      <div>
                        <dt className="text-sm text-slate-500">
                          Date de clôture
                        </dt>

                        <dd className="mt-1 text-sm font-medium text-slate-900">
                          {afficherDate(intervention.dateCloture)}
                        </dd>
                      </div>
                    )}
                  </dl>
                </section>

                <section className="rounded-xl border border-slate-200 bg-white p-6">
                  <h2 className="text-lg font-semibold text-slate-900">
                    Notes de suivi
                  </h2>

                  {intervention.statut !== "terminee" ? (
                    <NoteForm
                      interventionId={intervention._id}
                      token={token}
                      onUpdated={actualiserIntervention}
                      onLogout={onLogout}
                    />
                  ) : (
                    <p className="mt-4 text-sm text-slate-500">
                      Cette intervention est terminée. Les notes restent consultables,
                      mais aucun nouvel ajout n’est autorisé.
                    </p>
                  )}

                  {notes.length === 0 ? (
                    <p className="mt-4 text-sm text-slate-500">
                      Aucune note pour cette intervention.
                    </p>
                  ) : (
                    <ul className="mt-5 space-y-4">
                      {notes.map((note, index) => (
                        <li
                          key={`${note.dateCreation}-${index}`}
                          className="rounded-lg border border-slate-200 p-4"
                        >
                          <div className="flex flex-wrap justify-between gap-2">
                            <p className="text-sm font-medium text-slate-900">
                              {note.auteurId?.nom ||
                                "Utilisateur indisponible"}
                            </p>

                            <p className="text-xs text-slate-500">
                              {afficherDate(note.dateCreation)}
                            </p>
                          </div>

                          <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-slate-600">
                            {note.texte}
                          </p>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              </div>

              <section className="rounded-xl border border-slate-200 bg-white p-6">
                <h2 className="text-lg font-semibold text-slate-900">
                  Historique des statuts
                </h2>

                {historique.length === 0 ? (
                  <p className="mt-4 text-sm text-slate-500">
                    Aucun événement disponible.
                  </p>
                ) : (
                  <ol className="ml-2 mt-6 space-y-6 border-l border-slate-200">
                    {historique.map((evenement, index) => {
                      const informations = STATUTS[evenement.statut];

                      return (
                        <li
                          key={`${evenement.dateChangement}-${index}`}
                          className="relative pl-5"
                        >
                          <span
                            aria-hidden="true"
                            className="absolute -left-1.5 top-1 h-3 w-3 rounded-full bg-indigo-600 ring-4 ring-white"
                          />

                          <p className="text-sm font-medium text-slate-900">
                            {informations?.evenement || evenement.statut}
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            {afficherDate(evenement.dateChangement)}
                          </p>

                          <p className="mt-2 text-sm text-slate-600">
                            Par{" "}
                            {evenement.acteurId?.nom ||
                              "Utilisateur indisponible"}
                          </p>
                        </li>
                      );
                    })}
                  </ol>
                )}
              </section>
            </div>
          </>
        ) : null}
      </main>
    </div>
  );
}