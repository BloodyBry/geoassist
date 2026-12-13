import test from "node:test";
import assert from "node:assert/strict";

import Intervention from "../src/models/intervention.model.js";

import {
  buildAssignmentUpdate,
  checkTechnicienEligibility,
  buildStatusUpdate,
} from "../src/services/intervention.service.js";

const technicien = {
  id: "507f1f77bcf86cd799439011",
  role: "technicien",
  disponible: true,
  localisation: {
    type: "Point",
    coordinates: [-7.5898, 33.5731],
  },
  datePosition: new Date("2026-12-13T10:00:00.000Z"),
};

const dateAction = new Date("2026-12-13T10:05:00.000Z");

test(
  "UNIT-01: Une affectation valide prépare le statut, le technicien et l’historique",
  async (t) => {
    t.mock.method(
      Intervention,
      "exists",
      async () => null
    );

    await checkTechnicienEligibility(technicien);

    const modification = buildAssignmentUpdate(
      technicien.id,
      dateAction
    );

    assert.equal(
      modification.$set.statut,
      "affectee"
    );

    assert.equal(
      String(modification.$set.technicienId),
      technicien.id
    );

    const evenement = modification.$push.historique;

    assert.equal(
      evenement.statut,
      "affectee"
    );

    assert.equal(
      String(evenement.acteurId),
      technicien.id
    );

    assert.deepEqual(
      evenement.dateChangement,
      dateAction
    );
  }
);

test(
  "UNIT-02: Un technicien indisponible ou déjà occupé est refusé",
  async (t) => {
    const rechercheMission = t.mock.method(
      Intervention,
      "exists",
      async () => null
    );

    await assert.rejects(
      () =>
        checkTechnicienEligibility({
          ...technicien,
          disponible: false,
        }),
      (error) =>
        error.statusCode === 409 &&
        /disponib/i.test(error.message)
    );

    rechercheMission.mock.mockImplementation(
      async () => ({
        _id: "507f191e810c19729de860ea",
      })
    );

    await assert.rejects(
      () => checkTechnicienEligibility(technicien),
      (error) =>
        error.statusCode === 409 &&
        /mission|occup|intervention/i.test(error.message)
    );
  }
);

test(
  "UNIT-03: Une mission affectée ne peut pas être terminée directement",
  () => {
    assert.throws(
      () =>
        buildStatusUpdate(
          "affectee",
          "terminee",
          technicien.id,
          dateAction
        ),
      {
        statusCode: 409,
      }
    );
  }
);