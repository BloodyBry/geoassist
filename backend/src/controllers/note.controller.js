import { addNote } from "../services/note.service.js";

import {
  noteParamsSchema,
  createNoteSchema,
} from "../validators/note.validator.js";

function valider(schema, donnees) {
  const { error, value } = schema.validate(donnees, {
    abortEarly: false,
  });

  if (error) {
    const erreur = new Error(
      error.details.map((detail) => detail.message).join(" ")
    );

    erreur.statusCode = 400;
    throw erreur;
  }

  return value;
}

export async function addNoteController(req, res, next) {
  try {
    const params = valider(noteParamsSchema, req.params);
    const data = valider(createNoteSchema, req.body);

    const intervention = await addNote(
      req.user,
      params.id,
      data.texte
    );

    res.status(201).json({ intervention });
  } catch (error) {
    next(error);
  }
}