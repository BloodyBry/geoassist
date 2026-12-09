import {
  createIntervention,
  listInterventions,
  getIntervention,
  searchNearbyInterventions,
  assignIntervention,
  updateInterventionStatus,
} from "../services/intervention.service.js";

import {
  createInterventionSchema,
  listInterventionsSchema,
  interventionParamsSchema,
  nearbyInterventionsSchema,
  updateStatutSchema,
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

export async function listInterventionsController(req, res) {
  const { error, value } = listInterventionsSchema.validate(
    req.query
  );

  if (error) {
    return res.status(400).json({
      message: "Les filtres sont invalides",
      detail: error.details[0].message,
    });
  }

  const interventions = await listInterventions(req.user, value);

  res.status(200).json({ interventions });
}

export async function getInterventionController(req, res) {
  const { error, value } = interventionParamsSchema.validate(
    req.params
  );

  if (error) {
    return res.status(400).json({
      message: "L'identifiant de l'intervention est invalide",
    });
  }

  const intervention = await getIntervention(
    req.user,
    value.id
  );

  res.status(200).json({ intervention });
}

export async function searchNearbyInterventionsController(
  req,
  res
) {
  const { error, value } = nearbyInterventionsSchema.validate(
    req.query
  );

  if (error) {
    return res.status(400).json({
      message: "Le rayon doit être compris entre 0,1 et 50 km",
    });
  }

  const interventions = await searchNearbyInterventions(
    req.user,
    value.rayon
  );

  res.status(200).json({ interventions });
}

export async function assignInterventionController(req, res) {
  const params = interventionParamsSchema.validate(req.params);

  if (params.error) {
    return res.status(400).json({
      message: "L'identifiant de l'intervention est invalide",
    });
  }

  const body = nearbyInterventionsSchema.validate(
    req.body ?? {}
  );

  if (body.error) {
    return res.status(400).json({
      message: "Le rayon doit être compris entre 0,1 et 50 km",
    });
  }

  const intervention = await assignIntervention(
    req.user,
    params.value.id,
    body.value.rayon
  );

  res.status(200).json({ intervention });
}

export async function updateInterventionStatusController(
  req,
  res
) {
  const params = interventionParamsSchema.validate(req.params);

  if (params.error) {
    return res.status(400).json({
      message: "L'identifiant de l'intervention est invalide",
    });
  }

  const body = updateStatutSchema.validate(req.body ?? {});

  if (body.error) {
    return res.status(400).json({
      message: "Le statut doit être en_cours ou terminee",
    });
  }

  const intervention = await updateInterventionStatus(
    req.user.id,
    params.value.id,
    body.value.statut
  );

  res.status(200).json({ intervention });
}