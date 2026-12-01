import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { findCurrentUser, SESSION_COOKIE } from "@/lib/auth";
import { getT } from "@/i18n/server";

export const dynamic = "force-dynamic";

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const token = (await cookies()).get(SESSION_COOKIE)?.value ?? null;
  const user = await findCurrentUser(token);
  if (!user) redirect("/login");
  const name = user.firstName?.trim() || user.email.split("@")[0];
  const t = await getT();
  return <main className="account-page page-wrap"><header className="account-heading"><p className="overline">{t("YOUR MAGNITECH ACCOUNT")}</p><h1>{t("Welcome,")} <em>{name}.</em></h1><p>{t("Manage your profile and keep track of the details that matter.")}</p></header><div className="account-layout"><nav className="account-side-nav" aria-label={t("Account pages")}><Link href="/account/profile">{t("My Profile")}</Link><Link href="/account/orders">{t("My Orders")}</Link><Link href="/account/addresses">{t("My Addresses")}</Link><Link href="/account/wishlist">{t("My Wishlist")}</Link><Link href="/account/settings">{t("Account Settings")}</Link></nav><section className="account-content">{children}</section></div></main>;
}
