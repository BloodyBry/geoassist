import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";

import ClientHeader from "../components/layout/ClientHeader.jsx";
import { getSites } from "../services/site.service.js";
import { createIntervention } from "../services/intervention.service.js";

const inputClass =
  "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20";

export default function NouvelleInterventionPage({ token, onLogout }) {
  const [searchParams, setSearchParams] = useSearchParams();

  const [sites, setSites] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreurChargement, setErreurChargement] = useState("");
  const [tentative, setTentative] = useState(0);

  const [siteId, setSiteId] = useState(
    () => searchParams.get("siteId") || ""
  );
  const [titre, setTitre] = useState("");
  const [description, setDescription] = useState("");

  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState("");
  const [interventionCreee, setInterventionCreee] = useState(null);

  useEffect(() => {
    let actif = true;

    async function chargerSites() {
      try {
        const resultat = await getSites(token);

        if (actif) {
          setSites(
            resultat.filter((site) => site.secteurId?.actif === true)
          );
        }
      } catch (error) {
        if (!actif) return;

        if (error.status === 401) {
          onLogout();
          return;
        }

        setErreurChargement(error.message);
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

  function recharger() {
    setErreurChargement("");
    setChargement(true);
    setTentative((valeur) => valeur + 1);
  }

  function nouveauSignalement() {
    setInterventionCreee(null);
    setTitre("");
    setDescription("");
    setSiteId("");
    setErreur("");
    setSearchParams({}, { replace: true });
    recharger();
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (envoi) return;

    setErreur("");

    if (!sites.some((site) => site._id === siteId)) {
      setErreur("Choisissez un de vos sites dans un secteur actif.");
      return;
    }

    if (!titre.trim() || !description.trim()) {
      setErreur("Renseignez le titre et la description.");
      return;
    }

    setEnvoi(true);

    try {
      const intervention = await createIntervention(token, {
        titre: titre.trim(),
        description: description.trim(),
        siteId,
      });

      setInterventionCreee(intervention);
    } catch (error) {
      if (error.status === 401) {
        onLogout();
        return;
      }

      setErreur(error.message);
    } finally {
      setEnvoi(false);
    }
  }

  const siteSelectionne = sites.find((site) => site._id === siteId);

  return (
    <div className="min-h-screen bg-slate-50">
      <ClientHeader onLogout={onLogout} />

      <main className="mx-auto max-w-3xl px-4 py-8">
        <h1 className="text-2xl font-bold text-slate-900">
          Signaler une panne
        </h1>

        <p className="mb-6 mt-2 text-sm text-slate-500">
          Choisissez le site concerné et décrivez le problème rencontré.
        </p>

        {interventionCreee ? (
          <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <p role="status" className="font-medium text-emerald-700">
              Votre panne a été signalée.
            </p>

            <h2 className="text-lg font-semibold text-slate-900">
              {interventionCreee.titre}
            </h2>

            <p className="text-sm text-slate-600">
              Statut : À prendre en charge
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={nouveauSignalement}
                className="cursor-pointer rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
              >
                Nouveau signalement
              </button>

              <Link
                to="/client/sites"
                className="text-sm font-medium text-indigo-600"
              >
                Retour à mes sites
              </Link>
            </div>
          </section>
        ) : chargement ? (
          <p role="status" className="text-sm text-slate-600">
            Chargement de vos sites…
          </p>
        ) : erreurChargement ? (
          <section
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-6"
          >
            <p className="text-sm text-red-700">
              {erreurChargement}
            </p>

            <button
              type="button"
              onClick={recharger}
              className="mt-4 cursor-pointer text-sm font-medium text-indigo-600 underline"
            >
              Réessayer
            </button>
          </section>
        ) : sites.length === 0 ? (
          <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-6">
            <p className="text-sm text-slate-600">
              Vous devez disposer d’un site dans un secteur actif pour
              signaler une panne.
            </p>

            <Link
              to="/client/sites"
              className="inline-block text-sm font-medium text-indigo-600"
            >
              Ouvrir mes sites
            </Link>
          </section>
        ) : (
          <form
            onSubmit={handleSubmit}
            aria-busy={envoi}
            className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            {erreur && (
              <p
                role="alert"
                className="mb-5 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
              >
                {erreur}
              </p>
            )}

            <fieldset disabled={envoi} className="space-y-5">
              <legend className="sr-only">
                Informations du signalement
              </legend>

              <div className="space-y-2">
                <label
                  htmlFor="panne-site"
                  className="block text-sm font-medium text-slate-900"
                >
                  Site concerné
                </label>

                <select
                  id="panne-site"
                  value={siteId}
                  onChange={(event) => setSiteId(event.target.value)}
                  className={inputClass}
                  required
                >
                  <option value="">Choisir un site</option>

                  {sites.map((site) => (
                    <option key={site._id} value={site._id}>
                      {site.nom} — {site.secteurId.libelle}
                    </option>
                  ))}
                </select>

                {siteSelectionne && (
                  <p className="text-sm text-slate-500">
                    {siteSelectionne.adresse}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="panne-titre"
                  className="block text-sm font-medium text-slate-900"
                >
                  Titre
                </label>

                <input
                  id="panne-titre"
                  type="text"
                  value={titre}
                  onChange={(event) => setTitre(event.target.value)}
                  placeholder="Exemple : Climatiseur à l’arrêt"
                  className={inputClass}
                  required
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="panne-description"
                  className="block text-sm font-medium text-slate-900"
                >
                  Description
                </label>

                <textarea
                  id="panne-description"
                  rows={5}
                  value={description}
                  onChange={(event) =>
                    setDescription(event.target.value)
                  }
                  placeholder="Décrivez le problème et les observations utiles."
                  className={inputClass}
                  required
                />
              </div>

              <button
                type="submit"
                className="cursor-pointer rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-wait disabled:opacity-50"
              >
                {envoi ? "Envoi…" : "Signaler la panne"}
              </button>
            </fieldset>
          </form>
        )}
      </main>
    </div>
  );
}