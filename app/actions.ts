"use server";

import { randomBytes, createHash } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { sign, verify } from "@/lib/auth";
import { db } from "@/lib/db";
import { byKey } from "@/lib/permissions";

type State = { error?: string } | undefined;
type RegState = { error?: string; done?: { id: string; appId: string; apiKey: string } } | undefined;
const val = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

async function guard() {
  if (!(await verify(cookies().get("ms_session")?.value))) redirect("/login");
}

export async function login(_prev: State, fd: FormData): Promise<State> {
  const email = process.env.ADMIN_EMAIL;
  const pass = process.env.ADMIN_PASSWORD;
  if (!email || !pass || !process.env.SESSION_SECRET) {
    return { error: "Server is not configured. Set ADMIN_EMAIL, ADMIN_PASSWORD and SESSION_SECRET." };
  }
  if (val(fd, "email") !== email || String(fd.get("password") ?? "") !== pass) {
    return { error: "Email or password is wrong." };
  }
  cookies().set("ms_session", await sign(Date.now() + 7 * 24 * 3600 * 1000), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 7 * 24 * 3600,
  });
  redirect("/");
}

export async function logout() {
  cookies().delete("ms_session");
  redirect("/login");
}

export async function registerApp(_prev: RegState, fd: FormData): Promise<RegState> {
  await guard();
  const name = val(fd, "name");
  const site = val(fd, "site_url");
  const admin = val(fd, "admin_url");
  const connector = val(fd, "connector_url");
  const logo = val(fd, "logo");
  if (!name) return { error: "Give the app a name." };
  if (!site) return { error: "Add the site URL." };
  for (const u of [site, admin, connector]) {
    if (u && !/^https?:\/\//i.test(u)) return { error: "URLs must start with http:// or https://" };
  }
  if (logo && (!logo.startsWith("data:image/") || logo.length > 450000)) return { error: "Logo is invalid or too large." };

  let keys: string[] = [];
  try {
    const parsed = JSON.parse(val(fd, "permissions") || "[]");
    if (Array.isArray(parsed)) keys = parsed.filter((k) => typeof k === "string" && byKey[k]);
  } catch {}

  const appId = "msa_" + randomBytes(6).toString("hex");
  const apiKey = "msk_" + randomBytes(24).toString("hex");
  const { data, error } = await db()
    .from("apps")
    .insert({
      name,
      kind: val(fd, "kind") || "other",
      site_url: site,
      admin_url: admin || null,
      connector_url: connector || null,
      connector_secret: val(fd, "connector_secret") || null,
      logo: logo || null,
      app_id: appId,
      api_key_hash: createHash("sha256").update(apiKey).digest("hex"),
      permissions: keys.map((key) => ({ key, status: "granted" })),
    })
    .select("id")
    .single();
  if (error || !data) return { error: error?.message ?? "Could not save the app." };
  revalidatePath("/");
  revalidatePath("/apps");
  revalidatePath("/onestack");
  return { done: { id: data.id, appId, apiKey } };
}

export async function removeApp(fd: FormData) {
  await guard();
  const id = val(fd, "id");
  if (id) await db().from("apps").delete().eq("id", id);
  revalidatePath("/");
  revalidatePath("/apps");
  revalidatePath("/onestack");
  redirect(val(fd, "back") === "/onestack" ? "/onestack" : "/apps");
}

// Creates a fresh API key for an existing app (the old key stops working). Used by "Auto-connect".
export async function rotateKey(id: string): Promise<{ error: string } | { appId: string; apiKey: string }> {
  await guard();
  if (!id) return { error: "Missing app." };
  const client = db();
  const { data } = await client.from("apps").select("id, app_id").eq("id", id).maybeSingle();
  if (!data) return { error: "App not found." };
  const appId: string = data.app_id || "msa_" + randomBytes(6).toString("hex");
  const apiKey = "msk_" + randomBytes(24).toString("hex");
  const { error } = await client
    .from("apps")
    .update({ app_id: appId, api_key_hash: createHash("sha256").update(apiKey).digest("hex") })
    .eq("id", id);
  if (error) return { error: error.message };
  revalidatePath(`/apps/${id}`);
  return { appId, apiKey };
}
