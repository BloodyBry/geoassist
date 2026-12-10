const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:3000/api";

export async function login(email, motDePasse) {
  let response;

  try {
    response = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        motDePasse,
      }),
    });
  } catch {
    throw new Error(
      "Le service est indisponible. Réessayez dans un instant."
    );
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data.message || "La connexion a échoué."
    );
  }

  if (!data.token || !data.user) {
    throw new Error(
      "Une erreur est survenue pendant la connexion."
    );
  }

  return data;
}