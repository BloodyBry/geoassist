const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:3000/api";

export async function createIntervention(token, interventionData) {
  let response;

  try {
    response = await fetch(`${API_URL}/interventions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(interventionData),
    });
  } catch {
    throw new Error(
      "Impossible de confirmer le signalement. Vérifiez vos demandes avant de réessayer."
    );
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(
      data.message || "Le signalement a échoué."
    );

    error.status = response.status;
    throw error;
  }

  if (!data.intervention?._id) {
    throw new Error("La confirmation reçue est incomplète.");
  }

  return data.intervention;
}

export async function getInterventions(token) {
  let response;

  try {
    response = await fetch(`${API_URL}/interventions`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  } catch {
    throw new Error(
      "Impossible de joindre le serveur. Vérifiez votre connexion."
    );
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(
      data.message || "Impossible de charger vos interventions."
    );

    error.status = response.status;
    throw error;
  }

  if (!Array.isArray(data.interventions)) {
    throw new Error("La liste reçue du serveur est invalide.");
  }

  return data.interventions;
}

export async function getIntervention(token, id) {
  let response;

  try {
    response = await fetch(
      `${API_URL}/interventions/${encodeURIComponent(id)}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
  } catch {
    throw new Error(
      "Impossible de joindre le serveur. Vérifiez votre connexion."
    );
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message =
      response.status === 404
        ? "Cette intervention est introuvable ou inaccessible."
        : data.message || "Impossible de charger cette intervention.";

    const error = new Error(message);
    error.status = response.status;

    throw error;
  }

  if (!data.intervention?._id) {
    throw new Error("Les informations reçues sont incomplètes.");
  }

  return data.intervention;
}

export async function getInterventionsProches(token, rayon) {
  const query = new URLSearchParams({
    rayon: String(rayon),
  });

  let response;

  try {
    response = await fetch(`${API_URL}/interventions/proches?${query}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  } catch {
    throw new Error(
      "Impossible de joindre le serveur. Vérifiez votre connexion."
    );
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(
      data.message || "Impossible de rechercher les interventions."
    );

    error.status = response.status;
    throw error;
  }

  if (!Array.isArray(data.interventions)) {
    throw new Error("La liste reçue du serveur est invalide.");
  }

  return data.interventions;
}