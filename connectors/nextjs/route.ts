// Put this file in the OTHER app at: app/api/masterstack/route.ts
// Then add MASTERSTACK_SECRET to that app's environment variables.
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  if (req.headers.get("x-masterstack-secret") !== process.env.MASTERSTACK_SECRET) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  // Replace these with real numbers from your database.
  return NextResponse.json({ ok: true, stats: { users: 0, applications: 0 } });
}
