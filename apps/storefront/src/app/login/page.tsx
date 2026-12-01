import type { Metadata } from "next";
import Link from "next/link";
import { getT } from "@/i18n/server";
import { LoginOptions } from "./login-options";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Sign in"), robots: { index: false, follow: false } };
}

export default async function LoginPage() {
  const t = await getT();
  return <main className="login-page"><div className="login-card">
    <Link className="wordmark login-brand" href="/">MAGNI<span>TECH</span><i>®</i></Link>
    <p className="overline">{t("YOUR MAGNITECH ACCOUNT")}</p>
    <h1>{t("Welcome")}<br/><em>{t("back.")}</em></h1>
    <p className="login-copy">{t("Sign in to your MAGNITECH account. Your account role is managed by the store.")}</p>
    <LoginOptions />
    <p className="auth-switch">{t("New here?")} <Link href="/register">{t("Create an account")}</Link></p>
    <Link className="login-return" href="/shop">{t("Continue browsing the shop")} <span>↗</span></Link>
  </div><aside className="login-aside"><span>MAGNITECH / MEMBER ACCESS</span><p>{t("Thoughtful technology.")}<br/><em>{t("Thoughtfully yours.")}</em></p></aside></main>;
}
