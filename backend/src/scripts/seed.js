import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcrypt";

import { connectDB } from "../config/db.js";
import Utilisateur from "../models/utilisateur.model.js";
import Secteur from "../models/secteur.model.js";
import { seedDemo } from "./seed-demo.js";

const comptes = [
  {
    nom: "Client Démo 1",
    email: "client1@geoassist.test",
    role: "client",
  },
  {
    nom: "Client Démo 2",
    email: "client2@geoassist.test",
    role: "client",
  },
  {
    nom: "Technicien Démo 1",
    email: "technicien1@geoassist.test",
    role: "technicien",
  },
  {
    nom: "Technicien Démo 2",
    email: "technicien2@geoassist.test",
    role: "technicien",
  },
];

const secteurs = [
  {
    code: "CENTRE",
    libelle: "Secteur Centre",
    actif: true,
  },
  {
    code: "NORD",
    libelle: "Secteur Nord",
    actif: true,
  },
  {
    code: "SUD",
    libelle: "Secteur Sud",
    actif: false,
  },
];

async function seed() {
  try {
    const motDePasse = process.env.SEED_PASSWORD;

    if (!motDePasse) {
      throw new Error("La variable SEED_PASSWORD est manquante");
    }

    await connectDB();

    await Utilisateur.init();
    await Secteur.init();

    // 1. Initialiser les comptes.
    for (const compte of comptes) {
      const utilisateurExistant = await Utilisateur.findOne({
        email: compte.email,
      });

      if (utilisateurExistant) {
        console.log(`Compte déjà existant : ${compte.email}`);
        continue;
      }

      const motDePasseHash = await bcrypt.hash(motDePasse, 12);

      await Utilisateur.create({
        nom: compte.nom,
        email: compte.email,
        role: compte.role,
        motDePasseHash,
      });

      console.log(`Compte créé : ${compte.email}`);
    }

    // 2. Initialiser les secteurs.
    for (const secteur of secteurs) {
      await Secteur.updateOne(
        { code: secteur.code },
        { $setOnInsert: secteur },
        { upsert: true, runValidators: true }
      );

      console.log(`Secteur prêt : ${secteur.code}`);
    }

    // 3. Attendre la fin de l'initialisation des sites et interventions.
    await seedDemo();

    console.log("Initialisation des données terminée");
  } catch (error) {
    console.error("Erreur d'initialisation :", error.message);
    process.exitCode = 1;
  } finally {
    // 4. Fermer la connexion après toutes les opérations.
    await mongoose.disconnect();
  }
}

seed();