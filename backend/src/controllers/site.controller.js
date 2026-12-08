import {
  createSite,
  listSites,
} from "../services/site.service.js";

import { createSiteSchema } from "../validators/site.validator.js";

export async function createSiteController(req, res) {
  const { error, value } = createSiteSchema.validate(req.body ?? {});

  if (error) {
    return res.status(400).json({
      message: "Les informations du site sont invalides",
      detail: error.details[0].message,
    });
  }

  const site = await createSite(req.user.id, value);

  res.status(201).json({ site });
}

export async function listSitesController(req, res) {
  const sites = await listSites(req.user.id);

  res.status(200).json({ sites });
}