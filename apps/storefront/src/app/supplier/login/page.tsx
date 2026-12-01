import type { Metadata } from "next";
import Link from "next/link";
import { LoginOptions } from "@/app/login/login-options";
import { getT } from "@/i18n/server";

export async function generateMetadata():Promise<Metadata>{const t=await getT();return {title:t("Supplier sign in"),robots:{index:false,follow:false}}}

export default async function SupplierLoginPage({searchParams}:{searchParams:Promise<{status?:string}>}){const t=await getT();const {status}=await searchParams;const statusMessage=status==="pending"?t("Your application is still awaiting administrator approval."):status==="rejected"?t("Your application was rejected. Contact the store if you need help."):"";return <main className="login-page"><div className="login-card"><Link className="wordmark login-brand" href="/">MAGNI<span>TECH</span><i>®</i></Link><p className="overline">{t("MAGNITECH WHOLESALER PORTAL")}</p><h1>{t("Wholesaler")}<br/><em>{t("sign in.")}</em></h1><p className="login-copy">{t("Sign in with the account used for your wholesaler application. Pending applications cannot access the dashboard.")}</p>{statusMessage&&<p className="supplier-status-message" role="status">{statusMessage}</p>}<LoginOptions/><p className="auth-switch">{t("Not registered yet?")} <Link href="/supplier/register">{t("Apply for wholesaler access")}</Link></p><Link className="login-return" href="/supplier">{t("Wholesaler information")} <span>↗</span></Link></div><aside className="login-aside"><span>WHOLESALER ACCESS / SIGN IN</span><p>{t("Built together.")}<br/><em>{t("With care.")}</em></p></aside></main>}
