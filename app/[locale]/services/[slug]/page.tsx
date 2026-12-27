import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

export const instant = false;
import { StartLink } from "@/components/start-link";
import { getCopy, getHighlight, highlightSlugs } from "@/lib/copy";
import { highlightImages } from "@/lib/highlights";
import { isLocale, locales } from "@/lib/locale";

export function generateStaticParams() {
  return locales.flatMap((locale) =>
    highlightSlugs().map((slug) => ({ locale, slug })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const item = getHighlight(locale, slug);
  if (!item) return {};
  return { title: item.title, description: item.post };
}

export default async function HighlightPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const item = getHighlight(locale, slug);
  if (!item) notFound();
  const copy = getCopy(locale);
  const images = highlightImages[item.slug] ?? [];

  return (
    <main>
      <section
        id="hero"
        data-header-tone="invert"
        className="service-detail-hero"
        data-tone={item.tone}
      >
        <p>
          <Link href={`/${locale}#highlights`} className="service-detail-back">
            {copy.highlights.back}
          </Link>
        </p>
        <p className="service-detail-kicker">{item.title}</p>
        <h1 className="service-detail-title">{item.post}</h1>
      </section>

      <section className="px-5 py-16 md:px-[7.8vw] md:py-24">
        <div className="max-w-2xl space-y-6 text-lg leading-relaxed">
          {item.detail.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>

        {images.length > 0 ? (
          <div className="mt-16">
            <h2 className="text-sm text-muted-foreground">{copy.highlights.work}</h2>
            <ul className="service-detail-grid">
              {images.map((src, index) => (
                <li key={src} className="service-detail-frame">
                  <Image
                    src={src}
                    alt={`${item.title} ${index + 1}`}
                    fill
                    sizes="(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 92vw"
                    className="object-contain"
                  />
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="mt-12">
          <StartLink>{copy.cta.start}</StartLink>
        </div>
      </section>
    </main>
  );
}
