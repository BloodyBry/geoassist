import Utilisateur from "../models/utilisateur.model.js";
import Secteur from "../models/secteur.model.js";
import Site from "../models/site.model.js";
import Intervention from "../models/intervention.model.js";

export async function seedDemo() {
  const client1 = await Utilisateur.findOne({
    email: "client1@geoassist.test",
  });

  const client2 = await Utilisateur.findOne({
    email: "client2@geoassist.test",
  });

  const technicien2 = await Utilisateur.findOne({
    email: "technicien2@geoassist.test",
  });

  const centre = await Secteur.findOne({ code: "CENTRE" });
  const nord = await Secteur.findOne({ code: "NORD" });
  const sud = await Secteur.findOne({ code: "SUD" });

  if (
    !client1 || !client2 || !technicien2 ||
    !centre || !nord || !sud
  ) {
    throw new Error(
      "Les comptes et secteurs doivent être initialisés avant les données de démonstration"
    );
  }

  await Site.init();
  await Intervention.init();

  const lieux = [
    {
      nom: "Démo Centre A",
      client: client1,
      secteur: centre,
      coordinates: [-7.5898, 33.5731],
    },
    {
      nom: "Démo Centre B",
      client: client1,
      secteur: centre,
      coordinates: [-7.5898, 33.5761],
    },
    {
      nom: "Démo Nord C",
      client: client1,
      secteur: nord,
      coordinates: [-7.5828, 33.5731],
    },
    {
      nom: "Démo Nord D",
      client: client2,
      secteur: nord,
      coordinates: [-7.5898, 33.5831],
    },
    {
      nom: "Démo Centre E",
      client: client2,
      secteur: centre,
      coordinates: [-7.5898, 33.6031],
    },
    {
      nom: "Démo Sud F",
      client: client1,
      secteur: sud,
      coordinates: [-7.5898, 33.7231],
    },
  ];

  const sites = [];

  for (const lieu of lieux) {
    const site = await Site.findOneAndUpdate(
      {
        nom: lieu.nom,
        clientId: lieu.client.id,
      },
      {
        $setOnInsert: {
          nom: lieu.nom,
          adresse: "Adresse du site de démonstration",
          clientId: lieu.client.id,
          secteurId: lieu.secteur.id,
          localisation: {
            type: "Point",
            coordinates: lieu.coordinates,
          },
        },
      },
      {
        upsert: true,
        returnDocument: "after",
        runValidators: true,
      }
    );

    sites.push(site);
  }

  const demandes = [
    { site: 0, titre: "Démo - Climatiseur arrêté" },
    { site: 0, titre: "Démo - Pompe à contrôler" },
    { site: 1, titre: "Démo - Ventilation défectueuse" },
    { site: 2, titre: "Démo - Équipement sans alimentation" },
    { site: 3, titre: "Démo - Fuite à réparer" },
    { site: 4, titre: "Démo - Capteur défaillant" },
    { site: 5, titre: "Démo - Demande éloignée ouverte" },
    {
      site: 5,
      titre: "Démo - Résolution en 30 minutes",
      statut: "terminee",
      duree: 30,
    },
    {
      site: 5,
      titre: "Démo - Résolution en 90 minutes",
      statut: "terminee",
      duree: 90,
    },
    {
      site: 3,
      titre: "Démo - Mission déjà affectée",
      statut: "affectee",
    },
  ];

  const debut = new Date(Date.now() - 120 * 60_000);

  for (const demande of demandes) {
    const site = sites[demande.site];
    const statut = demande.statut || "a_prendre_en_charge";

    const historique = [
      {
        statut: "a_prendre_en_charge",
        acteurId: site.clientId,
        dateChangement: debut,
      },
    ];

    if (statut !== "a_prendre_en_charge") {
      historique.push({
        statut: "affectee",
        acteurId: technicien2.id,
        dateChangement: new Date(debut.getTime() + 5 * 60_000),
      });
    }

    if (statut === "en_cours" || statut === "terminee") {
      historique.push({
        statut: "en_cours",
        acteurId: technicien2.id,
        dateChangement: new Date(debut.getTime() + 10 * 60_000),
      });
    }

    let dateCloture = null;

    if (statut === "terminee") {
      dateCloture = new Date(
        debut.getTime() + demande.duree * 60_000
      );

      historique.push({
        statut: "terminee",
        acteurId: technicien2.id,
        dateChangement: dateCloture,
      });
    }

    await Intervention.findOneAndUpdate(
      {
        siteId: site.id,
        titre: demande.titre,
      },
      {
        $setOnInsert: {
          titre: demande.titre,
          description: "Intervention du jeu de démonstration.",
          clientId: site.clientId,
          siteId: site.id,
          secteurId: site.secteurId,
          technicienId:
            statut === "a_prendre_en_charge"
              ? null
              : technicien2.id,
          localisation: {
            type: "Point",
            coordinates: [...site.localisation.coordinates],
          },
          statut,
          dateCreation: debut,
          dateCloture,
          historique,
          notes: [],
        },
      },
      {
        upsert: true,
        runValidators: true,
      }
    );
  }

  console.log(
    "6 sites et 10 interventions de démonstration prêts"
  );
}