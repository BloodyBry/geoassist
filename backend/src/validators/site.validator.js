import Joi from "joi";
import geoPointSchema from "./point.validator.js";

export const createSiteSchema = Joi.object({
  nom: Joi.string().trim().required(),

  adresse: Joi.string().trim().required(),

  secteurId: Joi.string().hex().length(24).required(),

  localisation: geoPointSchema.required(),
}).unknown(false);