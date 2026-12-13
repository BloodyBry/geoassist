const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:3000/api";

export async function getSites(token) {
  let response;

  try {
    response = await fetch(`${API_URL}/sites`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  } catch {
    throw new Error(
      "Impossible de charger vos sites. Réessayez dans un instant."
    );
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(
      data.message || "Le chargement des sites a échoué."
    );

    error.status = response.status;
    throw error;
  }

  if (!Array.isArray(data.sites)) {
    throw new Error("La réponse reçue ne permet pas d’afficher les sites.");
  }

  return data.sites;
}

export async function createSite(token, siteData) {
  let response;

  try {
    response = await fetch(`${API_URL}/sites`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(siteData),
    });
  } catch {
    throw new Error(
      "Impossible de confirmer la création du site. Vérifiez votre liste avant de réessayer."
    );
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(
      data.message || "La création du site a échoué."
    );

    error.status = response.status;
    throw error;
  }

  if (!data.site?._id) {
    throw new Error(
      "La réponse de création est incomplète. Vérifiez votre liste de sites."
    );
  }

  return data.site;
}

async function requeteEditionSite(token, id, methode, donnees) {
  let response;

  try {
    response = await fetch(
      `${API_URL}/sites/${encodeURIComponent(id)}`,
      {
        method: methode,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: donnees === undefined
          ? undefined
          : JSON.stringify(donnees),
      }
    );
  } catch {
    throw new Error(
      methode === "GET"
        ? "Impossible de charger le site."
        : "Impossible de confirmer la modification. Consultez votre liste avant de réessayer."
    );
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(
      data.message || "L’opération sur le site a échoué."
    );

    error.status = response.status;
    throw error;
  }

  if (!data.site?._id) {
    throw new Error("Les informations reçues sont incomplètes.");
  }

  return data.site;
}

export function getSitePourEdition(token, id) {
  return requeteEditionSite(token, id, "GET");
}

export function modifierSite(token, id, donnees) {
  return requeteEditionSite(token, id, "PATCH", donnees);
}