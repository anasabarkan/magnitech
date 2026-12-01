import { AddressesView } from "../account-views";
import { getT } from "@/i18n/server";
export async function generateMetadata(){const t=await getT();return {title:t("My addresses")}}
export default async function AddressesPage(){const t=await getT();return <><p className="overline">{t("DELIVERY DETAILS")}</p><h2>{t("My Addresses")}</h2><AddressesView/></>}
