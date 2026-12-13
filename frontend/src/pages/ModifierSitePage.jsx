import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";

import ClientHeader from "../components/layout/ClientHeader.jsx";
import PositionPicker from "../components/maps/PositionPicker.jsx";

import {
  getSitePourEdition,
  modifierSite,
} from "../services/site.service.js";

import { getSecteursActifs } from "../services/secteur.service.js";

const inputClass =
  "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-100 disabled:text-slate-500";

export default function ModifierSitePage({ token, onLogout }) {
  const { id } = useParams();
  const navigate = useNavigate();

  const [site, setSite] = useState(null);
  const [secteurs, setSecteurs] = useState([]);

  const [nom, setNom] = useState("");
  const [adresse, setAdresse] = useState("");
  const [secteurId, setSecteurId] = useState("");
  const [localisation, setLocalisation] = useState(null);

  const [chargement, setChargement] = useState(true);
  const [erreurChargement, setErreurChargement] = useState("");
  const [tentative, setTentative] = useState(0);

  const [enregistrement, setEnregistrement] = useState(false);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    let actif = true;

    setChargement(true);
    setErreurChargement("");

    async function chargerSite() {
      try {
        const [details, listeSecteurs] = await Promise.all([
          getSitePourEdition(token, id),
          getSecteursActifs(token),
        ]);

        if (!actif) return;

        setSite(details);
        setSecteurs(listeSecteurs);

        setNom(details.nom);
        setAdresse(details.adresse);
        setSecteurId(details.secteurId?._id || "");
        setLocalisation(details.localisation);
      } catch (error) {
        if (!actif) return;

        if (error.status === 401) {
          onLogout();
          return;
        }

        setErreurChargement(
          error.message || "Impossible de charger ce site."
        );
      } finally {
        if (actif) {
          setChargement(false);
        }
      }
    }

    chargerSite();

    return () => {
      actif = false;
    };
  }, [id, token, tentative, onLogout]);

  async function enregistrer(event) {
    event.preventDefault();

    if (enregistrement || !site) return;

    setErreur("");

    if (!nom.trim() || !adresse.trim()) {
      setErreur("Le nom et l’adresse sont obligatoires.");
      return;
    }

    if (!site.verrouille && (!secteurId || !localisation)) {
      setErreur("Choisissez un secteur et une position.");
      return;
    }

    const donnees = {
      nom: nom.trim(),
      adresse: adresse.trim(),
    };

    // Envoyer uniquement les changements géographiques autorisés.
    if (!site.verrouille) {
      if (secteurId !== site.secteurId?._id) {
        donnees.secteurId = secteurId;
      }

      const positionChangee =
        JSON.stringify(localisation.coordinates) !==
        JSON.stringify(site.localisation.coordinates);

      if (positionChangee) {
        donnees.localisation = localisation;
      }
    }

    setEnregistrement(true);

    try {
      await modifierSite(token, id, donnees);
      navigate("/client/sites");
    } catch (error) {
      if (error.status === 401) {
        onLogout();
        return;
      }

      setErreur(error.message || "La modification a échoué.");
    } finally {
      setEnregistrement(false);
    }
  }

  // Conserver le secteur actuel dans l’affichage même s’il est inactif.
  const secteursAffiches = [...secteurs];

  if (
    site?.secteurId?._id &&
    !secteursAffiches.some(
      (secteur) => secteur._id === site.secteurId._id
    )
  ) {
    secteursAffiches.unshift(site.secteurId);
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <ClientHeader onLogout={onLogout} />

      <main className="mx-auto max-w-3xl px-4 py-8">
        <Link
          to="/client/sites"
          className="text-sm font-medium text-indigo-600 hover:underline"
        >
          ← Retour à mes sites
        </Link>

        <h1 className="mt-6 text-2xl font-bold text-slate-900">
          Modifier mon site
        </h1>

        {chargement ? (
          <div
            role="status"
            className="mt-6 rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-600"
          >
            Chargement du site…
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
              onClick={() => setTentative((valeur) => valeur + 1)}
              className="mt-4 cursor-pointer text-sm font-medium text-red-700 underline"
            >
              Réessayer
            </button>
          </div>
        ) : site ? (
          <form
            onSubmit={enregistrer}
            aria-busy={enregistrement}
            className="mt-6 rounded-xl border border-slate-200 bg-white p-6"
          >
            {site.verrouille && (
              <div className="mb-6 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
                Ce site possède déjà une intervention. Son secteur et sa
                position sont verrouillés. Vous pouvez toujours modifier
                son nom et son adresse.
              </div>
            )}

            {erreur && (
              <p
                role="alert"
                className="mb-6 rounded-lg bg-red-50 p-4 text-sm text-red-700"
              >
                {erreur}
              </p>
            )}

            <fieldset disabled={enregistrement} className="space-y-5">
              <legend className="sr-only">
                Informations du site
              </legend>

              <div>
                <label
                  htmlFor="site-nom"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Nom du site
                </label>

                <input
                  id="site-nom"
                  type="text"
                  required
                  value={nom}
                  onChange={(event) => setNom(event.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="site-adresse"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Adresse
                </label>

                <input
                  id="site-adresse"
                  type="text"
                  required
                  value={adresse}
                  onChange={(event) => setAdresse(event.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="site-secteur"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Secteur
                </label>

                <select
                  id="site-secteur"
                  value={secteurId}
                  onChange={(event) => setSecteurId(event.target.value)}
                  disabled={site.verrouille || enregistrement}
                  required={!site.verrouille}
                  className={inputClass}
                >
                  <option value="">Choisir un secteur</option>

                  {secteursAffiches.map((secteur) => (
                    <option key={secteur._id} value={secteur._id}>
                      {secteur.libelle}
                      {secteur.actif === false ? " (inactif)" : ""}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <h2 className="mb-3 text-sm font-medium text-slate-700">
                  Position du site
                </h2>

                <PositionPicker
                  value={localisation}
                  onChange={setLocalisation}
                  disabled={site.verrouille || enregistrement}
                />

                {site.verrouille && (
                  <p className="mt-2 text-xs text-slate-500">
                    La position enregistrée reste consultable sur la carte.
                  </p>
                )}
              </div>

              <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-5">
                <button
                  type="button"
                  onClick={() => navigate("/client/sites")}
                  className="cursor-pointer rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  Annuler
                </button>

                <button
                  type="submit"
                  className="cursor-pointer rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  {enregistrement
                    ? "Enregistrement…"
                    : "Enregistrer les modifications"}
                </button>
              </div>
            </fieldset>
          </form>
        ) : null}
      </main>
    </div>
  );
}