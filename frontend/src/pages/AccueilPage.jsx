export default function AccueilPage({ user, onLogout }) {
  const role = user.role === "client" ? "Client" : "Technicien";

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
      <section className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="mb-2 text-sm font-semibold text-indigo-600">
          GeoAssist · Espace {role}
        </p>

        <h1 className="text-xl font-semibold text-slate-900">
          Bienvenue, {user.nom}
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Vous êtes connecté à votre compte.
        </p>

        <p className="mt-6 text-sm text-slate-600">
          {user.email}
        </p>

        <button
          type="button"
          onClick={onLogout}
          className="mt-6 h-10 cursor-pointer rounded-md border border-slate-300 bg-white px-4 text-sm font-medium text-slate-900 shadow-sm hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        >
          Se déconnecter
        </button>
      </section>
    </main>
  );
}