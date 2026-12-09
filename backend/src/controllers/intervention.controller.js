import {
  createIntervention,
} from "../services/intervention.service.js";

import {
  createInterventionSchema,
} from "../validators/intervention.validator.js";

export async function createInterventionController(req, res) {
  const { error, value } = createInterventionSchema.validate(
    req.body ?? {}
  );

  if (error) {
    return res.status(400).json({
      message: "Les informations de l'intervention sont invalides",
      detail: error.details[0].message,
    });
  }

  const intervention = await createIntervention(
    req.user.id,
    value
  );

  res.status(201).json({ intervention });
}