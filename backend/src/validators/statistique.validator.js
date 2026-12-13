import Joi from "joi";

export const statistiquesQuerySchema = Joi.object({
  dateDebut: Joi.date().iso(),

  dateFin: Joi.date()
    .iso()
    .greater(Joi.ref("dateDebut")),
})
  .and("dateDebut", "dateFin")
  .unknown(false)
  .messages({
    "object.and":
      "La date de début et la date de fin doivent être fournies ensemble.",
    "date.greater":
      "La borne de fin doit être postérieure à la borne de début.",
  });