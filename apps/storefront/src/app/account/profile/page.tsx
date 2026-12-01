import { ProfileView } from "../account-views";
import { getT } from "@/i18n/server";
export async function generateMetadata(){const t=await getT();return {title:t("My profile")}}
export default async function ProfilePage(){const t=await getT();return <><p className="overline">{t("PERSONAL DETAILS")}</p><h2>{t("My Profile")}</h2><ProfileView/></>}
