import Joi from "joi";
import { login } from "../services/auth.service.js";

const loginSchema = Joi.object({
  email: Joi.string()
    .trim()
    .lowercase()
    .email({ tlds: { allow: false } })
    .required(),

  motDePasse: Joi.string()
    .max(72, "utf8")
    .required(),
}).required();

export async function loginController(req, res) {
  const { error, value } = loginSchema.validate(req.body ?? {});

  if (error) {
    return res.status(400).json({
      message: "Un e-mail valide et un mot de passe sont requis",
    });
  }

  const resultat = await login(value.email, value.motDePasse);

  res.status(200).json(resultat);
}


export function meController(req, res) {
  const utilisateur = req.user;

  res.status(200).json({
    user: {
      id: utilisateur.id,
      nom: utilisateur.nom,
      email: utilisateur.email,
      role: utilisateur.role,
      disponible: utilisateur.disponible,
      localisation: utilisateur.localisation,
      datePosition: utilisateur.datePosition,
    },
  });
}