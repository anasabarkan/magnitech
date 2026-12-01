import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import { StoreProvider } from "@/components/store-provider";
import { Footer, Header } from "@/components/storefront";
import { I18nProvider } from "@/i18n/client";
import { getLocale, getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const [locale, t] = await Promise.all([getLocale(), getT()]);
  const title = t("MAGNITECH — Technology, thoughtfully chosen");
  const description = t("A considered collection of everyday technology, accessories and smart devices.");
  return {
    title: { default: title, template: "%s | MAGNITECH" },
    description,
    openGraph: { type: "website", siteName: "MAGNITECH", title, description, locale: locale === "fr" ? "fr_FR" : "en_GB" },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  return (
    <html lang={locale} suppressHydrationWarning>
      <body>
        <Script id="magnitech-theme-init" strategy="beforeInteractive" dangerouslySetInnerHTML={{ __html: `try{document.documentElement.dataset.theme=localStorage.getItem('magnitech-theme')==='dark'?'dark':'light'}catch{document.documentElement.dataset.theme='light'}` }} />
        <I18nProvider locale={locale}>
          <StoreProvider><Header />{children}<Footer /></StoreProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
