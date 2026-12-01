import { SettingsView } from "../account-views";
import { getT } from "@/i18n/server";
export async function generateMetadata(){const t=await getT();return {title:t("Account settings")}}
export default async function SettingsPage(){const t=await getT();return <><p className="overline">{t("SECURITY & PREFERENCES")}</p><h2>{t("Account Settings")}</h2><SettingsView/></>}
