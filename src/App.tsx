import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { ensureAnonymousSession } from "./lib/auth";
import { createGroup, getGroups } from "./services/groups";
import type { ExpenseGroup } from "./types/group";

function App() {
  const [groups, setGroups] = useState<ExpenseGroup[]>([]);
  const [name, setName] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadGroups() {
      try {
        await ensureAnonymousSession();
        const savedGroups = await getGroups();

        if (active) {
          setGroups(savedGroups);
        }
      } catch (caughtError) {
        console.error(caughtError);

        if (active) {
          setError("Could not load your groups.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadGroups();

    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedName = name.trim();

    if (!trimmedName) {
      setError("Enter a group name.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const newGroup = await createGroup({
        name: trimmedName,
        currency,
      });

      setGroups((currentGroups) => [newGroup, ...currentGroups]);
      setName("");
    } catch (caughtError) {
      console.error(caughtError);
      setError("Could not create the group.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-100">
      <header className="bg-blue-600 px-6 py-5 text-white shadow">
        <div className="mx-auto max-w-5xl">
          <h1 className="text-3xl font-bold">Fairs</h1>
          <p className="text-blue-100">Split expenses. Settle fairly.</p>
        </div>
      </header>

      <div className="mx-auto grid max-w-5xl gap-8 px-6 py-10 md:grid-cols-[360px_1fr]">
        <section className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-900">
            Create a group
          </h2>

          <form className="mt-6 space-y-5" onSubmit={handleSubmit}>
            <div>
              <label
                className="mb-2 block text-sm font-medium text-slate-700"
                htmlFor="group-name"
              >
                Group name
              </label>

              <input
                id="group-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Miami Trip"
                maxLength={100}
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div>
              <label
                className="mb-2 block text-sm font-medium text-slate-700"
                htmlFor="currency"
              >
                Currency
              </label>

              <select
                id="currency"
                value={currency}
                onChange={(event) => setCurrency(event.target.value)}
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="USD">USD — US Dollar</option>
                <option value="CAD">CAD — Canadian Dollar</option>
                <option value="EUR">EUR — Euro</option>
                <option value="GBP">GBP — British Pound</option>
              </select>
            </div>

            <button
              disabled={saving}
              className="w-full rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? "Creating..." : "Create group"}
            </button>
          </form>

          {error && (
            <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}
        </section>

        <section>
          <h2 className="text-2xl font-semibold text-slate-900">Your groups</h2>

          {loading ? (
            <p className="mt-5 text-slate-500">Loading groups...</p>
          ) : groups.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
              <p className="font-medium text-slate-700">No groups yet</p>
              <p className="mt-1 text-sm text-slate-500">
                Create your first group to start splitting expenses.
              </p>
            </div>
          ) : (
            <div className="mt-5 grid gap-4">
              {groups.map((group) => (
                <article
                  key={group.id}
                  className="rounded-2xl bg-white p-6 shadow-sm"
                >
                  <h3 className="text-lg font-semibold text-slate-900">
                    {group.name}
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    Currency: {group.currency}
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export default App;
