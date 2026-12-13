import Intervention from "../models/intervention.model.js";

function noteError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

export async function addNote(utilisateur, interventionId, texte) {
  let filtreAcces;

  if (utilisateur.role === "client") {
    filtreAcces = {
      clientId: utilisateur.id,
    };
  } else if (utilisateur.role === "technicien") {
    filtreAcces = {
      technicienId: utilisateur.id,
    };
  } else {
    throw noteError("Accès interdit.", 403);
  }

  const intervention = await Intervention.findOneAndUpdate(
    {
      _id: interventionId,
      ...filtreAcces,
      statut: {
        $in: ["a_prendre_en_charge", "affectee", "en_cours"],
      },
    },
    {
      $push: {
        notes: {
          texte,
          auteurId: utilisateur.id,
          dateCreation: new Date(),
        },
      },
    },
    {
      returnDocument: "after",
      runValidators: true,
    }
  );

  if (intervention) {
    return intervention;
  }

  const interventionAccessible = await Intervention.exists({
    _id: interventionId,
    ...filtreAcces,
  });

  if (!interventionAccessible) {
    throw noteError("Intervention introuvable.", 404);
  }

  throw noteError(
    "Cette intervention est terminée. Vous ne pouvez plus ajouter de note.",
    409
  );
}