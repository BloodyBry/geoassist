import {
  getSiteForEdit,
  updateSite,
} from "../services/site.service.js";

import {
  siteIdParamsSchema,
  updateSiteSchema,
} from "../validators/site-edit.validator.js";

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

export async function getSiteForEditController(req, res, next) {
  try {
    const params = valider(siteIdParamsSchema, req.params);

    const site = await getSiteForEdit(
      req.user.id,
      params.id
    );

    res.json({ site });
  } catch (error) {
    next(error);
  }
}

export async function updateSiteController(req, res, next) {
  try {
    const params = valider(siteIdParamsSchema, req.params);
    const data = valider(updateSiteSchema, req.body);

    const site = await updateSite(
      req.user.id,
      params.id,
      data
    );

    res.json({ site });
  } catch (error) {
    next(error);
  }
}