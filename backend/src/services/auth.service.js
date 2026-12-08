import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import Utilisateur from "../models/utilisateur.model.js";

export async function login(email, motDePasse) {
  const utilisateur = await Utilisateur.findOne({ email })
    .select("+motDePasseHash");

  const motDePasseValide =
    utilisateur &&
    await bcrypt.compare(motDePasse, utilisateur.motDePasseHash);

  if (!motDePasseValide) {
    const error = new Error("E-mail ou mot de passe incorrect");
    error.statusCode = 401;
    throw error;
  }

  if (!process.env.JWT_SECRET) {
    throw new Error("La variable JWT_SECRET est manquante");
  }

  const token = jwt.sign(
    {
      sub: utilisateur.id,
      role: utilisateur.role,
    },
    process.env.JWT_SECRET,
    {
      algorithm: "HS256",
      expiresIn: "2h",
    }
  );

  return {
    token,
    user: {
      id: utilisateur.id,
      nom: utilisateur.nom,
      email: utilisateur.email,
      role: utilisateur.role,
    },
  };
}