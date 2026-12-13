import { NextResponse } from "next/server";
import { createHash, timingSafeEqual } from "node:crypto";
import { db } from "@/lib/db";
import { CATALOG } from "@/lib/permissions";

export const dynamic = "force-dynamic";

// Lists the permission keys Master Controller understands.
export async function GET() {
  return NextResponse.json({ keys: CATALOG.map((c) => c.key) });
}

// A connected app reports its current permissions here.
// Headers: x-app-id, x-api-key. Body: { "permissions": [{ "key": "camera", "status": "granted" }] }
export async function POST(req: Request) {
  const appId = req.headers.get("x-app-id");
  const apiKey = req.headers.get("x-api-key");
  if (!appId || !apiKey) return NextResponse.json({ ok: false, error: "Missing credentials" }, { status: 401 });

  const client = db();
  const { data } = await client.from("apps").select("id, api_key_hash").eq("app_id", appId).maybeSingle();
  const given = createHash("sha256").update(apiKey).digest();
  const stored = Buffer.from(data?.api_key_hash ?? "", "hex");
  if (!data || stored.length !== given.length || !timingSafeEqual(stored, given)) {
    return NextResponse.json({ ok: false, error: "Invalid credentials" }, { status: 401 });
  }

  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Body must be JSON" }, { status: 400 });
  }
  const known = new Set(CATALOG.map((c) => c.key));
  const permissions = (Array.isArray(body?.permissions) ? body.permissions : [])
    .filter((p: any) => known.has(p?.key) && (p.status === "granted" || p.status === "denied"))
    .map((p: any) => ({ key: p.key, status: p.status }));

  await client.from("apps").update({ permissions, last_seen: new Date().toISOString() }).eq("id", data.id);
  return NextResponse.json({ ok: true, saved: permissions.length });
}
