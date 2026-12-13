import { useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router";

import LoginPage from "./pages/LoginPage.jsx";
import AccueilPage from "./pages/AccueilPage.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import { getMe } from "./services/auth.service.js";

import SitesPage from "./pages/SitesPage.jsx";

import NouvelleInterventionPage from "./pages/NouvelleInterventionPage.jsx";

import InterventionsPage from "./pages/InterventionsPage.jsx";

import DetailInterventionPage from "./pages/DetailInterventionPage.jsx";

import PositionTechnicienPage from "./pages/PositionTechnicienPage.jsx";

import InterventionsProchesPage from "./pages/InterventionsProchesPage.jsx";

import MissionsPage from "./pages/MissionsPage.jsx";

import ModifierSitePage from "./pages/ModifierSitePage.jsx";

import StatistiquesPage from "./pages/StatistiquesPage.jsx";

const TOKEN_KEY = "geoassist_token";

function getDelaiExpiration(token) {
  try {
    const contenu = token.split(".")[1];
    const base64 = contenu.replace(/-/g, "+").replace(/_/g, "/");
    const donnees = JSON.parse(atob(base64));

    if (!Number.isFinite(donnees.exp)) return 0;

    return Math.max(0, donnees.exp * 1000 - Date.now());
  } catch {
    return 0;
  }
}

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

  useEffect(() => {
    if (!session) return;

    const timer = window.setTimeout(() => {
      sessionStorage.removeItem(TOKEN_KEY);
      setSession(null);
    }, getDelaiExpiration(session.token));

    return () => {
      window.clearTimeout(timer);
    };
  }, [session]);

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
              className="cursor-pointer rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              Réessayer
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="cursor-pointer rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-900 hover:bg-slate-100"
            >
              Revenir à la connexion
            </button>
          </div>
        </section>
      </main>
    );
  }

  const accueil = !session
    ? "/connexion"
    : session.user.role === "client"
      ? "/client"
      : "/technicien";

  return (
    <Routes>
      <Route
        path="/connexion"
        element={
          session ? (
            <Navigate to={accueil} replace />
          ) : (
            <LoginPage onLogin={handleLogin} />
          )
        }
      />

      <Route
        path="/client"
        element={
          <ProtectedRoute session={session} role="client">
            <AccueilPage
              user={session?.user}
              token={session?.token}
              onLogout={handleLogout}
            />
          </ProtectedRoute>
        }
      />

      <Route
        path="/technicien"
        element={
          <ProtectedRoute session={session} role="technicien">
            <AccueilPage
              user={session?.user}
              onLogout={handleLogout}
            />
          </ProtectedRoute>
        }
      />

      <Route
        path="/client/sites"
        element={
          <ProtectedRoute session={session} role="client">
            <SitesPage
              token={session?.token}
              onLogout={handleLogout}
            />
          </ProtectedRoute>
        }
      />

      <Route
        path="/client/interventions/nouvelle"
        element={
          <ProtectedRoute session={session} role="client">
            <NouvelleInterventionPage
              token={session?.token}
              onLogout={handleLogout}
            />
          </ProtectedRoute>
        }
      />

      <Route
        path="/client/interventions"
        element={
          <ProtectedRoute session={session} role="client">
            <InterventionsPage
              token={session?.token}
              onLogout={handleLogout}
            />
          </ProtectedRoute>
        }
      />

      <Route
        path="/client/interventions/:id"
        element={
          <ProtectedRoute session={session} role="client">
            <DetailInterventionPage
              token={session?.token}
              onLogout={handleLogout}
            />
          </ProtectedRoute>
        }
      />

      <Route
        path="/technicien/position"
        element={
          <ProtectedRoute session={session} role="technicien">
            <PositionTechnicienPage
              token={session?.token}
              onLogout={handleLogout}
            />
          </ProtectedRoute>
        }
      />

      <Route
        path="/technicien/proches"
        element={
          <ProtectedRoute session={session} role="technicien">
            <InterventionsProchesPage
              token={session?.token}
              onLogout={handleLogout}
            />
          </ProtectedRoute>
        }
      />

      <Route
        path="/technicien/missions/:id"
        element={
          <ProtectedRoute session={session} role="technicien">
            <DetailInterventionPage
              token={session?.token}
              onLogout={handleLogout}
              role="technicien"
            />
          </ProtectedRoute>
        }
      />

      <Route
        path="/technicien/missions"
        element={
          <ProtectedRoute session={session} role="technicien">
            <MissionsPage
              token={session?.token}
              onLogout={handleLogout}
            />
          </ProtectedRoute>
        }
      />

      <Route
        path="/client/sites/:id/modifier"
        element={
          <ProtectedRoute session={session} role="client">
            <ModifierSitePage
              token={session?.token}
              onLogout={handleLogout}
            />
          </ProtectedRoute>
        }
      />

      <Route
        path="/client/statistiques"
        element={
          <ProtectedRoute session={session} role="client">
            <StatistiquesPage
              token={session?.token}
              onLogout={handleLogout}
            />
          </ProtectedRoute>
        }
      />

      <Route
        path="*"
        element={<Navigate to={accueil} replace />}
      />
    </Routes>
  );
}