import mongoose from "mongoose";
import pointSchema from "./point.schema.js";

const siteSchema = new mongoose.Schema({
  nom: {
    type: String,
    required: true,
    trim: true,
  },

  adresse: {
    type: String,
    required: true,
    trim: true,
  },

  clientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Utilisateur",
    required: true,
  },

  secteurId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Secteur",
    required: true,
  },

  localisation: {
    type: pointSchema,
    required: true,
  },
});

siteSchema.index({ clientId: 1 });

const Site = mongoose.model("Site", siteSchema, "sites");

export default Site;