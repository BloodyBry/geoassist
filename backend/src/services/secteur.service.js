import Secteur from "../models/secteur.model.js";

export async function listSecteurs(actif) {
  const filtre = {};

  if (actif !== undefined) {
    filtre.actif = actif;
  }

  return Secteur.find(filtre)
    .select("code libelle actif")
    .sort({ libelle: 1 });
}