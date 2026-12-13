import { createClient } from "@supabase/supabase-js";
import type { Perm } from "./permissions";

export type AppRow = {
  id: string;
  name: string;
  kind: string;
  site_url: string;
  admin_url: string | null;
  connector_url: string | null;
  connector_secret: string | null;
  app_id: string | null;
  logo: string | null;
  permissions: Perm[] | null;
  last_seen: string | null;
  created_at: string;
};

export function db() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.");
  return createClient(url, key, { auth: { persistSession: false } });
}
