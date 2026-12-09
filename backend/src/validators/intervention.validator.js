import Joi from "joi";

export const createInterventionSchema = Joi.object({
  titre: Joi.string().trim().required(),

  description: Joi.string().trim().required(),

  siteId: Joi.string().hex().length(24).required(),
}).unknown(false);