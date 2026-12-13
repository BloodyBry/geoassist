import Joi from "joi";

export const noteParamsSchema = Joi.object({
  id: Joi.string().hex().length(24).required(),
}).unknown(false);

export const createNoteSchema = Joi.object({
  texte: Joi.string().trim().min(1).max(1000).required(),
}).unknown(false);