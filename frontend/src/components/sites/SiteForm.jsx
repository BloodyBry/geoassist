import { useEffect, useState } from "react";

import PositionPicker from "../maps/PositionPicker.jsx";
import { getSecteursActifs } from "../../services/secteur.service.js";
import { createSite } from "../../services/site.service.js";

const inputClass =
  "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-50";

export default function SiteForm({
  token,
  onCreated,
  onCancel,
  onLogout,
}) {
  const [nom, setNom] = useState("");
  const [adresse, setAdresse] = useState("");
  const [secteurId, setSecteurId] = useState("");
  const [localisation, setLocalisation] = useState(null);

  const [secteurs, setSecteurs] = useState([]);
  const [chargementSecteurs, setChargementSecteurs] = useState(true);
  const [enregistrement, setEnregistrement] = useState(false);
  const [erreur, setErreur] = useState("");
  const [tentative, setTentative] = useState(0);

  useEffect(() => {
    let actif = true;

    async function chargerSecteurs() {
      try {
        const resultat = await getSecteursActifs(token);

        if (actif) {
          setSecteurs(resultat);
        }
      } catch (error) {
        if (!actif) return;

        if (error.status === 401) {
          onLogout();
          return;
        }

        setErreur(error.message);
      } finally {
        if (actif) {
          setChargementSecteurs(false);
        }
      }
    }

    chargerSecteurs();

    return () => {
      actif = false;
    };
  }, [token, tentative, onLogout]);

  function rechargerSecteurs() {
    setErreur("");
    setChargementSecteurs(true);
    setTentative((valeur) => valeur + 1);
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (
      enregistrement ||
      chargementSecteurs ||
      secteurs.length === 0
    ) {
      return;
    }

    setErreur("");

    if (!nom.trim() || !adresse.trim() || !secteurId) {
      setErreur("Renseignez le nom, l’adresse et le secteur.");
      return;
    }

    if (!localisation) {
      setErreur("Sélectionnez la position du site sur la carte.");
      return;
    }

    setEnregistrement(true);

    try {
      await createSite(token, {
        nom: nom.trim(),
        adresse: adresse.trim(),
        secteurId,
        localisation,
      });

      onCreated();
    } catch (error) {
      if (error.status === 401) {
        onLogout();
        return;
      }

      setErreur(error.message);
    } finally {
      setEnregistrement(false);
    }
  }

  const formulaireBloque =
    enregistrement || chargementSecteurs || secteurs.length === 0;

  return (
    <section
      aria-labelledby="nouveau-site-title"
      className="mb-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <h2
        id="nouveau-site-title"
        className="text-lg font-semibold text-slate-900"
      >
        Nouveau site
      </h2>

      <p className="mt-1 text-sm text-slate-500">
        Renseignez les informations et choisissez la position sur la carte.
      </p>

      {chargementSecteurs && (
        <p role="status" className="mt-4 text-sm text-slate-500">
          Chargement des secteurs…
        </p>
      )}

      {erreur && (
        <p
          role="alert"
          className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {erreur}
        </p>
      )}

      {!chargementSecteurs && secteurs.length === 0 && (
        <div className="mt-4 space-y-3">
          {!erreur && (
            <p className="text-sm text-slate-600">
              Aucun secteur actif n’est disponible actuellement.
            </p>
          )}

          <button
            type="button"
            onClick={rechargerSecteurs}
            className="cursor-pointer text-sm font-medium text-indigo-600 underline"
          >
            Recharger les secteurs
          </button>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="mt-6"
        aria-busy={enregistrement}
      >
        <fieldset
          disabled={formulaireBloque}
          className="grid min-w-0 gap-6 lg:grid-cols-2"
        >
          <legend className="sr-only">Informations du nouveau site</legend>

          <div className="space-y-5">
            <div className="space-y-2">
              <label
                htmlFor="site-nom"
                className="block text-sm font-medium text-slate-900"
              >
                Nom du site
              </label>

              <input
                id="site-nom"
                type="text"
                value={nom}
                onChange={(event) => setNom(event.target.value)}
                placeholder="Exemple : Atelier principal"
                className={inputClass}
                required
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="site-adresse"
                className="block text-sm font-medium text-slate-900"
              >
                Adresse
              </label>

              <input
                id="site-adresse"
                type="text"
                value={adresse}
                onChange={(event) => setAdresse(event.target.value)}
                placeholder="Adresse du site"
                className={inputClass}
                required
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="site-secteur"
                className="block text-sm font-medium text-slate-900"
              >
                Secteur
              </label>

              <select
                id="site-secteur"
                value={secteurId}
                onChange={(event) => setSecteurId(event.target.value)}
                className={inputClass}
                required
              >
                <option value="">Choisir un secteur</option>

                {secteurs.map((secteur) => (
                  <option key={secteur._id} value={secteur._id}>
                    {secteur.libelle}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="min-w-0 space-y-2">
            <p className="text-sm font-medium text-slate-900">
              Position du site
            </p>

            <PositionPicker
              value={localisation}
              onChange={setLocalisation}
              disabled={formulaireBloque}
            />
          </div>
        </fieldset>

        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={enregistrement}
            className="cursor-pointer rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:cursor-wait disabled:opacity-50"
          >
            Annuler
          </button>

          <button
            type="submit"
            disabled={formulaireBloque}
            className="cursor-pointer rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {enregistrement ? "Enregistrement…" : "Enregistrer le site"}
          </button>
        </div>
      </form>
    </section>
  );
}