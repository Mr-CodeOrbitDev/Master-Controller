import Link from "next/link";
import { Plus } from "lucide-react";
import { loadApps } from "@/lib/data";
import { Live, Rise } from "@/components/motion";
import AppCard from "@/components/AppCard";

export const dynamic = "force-dynamic";

export default async function AppList() {
  const { apps, health, error } = await loadApps();
  return (
    <>
      <Rise className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-4xl font-semibold">Connected Apps</h1>
          <p className="mt-1 text-ink/70">Tap an app to see its permissions.</p>
        </div>
        <div className="flex items-center gap-3">
          <Live />
          <Link href="/register" className="btn-primary"><Plus size={16} /> Register app</Link>
        </div>
      </Rise>

      {error && <p role="alert" className="glass mt-6 rounded-2xl p-4 text-sm text-bad">{error}</p>}
      {!error && apps.length === 0 && (
        <Rise i={1} className="glass mt-8 rounded-2xl p-8">
          <p className="font-display text-2xl">No apps yet</p>
          <p className="mt-1 text-sm text-ink/70">Register an app to see it here with its permissions.</p>
        </Rise>
      )}

      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {apps.map((a, i) => (
          <Rise key={a.id} i={i + 1}>
            <AppCard app={a} health={health[i]} />
          </Rise>
        ))}
      </div>
    </>
  );
}
