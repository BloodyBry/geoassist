import { Navigate } from "react-router";

export default function ProtectedRoute({ session, role, children }) {
  if (!session) {
    return <Navigate to="/connexion" replace />;
  }

  if (session.user.role !== role) {
    const destination =
      session.user.role === "client" ? "/client" : "/technicien";

    return <Navigate to={destination} replace />;
  }

  return children;
}