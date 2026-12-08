import { Button } from "@/components/ui/button";

function App() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-bold text-slate-900">
          GeoAssist
        </h1>

        <p className="mt-3 text-slate-500">
          Gestion des interventions techniques
        </p>

        <Button className="mt-6 bg-indigo-600 text-white hover:bg-indigo-700">
          Se connecter
        </Button>
      </div>
    </main>
  );
}

export default App;