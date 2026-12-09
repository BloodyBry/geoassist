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

function filtreUtilisateur(utilisateur) {
  if (utilisateur.role === "client") {
    return { clientId: utilisateur.id };
  }

  return { technicienId: utilisateur.id };
}

export async function listInterventions(utilisateur, filtres) {
  const filtre = filtreUtilisateur(utilisateur);

  if (filtres.statut !== undefined) {
    filtre.statut = filtres.statut;
  }

  if (filtres.secteurId !== undefined) {
    filtre.secteurId = filtres.secteurId;
  }

  return Intervention.find(filtre)
    .select(
      "titre statut siteId secteurId technicienId " +
      "localisation dateCreation dateCloture"
    )
    .populate("siteId", "nom adresse")
    .populate("secteurId", "code libelle actif")
    .populate("technicienId", "nom")
    .sort({ dateCreation: -1, _id: -1 });
}

export async function getIntervention(utilisateur, id) {
  const intervention = await Intervention.findOne({
    _id: id,
    ...filtreUtilisateur(utilisateur),
  })
    .populate("siteId", "nom adresse")
    .populate("secteurId", "code libelle actif")
    .populate("technicienId", "nom")
    .populate("notes.auteurId", "nom role")
    .populate("historique.acteurId", "nom role");

  if (!intervention) {
    const error = new Error("Intervention introuvable");
    error.statusCode = 404;
    throw error;
  }

  return intervention;
}