import { useEffect, useState } from "react";
import LoginPage from "./pages/LoginPage.jsx";
import { getMe } from "./services/auth.service.js";

const TOKEN_KEY = "geoassist_token";

export default function App() {
  const [session, setSession] = useState(null);
  const [verification, setVerification] = useState(true);
  const [erreurSession, setErreurSession] = useState("");
  const [tentative, setTentative] = useState(0);

  useEffect(() => {
    let actif = true;

    async function restaurerSession() {
      try {
        const token = sessionStorage.getItem(TOKEN_KEY);

        if (!token) return;

        const user = await getMe(token);

        if (actif) {
          setSession({ token, user });
        }
      } catch (error) {
        if (!actif) return;

        if (error.status === 401) {
          sessionStorage.removeItem(TOKEN_KEY);
          setSession(null);
        } else {
          setErreurSession(error.message);
        }
      } finally {
        if (actif) {
          setVerification(false);
        }
      }
    }

    restaurerSession();

    return () => {
      actif = false;
    };
  }, [tentative]);

  function handleLogin(resultat) {
    sessionStorage.setItem(TOKEN_KEY, resultat.token);
    setSession(resultat);
    setErreurSession("");
  }

  function handleLogout() {
    sessionStorage.removeItem(TOKEN_KEY);
    setSession(null);
    setErreurSession("");
  }

  function reessayer() {
    setErreurSession("");
    setVerification(true);
    setTentative((valeur) => valeur + 1);
  }

  if (verification) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
        <p role="status" className="text-sm text-slate-600">
          Vérification de votre session…
        </p>
      </main>
    );
  }

  if (erreurSession) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
        <section className="w-full max-w-md space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h1 className="text-xl font-semibold text-slate-900">
            Connexion interrompue
          </h1>

          <p role="alert" className="text-sm text-slate-600">
            {erreurSession}
          </p>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={reessayer}
              className="cursor-pointer rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
            >
              Réessayer
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="cursor-pointer rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-900 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
            >
              Revenir à la connexion
            </button>
          </div>
        </section>
      </main>
    );
  }

  if (!session) {
    return <LoginPage onLogin={handleLogin} />;
  }

  const role =
    session.user.role === "client" ? "Client" : "Technicien";

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
      <section className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="mb-2 text-sm font-semibold text-indigo-600">
          GeoAssist · Espace {role}
        </p>

        <h1 className="text-xl font-semibold text-slate-900">
          Bienvenue, {session.user.nom}
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Vous êtes connecté à votre compte.
        </p>

        <p className="mt-6 text-sm text-slate-600">
          {session.user.email}
        </p>

        <button
          type="button"
          onClick={handleLogout}
          className="mt-6 h-10 cursor-pointer rounded-md border border-slate-300 bg-white px-4 text-sm font-medium text-slate-900 shadow-sm hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        >
          Se déconnecter
        </button>
      </section>
    </main>
  );
}