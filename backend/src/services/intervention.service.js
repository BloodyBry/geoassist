import Intervention from "../models/intervention.model.js";
import Site from "../models/site.model.js";
import Secteur from "../models/secteur.model.js";

export async function createIntervention(clientId, data) {
  const site = await Site.findOne({
    _id: data.siteId,
    clientId,
  });

  if (!site) {
    const error = new Error("Site introuvable");
    error.statusCode = 404;
    throw error;
  }

  const secteurActif = await Secteur.exists({
    _id: site.secteurId,
    actif: true,
  });

  if (!secteurActif) {
    const error = new Error(
      "Impossible de signaler une panne dans un secteur inactif"
    );
    error.statusCode = 400;
    throw error;
  }

  const statut = "a_prendre_en_charge";
  const dateCreation = new Date();

  return Intervention.create({
    titre: data.titre,
    description: data.description,
    clientId,
    siteId: site.id,
    secteurId: site.secteurId,

    localisation: {
      type: site.localisation.type,
      coordinates: [...site.localisation.coordinates],
    },

    statut,
    dateCreation,

    historique: [
      {
        statut,
        acteurId: clientId,
        dateChangement: dateCreation,
      },
    ],
  });
}