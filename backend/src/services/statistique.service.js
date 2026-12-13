import mongoose from "mongoose";

import Intervention from "../models/intervention.model.js";
import Secteur from "../models/secteur.model.js";

export async function getStatistiquesSecteurs(
  clientId,
  { dateDebut, dateFin } = {}
) {
  const filtre = {
    clientId: new mongoose.Types.ObjectId(clientId),
  };

  if (dateDebut && dateFin) {
    filtre.dateCreation = {
      $gte: dateDebut,
      $lt: dateFin,
    };
  }

  return Intervention.aggregate([
    {
      $match: filtre,
    },

    {
      $group: {
        _id: "$secteurId",

        total: {
          $sum: 1,
        },

        terminees: {
          $sum: {
            $cond: [
              { $eq: ["$statut", "terminee"] },
              1,
              0,
            ],
          },
        },

        delaiMoyenMinutes: {
          $avg: {
            $cond: [
              {
                $and: [
                  { $eq: ["$statut", "terminee"] },
                  { $eq: [{ $type: "$dateCloture" }, "date"] },
                ],
              },
              {
                $divide: [
                  {
                    $subtract: [
                      "$dateCloture",
                      "$dateCreation",
                    ],
                  },
                  60000,
                ],
              },
              null,
            ],
          },
        },
      },
    },

    {
      $lookup: {
        from: Secteur.collection.name,
        localField: "_id",
        foreignField: "_id",
        as: "secteur",
      },
    },

    {
      $unwind: {
        path: "$secteur",
        preserveNullAndEmptyArrays: true,
      },
    },

    {
      $project: {
        _id: 0,
        secteurId: "$_id",

        secteur: {
          code: {
            $ifNull: ["$secteur.code", "—"],
          },
          libelle: {
            $ifNull: [
              "$secteur.libelle",
              "Secteur indisponible",
            ],
          },
          actif: {
            $ifNull: ["$secteur.actif", null],
          },
        },

        total: 1,
        terminees: 1,

        delaiMoyenMinutes: {
          $round: ["$delaiMoyenMinutes", 2],
        },
      },
    },

    {
      $sort: {
        "secteur.libelle": 1,
      },
    },
  ]);
}