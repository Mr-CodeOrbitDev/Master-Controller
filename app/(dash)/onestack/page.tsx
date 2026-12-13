import Link from "next/link";
import { ExternalLink, Plus, ShieldCheck } from "lucide-react";
import { KINDS, loadApps } from "@/lib/data";
import { summarize } from "@/lib/permissions";
import { removeApp } from "@/app/actions";
import { Live, Rise } from "@/components/motion";
import AppLogo from "@/components/AppLogo";

export const dynamic = "force-dynamic";

// OneStack: open and watch the admin panel of every connected app from one screen.
export default async function OneStack() {
  const { apps, health, error } = await loadApps();
  const online = health.filter((h) => h.online).length;

  return (
    <>
      <Rise className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-brand">Master Controller tool</p>
          <h1 className="text-4xl font-semibold">OneStack</h1>
          <p className="mt-2 text-ink/70">
            {apps.length === 0 ? "Nothing connected yet." : `${online} of ${apps.length} apps are online.`}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Live />
          <Link href="/register" className="btn-primary"><Plus size={16} /> Add app</Link>
        </div>
      </Rise>

      {error && (
        <p role="alert" className="glass mt-6 rounded-2xl p-4 text-sm text-bad">
          {error} Check your .env values and that supabase/schema.sql has been run.
        </p>
      )}

      {!error && apps.length === 0 && (
        <Rise i={1} className="mt-8 rounded-md border border-dashed border-ink/30 bg-white/70 p-8">
          <p className="font-display text-xl">Add your first app</p>
          <p className="mt-1 text-sm text-ink/70">
            Save a site and its admin link here, then open every admin panel from this one screen.
          </p>
          <Link href="/register" className="btn-primary mt-4">App Register</Link>
        </Rise>
      )}

      <ul className="mt-8 space-y-3">
        {apps.map((a, i) => {
          const h = health[i];
          const s = summarize(a.permissions ?? []);
          return (
            <li key={a.id}>
              <Rise i={i + 1} className="glass press relative flex flex-col gap-4 rounded-2xl py-4 pl-6 pr-4 md:flex-row md:items-center">
                <span className={`absolute inset-y-0 left-0 w-1.5 rounded-l-2xl ${h.online ? "bg-ok" : "bg-bad"}`} />
                <AppLogo logo={a.logo} name={a.name} size={44} />
                <div className="min-w-0 flex-1">
                  <p className="font-display text-lg">
                    <Link href={`/apps/${a.id}`} className="hover:text-brand">{a.name}</Link>{" "}
                    <span className="ml-1 font-body text-xs text-ink/60">{KINDS[a.kind] ?? a.kind}</span>
                  </p>
                  <p className="truncate text-sm text-ink/60">{a.site_url}</p>
                  {h.stats && (
                    <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                      {Object.entries(h.stats).map(([k, v]) => (
                        <span key={k}><b>{String(v)}</b> {k}</span>
                      ))}
                    </p>
                  )}
                  {s.total > 0 && (
                    <p className="mt-2 flex items-center gap-1.5 text-xs text-ink/60">
                      <ShieldCheck size={14} /> {s.granted} permissions allowed
                      {s.high > 0 && <span className="rounded-full bg-bad/10 px-2 py-0.5 text-bad">{s.high} high risk</span>}
                    </p>
                  )}
                </div>
                <p className={`flex items-center gap-2 text-sm ${h.online ? "text-ok" : "text-bad"}`}>
                  <span className={`dot ${h.online ? "bg-ok" : "bg-bad"}`} />
                  {h.online ? `Online, ${h.ms} ms` : "Offline"}
                </p>
                <div className="flex items-center gap-2">
                  {a.admin_url && (
                    <a href={a.admin_url} target="_blank" rel="noreferrer" className="btn-primary">
                      Open admin panel <ExternalLink size={14} />
                    </a>
                  )}
                  <details className="relative">
                    <summary className="btn-ghost cursor-pointer list-none">Remove</summary>
                    <form action={removeApp} className="absolute right-0 z-20 mt-1 w-60 rounded-md border border-line bg-white p-3 text-sm shadow-md">
                      <p>Remove {a.name} from Master Controller? The site itself is not touched.</p>
                      <input type="hidden" name="id" value={a.id} />
                      <input type="hidden" name="back" value="/onestack" />
                      <button className="btn-danger mt-3">Remove app</button>
                    </form>
                  </details>
                </div>
              </Rise>
            </li>
          );
        })}
      </ul>
    </>
  );
}
