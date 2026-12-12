const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:3000/api";

async function modifierTechnicien(token, chemin, donnees) {
  let response;

  try {
    response = await fetch(`${API_URL}/techniciens/me/${chemin}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(donnees),
    });
  } catch {
    throw new Error(
      "Impossible de confirmer la modification. Actualisez la page pour vérifier les données enregistrées."
    );
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(
      data.message || "La modification a échoué."
    );

    error.status = response.status;
    throw error;
  }

  if (typeof data.technicien?.disponible !== "boolean") {
    throw new Error("La confirmation reçue est incomplète.");
  }

  return data.technicien;
}

export function enregistrerPosition(token, localisation) {
  return modifierTechnicien(token, "position", {
    localisation,
  });
}

export function changerDisponibilite(token, disponible) {
  return modifierTechnicien(token, "disponibilite", {
    disponible,
  });
}