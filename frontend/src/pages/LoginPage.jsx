import { useState } from "react";
import { login } from "../services/auth.service.js";

export default function LoginPage({ onLogin }) {
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [erreur, setErreur] = useState("");
  const [chargement, setChargement] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    if (chargement) return;

    setErreur("");
    setChargement(true);

    try {
      const resultat = await login(email, motDePasse);
      onLogin(resultat);
    } catch (error) {
      setErreur(error.message);
    } finally {
      setChargement(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-md space-y-6">
        <header className="text-center">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            GeoAssist
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Gestion des interventions techniques
          </p>
        </header>

        <section
          aria-labelledby="connexion-title"
          className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <h2
            id="connexion-title"
            className="text-xl font-semibold text-slate-900"
          >
            Connexion
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Accédez à votre espace client ou technicien.
          </p>

          <form
            onSubmit={handleSubmit}
            className="mt-6 space-y-5"
            aria-busy={chargement}
          >
            {erreur && (
              <p
                role="alert"
                className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
              >
                {erreur}
              </p>
            )}

            <div className="space-y-2">
              <label
                htmlFor="email"
                className="block text-sm font-medium text-slate-900"
              >
                Adresse e-mail
              </label>

              <input
                id="email"
                name="email"
                type="email"
                autoComplete="username"
                placeholder="nom@exemple.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                disabled={chargement}
                required
                className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 shadow-sm outline-none placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-50"
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="motDePasse"
                className="block text-sm font-medium text-slate-900"
              >
                Mot de passe
              </label>

              <input
                id="motDePasse"
                name="motDePasse"
                type="password"
                autoComplete="current-password"
                placeholder="Votre mot de passe"
                value={motDePasse}
                onChange={(event) => setMotDePasse(event.target.value)}
                disabled={chargement}
                required
                className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 shadow-sm outline-none placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-50"
              />
            </div>

            <button
              type="submit"
              disabled={chargement}
              className="h-10 w-full cursor-pointer rounded-md bg-indigo-600 px-4 text-sm font-medium text-white transition-colors hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-wait disabled:opacity-50"
            >
              {chargement ? "Connexion en cours…" : "Se connecter"}
            </button>
          </form>
        </section>

        <p className="text-center text-xs text-slate-500">
          Utilisez le compte fourni par votre entreprise.
        </p>
      </div>
    </main>
  );
}