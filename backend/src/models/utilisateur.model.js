import mongoose from "mongoose";
import pointSchema from "./point.schema.js";

const utilisateurSchema = new mongoose.Schema({
  nom: {
    type: String,
    required: true,
    trim: true,
  },

  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },

  motDePasseHash: {
    type: String,
    required: true,
    select: false,
  },

  role: {
    type: String,
    enum: ["client", "technicien"],
    required: true,
  },

  disponible: {
    type: Boolean,
    default: false,
  },

  localisation: {
    type: pointSchema,
    default: undefined,
  },

  datePosition: {
    type: Date,
    default: null,
  },
});

const Utilisateur = mongoose.model(
  "Utilisateur",
  utilisateurSchema,
  "users"
);

export default Utilisateur;