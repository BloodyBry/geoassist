import Joi from "joi";
import { createSiteSchema } from "./site.validator.js";

export const siteIdParamsSchema = Joi.object({
  id: Joi.string().hex().length(24).required(),
}).unknown(false);

export const updateSiteSchema = createSiteSchema
  .fork(
    ["nom", "adresse", "secteurId", "localisation"],
    (champ) => champ.optional()
  )
  .min(1)
  .unknown(false);