import { useEffect, useState } from "react";
import { ensureAnonymousSession } from "./lib/auth";

function App() {
  const [status, setStatus] = useState("Connecting to Supabase...");

  useEffect(() => {
    ensureAnonymousSession()
      .then(() => setStatus("Connected to Supabase"))
      .catch((error: unknown) => {
        console.error(error);
        setStatus("Could not connect to Supabase");
      });
  }, []);

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100">
      <div className="rounded-2xl bg-white p-10 text-center shadow-lg">
        <h1 className="text-4xl font-bold text-blue-600">Fairs</h1>

        <p className="mt-3 text-slate-600">Split expenses. Settle fairly.</p>

        <p className="mt-5 text-sm text-slate-500">{status}</p>

        <button className="mt-6 rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700">
          Create a group
        </button>
      </div>
    </main>
  );
}

export default App;
