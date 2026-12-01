import type { Metadata } from "next";
import Link from "next/link";
import { getT } from "@/i18n/server";
import SupplierRegisterForm from "./supplier-register-form";

export async function generateMetadata():Promise<Metadata>{const t=await getT();return {title:t("Supplier application"),robots:{index:false,follow:false}}}

export default async function SupplierRegisterPage(){const t=await getT();return <main className="login-page"><div className="login-card supplier-register-card"><Link className="wordmark login-brand" href="/">MAGNI<span>TECH</span><i>®</i></Link><p className="overline">{t("MAGNITECH PARTNERS")}</p><h1>{t("Apply as a")}<br/><em>{t("supplier.")}</em></h1><p className="login-copy">{t("Share your contact and business details. Supplier access begins only after our team approves your application.")}</p><SupplierRegisterForm/><p className="auth-switch">{t("Already applied?")} <Link href="/supplier/login">{t("Supplier sign in")}</Link></p><Link className="login-return" href="/supplier">{t("Supplier information")} <span>↗</span></Link></div><aside className="login-aside"><span>SUPPLIER ACCESS / APPLICATION</span><p>{t("Good products")}<br/><em>{t("start with trust.")}</em></p></aside></main>}
