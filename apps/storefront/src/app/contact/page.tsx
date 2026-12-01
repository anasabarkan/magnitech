import Link from "next/link";
import { getT } from "@/i18n/server";
export async function generateMetadata(){const t=await getT();return {title:t("Contact")}}
export default async function ContactPage(){const t=await getT();return <main className="page-wrap simple-page"><p className="overline">{t("WE’RE HERE TO HELP")}</p><h1>{t("Let’s talk.")}</h1><p>{t("For order questions, product details or anything else, send us a note and we’ll get back to you soon.")}</p><a className="button dark-button" href="mailto:hello@magnitech.fr">contact@magnitech.fr ↗</a><p>{t("Supplier proposal?")} <Link href="/supplier">{t("Introduce your product here.")}</Link></p></main>}
