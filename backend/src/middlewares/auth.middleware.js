import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import Utilisateur from "../models/utilisateur.model.js";

function sessionError() {
  const error = new Error("Session absente, invalide ou expirée");
  error.statusCode = 401;
  return error;
}

export async function requireAuth(req, res, next) {
  const authorization = req.get("Authorization") || "";
  const [scheme, token, extra] = authorization.trim().split(/\s+/);

  if (scheme.toLowerCase() !== "bearer" || !token || extra) {
    return next(sessionError());
  }

  if (!process.env.JWT_SECRET) {
    throw new Error("La variable JWT_SECRET est manquante");
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ["HS256"],
    });

    if (
      typeof payload !== "object" ||
      !mongoose.isObjectIdOrHexString(payload.sub)
    ) {
      return next(sessionError());
    }

    const utilisateur = await Utilisateur.findById(payload.sub);

    if (!utilisateur) {
      return next(sessionError());
    }

    req.user = utilisateur;

    next();
  } catch (error) {
    const erreursJWT = [
      "JsonWebTokenError",
      "TokenExpiredError",
      "NotBeforeError",
    ];

    if (erreursJWT.includes(error.name)) {
      return next(sessionError());
    }

    next(error);
  }
}