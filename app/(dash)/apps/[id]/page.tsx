import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { ago, KINDS, loadApp } from "@/lib/data";
import { removeApp } from "@/app/actions";
import { Live, Rise } from "@/components/motion";
import AppLogo from "@/components/AppLogo";
import AppTabs from "@/components/AppTabs";
import ConnectSource from "@/components/ConnectSource";

export const dynamic = "force-dynamic";

export default async function AppDetail({ params }: { params: { id: string } }) {
  const found = await loadApp(params.id);
  if (!found) notFound();
  const { app, health } = found;

  return (
    <>
      <Rise>
        <Link href="/apps" className="inline-flex items-center gap-1 text-sm text-ink/70 hover:text-ink">
          <ArrowLeft size={16} /> Connected Apps
        </Link>
      </Rise>

      <Rise i={1} className="glass mt-4 flex flex-wrap items-center gap-4 rounded-2xl p-5">
        <AppLogo logo={app.logo} name={app.name} size={56} />
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-3xl font-semibold">{app.name}</h1>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink/70">
            <span className="flex items-center gap-2">
              <span className={`dot ${health.online ? "bg-ok" : "bg-bad"}`} />
              {health.online ? `Online, ${health.ms} ms` : "Offline"}
            </span>
            <span>{KINDS[app.kind] ?? app.kind}</span>
            <span>{ago(app.last_seen)}</span>
            {app.app_id && <code className="rounded-md bg-ink/5 px-1.5 py-0.5 text-xs">{app.app_id}</code>}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Live />
          {app.admin_url && (
            <a href={app.admin_url} target="_blank" rel="noreferrer" className="btn-primary">
              Open admin panel <ExternalLink size={14} />
            </a>
          )}
          <details className="relative">
            <summary className="btn-ghost cursor-pointer list-none">Remove</summary>
            <form action={removeApp} className="glass absolute right-0 z-30 mt-2 w-64 rounded-xl p-3 text-sm">
              <p>Remove {app.name} from Master Controller? The site itself is not touched.</p>
              <input type="hidden" name="id" value={app.id} />
              <button className="btn-danger mt-3">Remove app</button>
            </form>
          </details>
        </div>
      </Rise>

      <Rise i={2} className="mt-6">
        <ConnectSource dbId={app.id} appId={app.app_id ?? undefined} />
      </Rise>

      <Rise i={3} className="mt-6">
        <AppTabs name={app.name} logo={app.logo} perms={app.permissions ?? []} />
      </Rise>
    </>
  );
}
