import { WishlistView } from "../account-views";
import { getT } from "@/i18n/server";
export async function generateMetadata(){const t=await getT();return {title:t("My wishlist")}}
export default async function WishlistPage(){const t=await getT();return <><p className="overline">{t("SAVED PIECES")}</p><h2>{t("My Wishlist")}</h2><WishlistView/></>}
