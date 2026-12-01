import { OrdersView } from "../account-views";
import { getT } from "@/i18n/server";
export async function generateMetadata(){const t=await getT();return {title:t("My orders")}}
export default async function OrdersPage(){const t=await getT();return <><p className="overline">{t("ORDER HISTORY")}</p><h2>{t("My Orders")}</h2><OrdersView/></>}
