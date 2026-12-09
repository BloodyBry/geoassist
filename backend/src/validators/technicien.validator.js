import Joi from "joi";
import geoPointSchema from "./point.validator.js";

export const positionSchema = Joi.object({
  localisation: geoPointSchema.required(),
}).unknown(false);

export const disponibiliteSchema = Joi.object({
  disponible: Joi.boolean().strict().required(),
}).unknown(false);