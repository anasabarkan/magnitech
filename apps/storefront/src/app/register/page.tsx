import type { Metadata } from "next";
import Link from "next/link";
import { getT } from "@/i18n/server";
import { RegisterForm } from "./register-form";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Create account"), robots: { index: false, follow: false } };
}

export default async function RegisterPage() {
  const t = await getT();
  return <main className="login-page"><div className="login-card">
    <Link className="wordmark login-brand" href="/">MAGNI<span>TECH</span><i>®</i></Link>
    <p className="overline">{t("YOUR MAGNITECH ACCOUNT")}</p>
    <h1>{t("Create")}<br/><em>{t("account.")}</em></h1>
    <p className="login-copy">{t("Create an account to keep your details together and make future orders easier.")}</p>
    <RegisterForm />
    <p className="auth-switch">{t("Already registered?")} <Link href="/login">{t("Sign in")}</Link></p>
    <Link className="login-return" href="/shop">{t("Continue browsing the shop")} <span>↗</span></Link>
  </div><aside className="login-aside"><span>MAGNITECH / MEMBER ACCESS</span><p>{t("Thoughtful technology.")}<br/><em>{t("Thoughtfully yours.")}</em></p></aside></main>;
}
