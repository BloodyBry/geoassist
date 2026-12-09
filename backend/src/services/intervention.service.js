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

function conflictError(message) {
  const error = new Error(message);
  error.statusCode = 409;
  return error;
}

export async function checkTechnicienEligibility(technicien) {
  if (!technicien.disponible) {
    throw conflictError("Vous devez être disponible");
  }

  if (!technicien.localisation || !technicien.datePosition) {
    throw conflictError("Vous devez enregistrer votre position");
  }

  const missionActive = await Intervention.exists({
    technicienId: technicien.id,
    statut: { $in: ["affectee", "en_cours"] },
  });

  if (missionActive) {
    throw conflictError("Vous avez déjà une mission active");
  }
}

export async function searchNearbyInterventions(
  technicien,
  rayon
) {
  await checkTechnicienEligibility(technicien);

  // Attend notamment la création de l'index géospatial.
  await Intervention.init();

  return Intervention.aggregate([
    {
      $geoNear: {
        near: {
          type: "Point",
          coordinates: [...technicien.localisation.coordinates],
        },
        key: "localisation",
        distanceField: "distanceMetres",
        maxDistance: rayon * 1000,
        spherical: true,
        query: {
          statut: "a_prendre_en_charge",
          technicienId: null,
        },
      },
    },

    {
      $limit: 5,
    },

    {
      $lookup: {
        from: "sites",
        localField: "siteId",
        foreignField: "_id",
        as: "site",
      },
    },

    {
      $unwind: "$site",
    },

    {
      $lookup: {
        from: "secteurs",
        localField: "secteurId",
        foreignField: "_id",
        as: "secteur",
      },
    },

    {
      $unwind: "$secteur",
    },

    {
      $project: {
        _id: 1,
        titre: 1,
        localisation: 1,
        nomSite: "$site.nom",
        secteur: {
          code: "$secteur.code",
          libelle: "$secteur.libelle",
        },
        distanceKm: {
          $divide: ["$distanceMetres", 1000],
        },
      },
    },
  ]);
}