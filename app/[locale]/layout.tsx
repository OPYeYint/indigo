import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContactSheetProvider } from "@/components/contact-sheet";
import { DocumentLang } from "@/components/document-lang";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getCopy } from "@/lib/copy";
import { isLocale, locales } from "@/lib/locale";

export const instant = false;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const copy = getCopy(locale);
  return {
    title: {
      default: copy.meta.title,
      template: "%s · Indigo",
    },
    description: copy.meta.description,
    alternates: {
      languages: {
        en: "/en",
        my: "/my",
      },
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const copy = getCopy(locale);

  return (
    <div
      lang={locale}
      data-locale={locale}
      className={locale === "my" ? "font-mm flex min-h-full flex-1 flex-col leading-[1.8]" : "flex min-h-full flex-1 flex-col"}
    >
      <DocumentLang locale={locale} />
      <ContactSheetProvider copy={copy.contact} closeLabel={copy.nav.close}>
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:bg-background focus:px-3 focus:py-2"
        >
          {copy.nav.skip}
        </a>
        <SiteHeader locale={locale} copy={copy} />
        <div id="content" className="flex-1">
          {children}
        </div>
        <SiteFooter locale={locale} copy={copy} />
      </ContactSheetProvider>
    </div>
  );
}
