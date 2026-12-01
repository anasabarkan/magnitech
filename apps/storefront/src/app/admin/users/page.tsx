import Link from "next/link";
import CreateAdminForm from "./create-admin-form";
import { getT } from "@/i18n/server";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const t = await getT();
  return <main className="page-wrap admin-page admin-user-page">
    <div className="shop-top"><div><p className="overline">{t("MAGNITECH · ACCESS CONTROL")}</p><h1>{t("Create an")}<br/><em>{t("Admin.")}</em></h1></div><Link className="text-button" href="/admin">← {t("Back to admin")}</Link></div>
    <p className="login-copy">{t("Create a named Admin account stored in D1. Only the deployment super admin can create additional Admin accounts.")}</p>
    <CreateAdminForm />
  </main>;
}
