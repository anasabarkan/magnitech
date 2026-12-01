"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useStore } from "@/components/store-provider";
import { readJsonResponse } from "@/lib/api-response";
import { useT } from "@/i18n/client";

export function RegisterForm() {
  const router = useRouter();
  const t = useT();
  const { setAuthenticatedUser } = useStore();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password"));
    if (password !== String(form.get("confirmPassword"))) {
      setError("The passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: form.get("firstName"), lastName: form.get("lastName"), email: form.get("email"), password,
          acceptedTerms: form.get("acceptedTerms") === "on",
        }),
      });
      const body = await readJsonResponse<{ error?: string; user?: { id: string; email: string; role: "customer"; firstName?: string | null; lastName?: string | null } }>(response);
      if (!response.ok) throw new Error(body.error ?? "Could not create your account.");
      if (body.user) setAuthenticatedUser(body.user);
      router.replace("/");
      router.refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not create your account.");
    } finally {
      setBusy(false);
    }
  }

  return <form className="auth-form" onSubmit={submit}>
    <div className="auth-form-row"><label>{t("First name")}<input name="firstName" autoComplete="given-name" maxLength={100} required /></label><label>{t("Last name")}<input name="lastName" autoComplete="family-name" maxLength={100} required /></label></div>
    <label>{t("Email")}<input name="email" type="email" autoComplete="email" maxLength={254} required /></label>
    <label>{t("Password")}<input name="password" type="password" autoComplete="new-password" maxLength={128} required /></label>
    <label>{t("Confirm password")}<input name="confirmPassword" type="password" autoComplete="new-password" maxLength={128} required /></label>
    <label className="auth-consent"><input name="acceptedTerms" type="checkbox" required /> {t("I agree to the")} <a href="/legal">{t("Terms and Conditions")}</a>.</label>
    {error && <p className="auth-error" role="alert">{t(error)}</p>}
    <button className="button dark-button" type="submit" disabled={busy}>{busy ? t("Creating account…") : t("Sign Up")}<span>↗</span></button>
    <p className="login-admin-note">{t("New accounts start with the customer role. Admin access is assigned separately.")}</p>

  </form>;
}
