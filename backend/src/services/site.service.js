import Site from "../models/site.model.js";
import Secteur from "../models/secteur.model.js";

export async function createSite(clientId, data) {
  const secteur = await Secteur.findOne({
    _id: data.secteurId,
    actif: true,
  });

  if (!secteur) {
    const error = new Error("Le secteur est inexistant ou inactif");
    error.statusCode = 400;
    throw error;
  }

  const site = await Site.create({
    nom: data.nom,
    adresse: data.adresse,
    secteurId: secteur.id,
    localisation: data.localisation,
    clientId,
  });

  return site.populate("secteurId", "code libelle actif");
}

export async function listSites(clientId) {
  return Site.find({ clientId })
    .populate("secteurId", "code libelle actif")
    .sort({ nom: 1 });
}