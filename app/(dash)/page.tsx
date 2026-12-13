import Link from "next/link";
import { Boxes, Wifi, ShieldCheck, ShieldAlert, ArrowRight, Layers, type LucideIcon } from "lucide-react";
import { loadApps } from "@/lib/data";
import { byKey, riskCounts, summarize } from "@/lib/permissions";
import { Counter, Live, Rise } from "@/components/motion";
import RiskBar from "@/components/RiskBar";
import AppLogo from "@/components/AppLogo";

export const dynamic = "force-dynamic";

function Tile({ i, label, value, Icon, tone }: { i: number; label: string; value: number; Icon: LucideIcon; tone: string }) {
  return (
    <Rise i={i}>
      <div className="glass press rounded-2xl p-5">
        <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${tone}`}>
          <Icon size={20} />
        </span>
        <p className="mt-4 font-display text-4xl font-semibold"><Counter value={value} /></p>
        <p className="text-sm text-ink/60">{label}</p>
      </div>
    </Rise>
  );
}

export default async function Overview() {
  const { apps, health, error } = await loadApps();
  const all = apps.flatMap((a) => a.permissions ?? []);
  const risk = riskCounts(all);
  const online = health.filter((h) => h.online).length;
  const granted = all.filter((p) => p.status === "granted" && byKey[p.key]).length;
  const ranked = apps
    .map((a) => ({ a, s: summarize(a.permissions ?? []) }))
    .sort((x, y) => y.s.high - x.s.high)
    .slice(0, 4);

  return (
    <>
      <Rise className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-4xl font-semibold">Overview</h1>
          <p className="mt-1 text-ink/70">
            {apps.length === 0 ? "Nothing connected yet." : `${online} of ${apps.length} apps are online.`}
          </p>
        </div>
        <Live />
      </Rise>

      {error && (
        <p role="alert" className="glass mt-6 rounded-2xl p-4 text-sm text-bad">
          {error} Check your .env values and that supabase/schema.sql has been run.
        </p>
      )}

      {!error && apps.length === 0 && (
        <Rise i={1} className="glass mt-8 rounded-2xl p-8">
          <p className="font-display text-2xl">Register your first app</p>
          <p className="mt-1 text-sm text-ink/70">Add a site or app, pick its permissions and get an App ID and API key.</p>
          <Link href="/register" className="btn-primary mt-4">App Register</Link>
        </Rise>
      )}

      <Rise i={1} className="mt-8">
        <Link
          href="/onestack"
          className="press group relative flex flex-col gap-4 overflow-hidden rounded-2xl bg-gradient-to-r from-ink to-[#222e66] p-6 text-paper shadow-xl shadow-ink/20 md:flex-row md:items-center"
        >
          <span className="absolute inset-y-0 left-0 w-1.5 bg-gold" />
          <span className="flex h-12 w-12 flex-none items-center justify-center rounded-xl bg-white/10 text-gold">
            <Layers size={24} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-xs uppercase tracking-wider text-gold">Tool</span>
            <span className="block font-display text-2xl">OneStack</span>
            <span className="block text-sm text-paper/70">
              Open and watch every app&apos;s admin panel from one screen, with live status and numbers.
            </span>
          </span>
          <span className="btn-primary self-start md:self-auto">
            Open OneStack <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
          </span>
        </Link>
      </Rise>

      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Tile i={1} label="Connected apps" value={apps.length} Icon={Boxes} tone="bg-brand/10 text-brand" />
        <Tile i={2} label="Online now" value={online} Icon={Wifi} tone="bg-ok/10 text-ok" />
        <Tile i={3} label="Permissions granted" value={granted} Icon={ShieldCheck} tone="bg-gold/20 text-[#8a5a00]" />
        <Tile i={4} label="High-risk permissions" value={risk.high} Icon={ShieldAlert} tone="bg-bad/10 text-bad" />
      </div>

      {apps.length > 0 && (
        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <Rise i={5} className="glass rounded-2xl p-5">
            <h2 className="mb-4 text-xl font-semibold">Permission exposure</h2>
            <RiskBar {...risk} />
          </Rise>
          <Rise i={6} className="glass rounded-2xl p-5">
            <h2 className="mb-3 text-xl font-semibold">Needs attention</h2>
            <ul className="space-y-1">
              {ranked.map(({ a, s }) => (
                <li key={a.id}>
                  <Link href={`/apps/${a.id}`} className="flex items-center gap-3 rounded-xl p-2 hover:bg-white/80">
                    <AppLogo logo={a.logo} name={a.name} size={36} />
                    <span className="min-w-0 flex-1 truncate font-medium">{a.name}</span>
                    <span className={`rounded-full px-2.5 py-1 text-xs ${s.high ? "bg-bad/10 text-bad" : "bg-ok/10 text-ok"}`}>
                      {s.high ? `${s.high} high risk` : "No high risk"}
                    </span>
                    <ArrowRight size={16} className="text-ink/40" />
                  </Link>
                </li>
              ))}
            </ul>
          </Rise>
        </div>
      )}
    </>
  );
}
