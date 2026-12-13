import { db, type AppRow } from "./db";
import { check, type Health } from "./health";

export const KINDS: Record<string, string> = {
  nextjs: "Next.js",
  php: "PHP / MySQL",
  supabase: "Supabase",
  other: "Other",
};

export async function loadApps() {
  let apps: AppRow[] = [];
  let error = "";
  try {
    const { data, error: e } = await db().from("apps").select("*").order("created_at");
    if (e) throw e;
    apps = (data ?? []) as AppRow[];
  } catch (e) {
    error = e instanceof Error ? e.message : "Could not load your apps.";
  }
  const health = await Promise.all(apps.map((a) => check(a)));
  return { apps, health, error };
}

export async function loadApp(id: string): Promise<{ app: AppRow; health: Health } | null> {
  try {
    const { data } = await db().from("apps").select("*").eq("id", id).maybeSingle();
    if (!data) return null;
    return { app: data as AppRow, health: await check(data as AppRow) };
  } catch {
    return null;
  }
}

export function ago(iso: string | null) {
  if (!iso) return "No report yet";
  const s = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (s < 60) return "Reported just now";
  if (s < 3600) return `Reported ${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `Reported ${Math.floor(s / 3600)} h ago`;
  return `Reported ${Math.floor(s / 86400)} d ago`;
}
