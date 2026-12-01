import { findCurrentUser, readSessionToken } from "@/lib/auth";
import { getAdminSettings } from "@/lib/d1";
import { clearedSessionCookie, createAdminSession, isValidAdminSession, passwordMatches, sameOrigin, sessionCookie } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (await isValidAdminSession(request)) return Response.json({ authenticated: true, superAdmin: true }, { headers: { "Cache-Control": "no-store" } });
  const user = await findCurrentUser(readSessionToken(request));
  if (!user) return Response.json({ authenticated: false }, { status: 401, headers: { "Cache-Control": "no-store" } });
  if (user.role !== "admin") return Response.json({ authenticated: false }, { status: 403, headers: { "Cache-Control": "no-store" } });
  return Response.json({ authenticated: true, superAdmin: false, user }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) return Response.json({ error: "Invalid origin" }, { status: 403 });
  let body: unknown;
  try { body = await request.json(); } catch { return Response.json({ error: "Invalid request" }, { status: 400 }); }
  const password = body && typeof body === "object" && "password" in body && typeof body.password === "string" ? body.password : "";
  const settings = await getAdminSettings();
  if (!settings.password || !(await passwordMatches(password, settings.password))) {
    return Response.json({ error: "The administrator password is incorrect or is not configured." }, { status: 401, headers: { "Cache-Control": "no-store" } });
  }
  const token = await createAdminSession();
  if (!token) return Response.json({ error: "Admin session secret is not configured." }, { status: 503 });
  return Response.json({ authenticated: true, superAdmin: true }, { headers: { "Set-Cookie": sessionCookie(token, new URL(request.url).protocol === "https:"), "Cache-Control": "no-store" } });
}

export async function DELETE(request: Request) {
  if (!sameOrigin(request)) return Response.json({ error: "Invalid origin" }, { status: 403 });
  return Response.json({ authenticated: false }, { headers: { "Set-Cookie": clearedSessionCookie(new URL(request.url).protocol === "https:"), "Cache-Control": "no-store" } });
}
