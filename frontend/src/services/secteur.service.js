const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:3000/api";

export async function getSecteursActifs(token) {
  let response;

  try {
    response = await fetch(`${API_URL}/secteurs?actif=true`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  } catch {
    throw new Error("Impossible de charger les secteurs.");
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(
      data.message || "Le chargement des secteurs a échoué."
    );

    error.status = response.status;
    throw error;
  }

  if (!Array.isArray(data.secteurs)) {
    throw new Error("La liste des secteurs reçue est invalide.");
  }

  return data.secteurs;
}