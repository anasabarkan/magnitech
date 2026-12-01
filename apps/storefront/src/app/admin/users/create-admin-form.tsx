"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type AccessState = "loading" | "allowed" | "denied";

export default function CreateAdminForm() {
  const [access, setAccess] = useState<AccessState>("loading");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [created, setCreated] = useState("");

  useEffect(() => {
    fetch("/api/admin/users", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Sign in with the deployment super admin to create Admin accounts.");
        setAccess("allowed");
      })
      .catch((reason) => {
        setError(reason instanceof Error ? reason.message : "Admin account creation is unavailable.");
        setAccess("denied");
      });
  }, []);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setError(""); setCreated("");
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password") ?? "");
    if (password !== String(form.get("confirmPassword") ?? "")) {
      setError("The passwords do not match."); setBusy(false); return;
    }
    try {
      const response = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ firstName: form.get("firstName"), lastName: form.get("lastName"), email: form.get("email"), password }),
      });
      const result = await response.json() as { error?: string; user?: { email: string } };
      if (!response.ok) throw new Error(result.error ?? "Could not create Admin account.");
      setCreated(result.user?.email ?? String(form.get("email")));
      event.currentTarget.reset();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not create Admin account.");
    } finally { setBusy(false); }
  }

  async function switchToNewAdmin() {
    await Promise.allSettled([
      fetch("/api/admin/session", { method: "DELETE" }),
      fetch("/api/auth/logout", { method: "POST" }),
    ]);
    window.location.assign("/login?redirect=%2Fadmin");
  }

  if (access === "loading") return <p role="status">Checking deployment admin access…</p>;
  if (access === "denied") return <section className="admin-user-card"><p className="notice error" role="alert">{error}</p><Link className="button dark-button" href="/admin">Return to Admin sign in <span>↗</span></Link></section>;
  if (created) return <section className="admin-user-card" role="status"><h2>Admin account created.</h2><p><b>{created}</b> can now sign in with the new password.</p><button className="button dark-button" onClick={()=>void switchToNewAdmin()}>Sign out and switch to this Admin <span>↗</span></button></section>;

  return <form className="checkout-form admin-user-card" onSubmit={submit}>
    <div className="auth-form-row"><label>First name<input name="firstName" autoComplete="given-name" maxLength={100} required/></label><label>Last name<input name="lastName" autoComplete="family-name" maxLength={100} required/></label></div>
    <label className="wide">Email<input name="email" type="email" autoComplete="email" maxLength={254} required/></label>
    <div className="auth-form-row"><label>Password<input name="password" type="password" autoComplete="new-password" maxLength={128} required/></label><label>Confirm password<input name="confirmPassword" type="password" autoComplete="new-password" maxLength={128} required/></label></div>
    {error&&<p className="notice error wide" role="alert">{error}</p>}
    <button className="button dark-button wide" disabled={busy}>{busy?"Creating…":"Create Admin account"}<span>↗</span></button>
    <p className="login-admin-note wide">Admin accounts are created only from the deployment super admin session. The password is hashed before it is stored in D1.</p>
  </form>;
}
