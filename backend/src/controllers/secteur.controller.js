import Joi from "joi";
import { listSecteurs } from "../services/secteur.service.js";

const querySchema = Joi.object({
  actif: Joi.boolean(),
});

export async function listSecteursController(req, res) {
  const { error, value } = querySchema.validate(req.query);

  if (error) {
    return res.status(400).json({
      message: "Le filtre actif doit valoir true ou false",
    });
  }

  const secteurs = await listSecteurs(value.actif);

  res.status(200).json({ secteurs });
}