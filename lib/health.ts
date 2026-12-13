import type { AppRow } from "./db";

export type Health = {
  online: boolean;
  ms: number | null;
  stats: Record<string, string | number> | null;
};

async function get(url: string, headers: Record<string, string> = {}) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 6000);
  try {
    return await fetch(url, { headers, cache: "no-store", signal: ctl.signal });
  } finally {
    clearTimeout(timer);
  }
}

export async function check(app: AppRow): Promise<Health> {
  const started = Date.now();
  const site = get(app.site_url)
    .then((r) => ({ online: r.ok, ms: Date.now() - started }))
    .catch(() => ({ online: false, ms: null as number | null }));

  const stats = app.connector_url
    ? get(app.connector_url, { "x-masterstack-secret": app.connector_secret ?? "" })
        .then(async (r) => (r.ok ? ((await r.json()).stats ?? null) : null))
        .catch(() => null)
    : Promise.resolve(null);

  const [s, st] = await Promise.all([site, stats]);
  return { ...s, stats: st };
}
