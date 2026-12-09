import mongoose from "mongoose";
import pointSchema from "./point.schema.js";

export const STATUTS_INTERVENTION = [
  "a_prendre_en_charge",
  "affectee",
  "en_cours",
  "terminee",
];

const noteSchema = new mongoose.Schema(
  {
    texte: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },
    auteurId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Utilisateur",
      required: true,
    },
    dateCreation: {
      type: Date,
      required: true,
      default: Date.now,
    },
  },
  { _id: false }
);

const historiqueSchema = new mongoose.Schema(
  {
    statut: {
      type: String,
      enum: STATUTS_INTERVENTION,
      required: true,
    },
    acteurId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Utilisateur",
      required: true,
    },
    dateChangement: {
      type: Date,
      required: true,
      default: Date.now,
    },
  },
  { _id: false }
);

const interventionSchema = new mongoose.Schema({
  titre: {
    type: String,
    required: true,
    trim: true,
  },

  description: {
    type: String,
    required: true,
    trim: true,
  },

  clientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Utilisateur",
    required: true,
  },

  siteId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Site",
    required: true,
  },

  secteurId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Secteur",
    required: true,
  },

  technicienId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Utilisateur",
    default: null,
  },

  localisation: {
    type: pointSchema,
    required: true,
  },

  statut: {
    type: String,
    enum: STATUTS_INTERVENTION,
    required: true,
    default: "a_prendre_en_charge",
  },

  dateCreation: {
    type: Date,
    required: true,
    default: Date.now,
  },

  dateCloture: {
    type: Date,
    default: null,
  },

  notes: {
    type: [noteSchema],
    default: [],
  },

  historique: {
    type: [historiqueSchema],
    default: [],
    validate: {
      validator: (historique) => historique.length > 0,
      message: "L'historique doit contenir au moins une entrée",
    },
  },
});

interventionSchema.index({ localisation: "2dsphere" });

interventionSchema.index(
  { technicienId: 1 },
  {
    name: "unique_active_mission_per_technician",
    unique: true,
    partialFilterExpression: {
      technicienId: { $type: "objectId" },
      statut: { $in: ["affectee", "en_cours"] },
    },
  }
);

const Intervention = mongoose.model(
  "Intervention",
  interventionSchema,
  "interventions"
);

export default Intervention;