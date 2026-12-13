import Link from "next/link";
import type { AppRow } from "@/lib/db";
import type { Health } from "@/lib/health";
import { KINDS } from "@/lib/data";
import { byKey, summarize } from "@/lib/permissions";
import AppLogo from "./AppLogo";
import PermIcon from "./PermIcon";

export default function AppCard({ app, health }: { app: AppRow; health: Health }) {
  const perms = (app.permissions ?? []).filter((p) => byKey[p.key]);
  const s = summarize(perms);
  const icons = perms.filter((p) => p.status === "granted").slice(0, 6);
  return (
    <div className="glass press relative flex h-full flex-col gap-4 rounded-2xl p-5">
      <Link href={`/apps/${app.id}`} className="absolute inset-0 rounded-2xl" aria-label={`Open ${app.name}`} />
      <div className="flex items-center gap-3">
        <AppLogo logo={app.logo} name={app.name} />
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-lg leading-tight">{app.name}</p>
          <p className="truncate text-xs text-ink/60">{app.site_url}</p>
        </div>
        <span className={`dot ${health.online ? "bg-ok" : "bg-bad"}`} />
      </div>
      <p className="text-xs text-ink/60">
        {KINDS[app.kind] ?? app.kind}
        {" "}
        <span className={health.online ? "text-ok" : "text-bad"}>{health.online ? `Online, ${health.ms} ms` : "Offline"}</span>
      </p>
      <div className="flex min-h-9 -space-x-1.5">
        {icons.length === 0 && <span className="text-xs text-ink/50">No permissions reported yet</span>}
        {icons.map((p) => (
          <span key={p.key} className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-brand/10 text-brand">
            <PermIcon name={byKey[p.key].icon} size={16} />
          </span>
        ))}
      </div>
      <div className="mt-auto flex items-center justify-between gap-2 text-sm">
        <span>
          <b>{s.granted}</b> allowed
          {s.high > 0 && <span className="ml-2 rounded-full bg-bad/10 px-2.5 py-1 text-xs text-bad">{s.high} high risk</span>}
        </span>
        {app.admin_url && (
          <a href={app.admin_url} target="_blank" rel="noreferrer" className="btn-ghost relative !px-3 !py-1.5 text-xs">
            Open admin
          </a>
        )}
      </div>
    </div>
  );
}
