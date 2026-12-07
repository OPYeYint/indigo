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
    <main className="px-5 py-16 md:px-8 md:py-24">
      <p className="text-sm text-foreground/60">{copy.caseStudy.sample}</p>
      <p className="mt-8 text-sm text-foreground/70">{study.service}</p>
      <h1 className="slogan mt-4 max-w-4xl">{study.name}</h1>
      <p className="mt-6 max-w-2xl text-xl text-foreground/80">{study.problem}</p>

      <div className="mt-12 grid gap-12 md:grid-cols-12">
        <div className="md:col-span-5">
          <div className="aspect-[4/5] w-full">
            <StudyStill cover={study.cover} title={study.name} />
          </div>
        </div>
        <div className="space-y-10 md:col-span-6 md:col-start-7">
          {parts.map((part) => (
            <section key={part.label}>
              <h2 className="text-sm text-foreground/55">{part.label}</h2>
              <p className="mt-3 text-lg leading-relaxed">{part.text}</p>
            </section>
          ))}
          <StartLink href={`/${locale}/contact`}>{copy.cta.start}</StartLink>
        </div>
      </div>

      <p className="mt-16">
        <Link
          href={`/${locale}/work`}
          className="text-sm underline underline-offset-4 hover:text-[var(--accent)]"
        >
          {copy.caseStudy.back}
        </Link>
      </p>
    </main>
  );
}
