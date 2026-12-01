import type { Metadata } from "next";
import Link from "next/link";
import { getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Supplier portal"), robots: { index: false, follow: false } };
}

export default async function SupplierPortalPage() {
  const t = await getT();
  return <main className="login-page supplier-portal-page">
    <section className="login-card supplier-portal-card">
      <Link className="wordmark login-brand" href="/" aria-label={t("MAGNITECH home")}>MAGNI<span>TECH</span><i>®</i></Link>
      <p className="overline">{t("MAGNITECH PARTNERS")}</p>
      <h1>{t("Supplier")}<br/><em>{t("portal.")}</em></h1>
      <p className="login-copy">{t("A dedicated space for supplier applications and account access. New applications are reviewed by the MAGNITECH team before access is granted.")}</p>
      <div className="supplier-portal-actions">
        <Link className="button dark-button" href="/supplier/login">{t("Supplier Sign In")} <span>↗</span></Link>
        <Link className="button light-button" href="/supplier/register">{t("Become a Supplier / Register")} <span>↗</span></Link>
      </div>
      <p className="login-admin-note">{t("Already submitted an application? Sign in to check access after approval.")}</p>
      <Link className="login-return" href="/">{t("Continue browsing the shop")} <span>↗</span></Link>
    </section>
    <aside className="login-aside supplier-portal-aside"><span>MAGNITECH / SUPPLIER ACCESS</span><p>{t("Thoughtful partners.")}<br/><em>{t("Better things.")}</em></p></aside>
  </main>;
}
