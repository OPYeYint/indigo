import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const instant = false;
import { StudyList } from "@/components/study-list";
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
  return { title: copy.work.heading, description: copy.work.intro };
}

export default async function WorkPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const copy = getCopy(locale);

  return (
    <main className="px-5 py-16 md:px-8 md:py-24">
      <h1 className="slogan max-w-4xl">{copy.work.heading}</h1>
      <p className="mt-6 max-w-xl text-lg text-foreground/75">{copy.work.intro}</p>
      <div className="mt-14">
        <StudyList locale={locale} studies={copy.studies} />
      </div>
    </main>
  );
}
