import Utilisateur from "../models/utilisateur.model.js";

async function updateTechnicien(technicienId, modifications) {
  const technicien = await Utilisateur.findOneAndUpdate(
    {
      _id: technicienId,
      role: "technicien",
    },
    {
      $set: modifications,
    },
    {
      returnDocument: "after",
      runValidators: true,
    }
  ).select("disponible localisation datePosition");

  if (!technicien) {
    const error = new Error("Technicien introuvable");
    error.statusCode = 404;
    throw error;
  }

  return {
    id: technicien.id,
    disponible: technicien.disponible,
    localisation: technicien.localisation,
    datePosition: technicien.datePosition,
  };
}

export async function updatePosition(technicienId, localisation) {
  return updateTechnicien(technicienId, {
    localisation,
    datePosition: new Date(),
  });
}

export async function updateDisponibilite(
  technicienId,
  disponible
) {
  return updateTechnicien(technicienId, {
    disponible,
  });
}