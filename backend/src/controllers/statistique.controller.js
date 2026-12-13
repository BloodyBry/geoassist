import { statistiquesQuerySchema } from "../validators/statistique.validator.js";

import { getStatistiquesSecteurs } from "../services/statistique.service.js";

export async function statistiquesSecteursController(req, res, next) {
  try {
    const { error, value } = statistiquesQuerySchema.validate(
      req.query,
      {
        abortEarly: false,
      }
    );

    if (error) {
      const erreur = new Error(
        error.details.map((detail) => detail.message).join(" ")
      );

      erreur.statusCode = 400;
      throw erreur;
    }

    const statistiques = await getStatistiquesSecteurs(
      req.user.id,
      value
    );

    res.json({ statistiques });
  } catch (error) {
    next(error);
  }
}