import Site from "../models/site.model.js";
import Secteur from "../models/secteur.model.js";

import Intervention from "../models/intervention.model.js";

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

function siteEditError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

export async function getSiteForEdit(clientId, siteId) {
  const site = await Site.findOne({
    _id: siteId,
    clientId,
  }).populate("secteurId", "code libelle actif");

  if (!site) {
    throw siteEditError("Site introuvable.", 404);
  }

  const interventionExistante = await Intervention.exists({
    siteId: site._id,
  });

  return {
    ...site.toObject(),
    verrouille: Boolean(interventionExistante),
  };
}

export async function updateSite(clientId, siteId, data) {
  const site = await Site.findOne({
    _id: siteId,
    clientId,
  });

  if (!site) {
    throw siteEditError("Site introuvable.", 404);
  }

  const changementSecteur =
    data.secteurId !== undefined &&
    data.secteurId.toLowerCase() !== site.secteurId.toString();

  const changementPosition =
    data.localisation !== undefined &&
    (
      data.localisation.type !== site.localisation.type ||
      data.localisation.coordinates.some(
        (coordonnee, index) =>
          coordonnee !== site.localisation.coordinates[index]
      )
    );

  if (changementSecteur || changementPosition) {
    const interventionExistante = await Intervention.exists({
      siteId: site._id,
    });

    if (interventionExistante) {
      throw siteEditError(
        "Ce site possède déjà une intervention. Son secteur et sa position ne peuvent plus être modifiés.",
        409
      );
    }
  }

  if (changementSecteur) {
    const secteur = await Secteur.findOne({
      _id: data.secteurId,
      actif: true,
    });

    if (!secteur) {
      throw siteEditError(
        "Le nouveau secteur doit exister et être actif.",
        400
      );
    }
  }

  const modifications = {};

  for (const champ of ["nom", "adresse", "secteurId", "localisation"]) {
    if (data[champ] !== undefined) {
      modifications[champ] = data[champ];
    }
  }

  const siteModifie = await Site.findOneAndUpdate(
    {
      _id: siteId,
      clientId,
    },
    {
      $set: modifications,
    },
    {
      returnDocument: "after",
      runValidators: true,
    }
  ).populate("secteurId", "code libelle actif");

  if (!siteModifie) {
    throw siteEditError("Site introuvable.", 404);
  }

  return siteModifie;
}