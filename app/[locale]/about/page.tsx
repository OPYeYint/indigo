import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const instant = false;
import { StartLink } from "@/components/start-link";
import { getCopy } from "@/lib/copy";
import { isLocale } from "@/lib/locale";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const copy = getCopy(locale);
  return { title: copy.about.title, description: copy.about.lead };
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const copy = getCopy(locale);

  return (
    <main className="px-5 py-16 md:px-8 md:py-24">
      <p className="text-sm text-foreground/60">{copy.about.open}</p>
      <h1 className="slogan mt-6 max-w-4xl">{copy.about.title}</h1>
      <p className="mt-8 max-w-2xl text-2xl leading-snug tracking-tight">
        {copy.about.lead}
      </p>
      <div className="mt-10 max-w-2xl space-y-6 text-lg leading-relaxed text-foreground/80">
        {copy.about.body.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
      <div className="mt-12">
        <StartLink href={`/${locale}/contact`}>{copy.cta.start}</StartLink>
      </div>
    </main>
  );
}
