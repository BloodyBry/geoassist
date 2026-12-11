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