import { Shop } from "@/components/storefront";
import { getT } from "@/i18n/server";
export async function generateMetadata(){const t=await getT();return {title:t("Shop the collection")}}
export default function ShopPage(){return <Shop/>}
