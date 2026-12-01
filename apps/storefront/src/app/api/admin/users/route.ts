import { hashPasswordParts, isCloudflareRateLimited, isSameOrigin } from "@/lib/auth";
import { getDatabase } from "@/lib/d1";
import { isValidAdminSession } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!(await isValidAdminSession(request))) {
    return Response.json({ error: "Only the deployment super admin can create Admin accounts." }, { status: 403, headers: { "Cache-Control": "no-store" } });
  }
  return Response.json({ authorized: true }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  if (!(await isValidAdminSession(request))) {
    return Response.json({ error: "Only the deployment super admin can create Admin accounts." }, { status: 403, headers: { "Cache-Control": "no-store" } });
  }
  if (!isSameOrigin(request)) return Response.json({ error: "Invalid origin." }, { status: 403 });

  let body: unknown;
  try { body = await request.json(); } catch { return Response.json({ error: "Invalid request." }, { status: 400 }); }
  if (!body || typeof body !== "object" || Array.isArray(body)) return Response.json({ error: "Invalid request." }, { status: 400 });
  const input = body as Record<string, unknown>;
  const firstName = typeof input.firstName === "string" ? input.firstName.trim() : "";
  const lastName = typeof input.lastName === "string" ? input.lastName.trim() : "";
  const email = typeof input.email === "string" ? input.email.trim().toLowerCase() : "";
  const password = typeof input.password === "string" ? input.password : "";
  if (!firstName || !lastName || firstName.length > 100 || lastName.length > 100) {
    return Response.json({ error: "Enter the Admin's first and last name (100 characters maximum)." }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    return Response.json({ error: "Enter a valid email address." }, { status: 400 });
  }
  if (!password || password.length > 128) {
    return Response.json({ error: "Enter a password (128 characters maximum)." }, { status: 400 });
  }
  if (await isCloudflareRateLimited(request, "REGISTER_RATE_LIMITER", email)) {
    return Response.json({ error: "Too many account creation attempts. Please try again later." }, { status: 429, headers: { "Retry-After": "60", "Cache-Control": "no-store" } });
  }

  const db = await getDatabase();
  if (!db) return Response.json({ error: "D1 database is unavailable." }, { status: 503 });
  const id = crypto.randomUUID();
  const parts = await hashPasswordParts(password);
  try {
    try {
      await db.prepare(`INSERT INTO users (id,email,first_name,last_name,password_salt,password_hash,role,is_active)
        VALUES (?,?,?,?,?,?,'admin',1)`).bind(id,email,firstName,lastName,parts.salt,parts.hash).run();
    } catch (error) {
      const message = error instanceof Error ? error.message : "";
      if (!/no column named|has no column named/i.test(message)) throw error;
      await db.prepare(`INSERT INTO users (id,email,password_hash,role,status)
        VALUES (?,?,?,'admin','active')`).bind(id,email,`${parts.salt}.${parts.hash}`).run();
    }
    return Response.json({ created: true, user: { id, email, firstName, lastName, role: "admin" } }, { status: 201, headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not create Admin account.";
    if (/unique|constraint/i.test(message)) return Response.json({ error: "An account with this email already exists." }, { status: 409 });
    return Response.json({ error: "Could not create Admin account. Check that the existing users table supports Admin accounts." }, { status: 500 });
  }
}
