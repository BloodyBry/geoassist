import {
  updatePosition,
  updateDisponibilite,
} from "../services/technicien.service.js";

import {
  positionSchema,
  disponibiliteSchema,
} from "../validators/technicien.validator.js";

export async function updatePositionController(req, res) {
  const { error, value } = positionSchema.validate(
    req.body ?? {}
  );

  if (error) {
    return res.status(400).json({
      message: "La position est invalide",
      detail: error.details[0].message,
    });
  }

  const technicien = await updatePosition(
    req.user.id,
    value.localisation
  );

  res.status(200).json({ technicien });
}

export async function updateDisponibiliteController(req, res) {
  const { error, value } = disponibiliteSchema.validate(
    req.body ?? {}
  );

  if (error) {
    return res.status(400).json({
      message: "La disponibilité doit être un booléen",
    });
  }

  const technicien = await updateDisponibilite(
    req.user.id,
    value.disponible
  );

  res.status(200).json({ technicien });
}