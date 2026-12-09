import Joi from "joi";

import {
  STATUTS_INTERVENTION,
} from "../models/intervention.model.js";

export const createInterventionSchema = Joi.object({
  titre: Joi.string().trim().required(),

  description: Joi.string().trim().required(),

  siteId: Joi.string().hex().length(24).required(),
}).unknown(false);

export const listInterventionsSchema = Joi.object({
  statut: Joi.string().valid(...STATUTS_INTERVENTION),

  secteurId: Joi.string().hex().length(24),
}).unknown(false);

export const interventionParamsSchema = Joi.object({
  id: Joi.string().hex().length(24).required(),
}).unknown(false);

export const nearbyInterventionsSchema = Joi.object({
  rayon: Joi.number().min(0.1).max(50).required(),
}).unknown(false);

export const updateStatutSchema = Joi.object({
  statut: Joi.string()
    .valid("en_cours", "terminee")
    .required(),
}).unknown(false);