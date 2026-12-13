const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:3000/api";

export async function getStatistiquesSecteurs(token, filtres = {}) {
  const query = new URLSearchParams();

  if (filtres.dateDebut) {
    query.set("dateDebut", filtres.dateDebut);
  }

  if (filtres.dateFin) {
    query.set("dateFin", filtres.dateFin);
  }

  const queryString = query.toString();

  const url =
    `${API_URL}/statistiques/secteurs` +
    (queryString ? `?${queryString}` : "");

  let response;

  try {
    response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  } catch {
    throw new Error(
      "Impossible de joindre le serveur pour charger les statistiques."
    );
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(
      data.message || "Impossible de charger les statistiques."
    );

    error.status = response.status;
    throw error;
  }

  if (!Array.isArray(data.statistiques)) {
    throw new Error("Les statistiques reçues sont invalides.");
  }

  return data.statistiques;
}