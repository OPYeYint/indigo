import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

export const instant = false;
import { StartLink } from "@/components/start-link";
import { StudyStill } from "@/components/study-still";
import { getCopy, getStudy, studySlugs } from "@/lib/copy";
import { isLocale, locales } from "@/lib/locale";

export function generateStaticParams() {
  return locales.flatMap((locale) =>
    studySlugs().map((slug) => ({ locale, slug })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const study = getStudy(locale, slug);
  if (!study) return {};
  return { title: study.name, description: study.problem };
}

export default async function StudyPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const study = getStudy(locale, slug);
  if (!study) notFound();
  const copy = getCopy(locale);

  const parts = [
    { label: copy.caseStudy.situation, text: study.situation },
    { label: copy.caseStudy.decision, text: study.decision },
    { label: copy.caseStudy.change, text: study.change },
  ];

  return (
    <main>
      <section id="hero" data-tone="invert" className="page-hero">
        <p className="page-hero-meta">{copy.caseStudy.sample}</p>
        <p className="page-hero-kicker mt-7">{study.service}</p>
        <h1 className="slogan page-hero-title mt-4 max-w-4xl">{study.name}</h1>
        <p className="page-hero-lead mt-6 max-w-2xl text-xl">{study.problem}</p>
      </section>

      <section className="px-5 py-16 md:px-[7.8vw] md:py-24">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="aspect-[4/5] w-full">
              <StudyStill cover={study.cover} title={study.name} />
            </div>
          </div>
          <div className="space-y-10 md:col-span-6 md:col-start-7">
            {parts.map((part) => (
              <section key={part.label}>
                <h2 className="text-sm text-muted-foreground">{part.label}</h2>
                <p className="mt-3 text-lg leading-relaxed">{part.text}</p>
              </section>
            ))}
            <StartLink>{copy.cta.start}</StartLink>
          </div>
        </div>

        <p className="mt-16">
          <Link
            href={`/${locale}/work`}
            className="text-sm underline underline-offset-4 hover:text-foreground"
          >
            {copy.caseStudy.back}
          </Link>
        </p>
      </section>
    </main>
  );
}
