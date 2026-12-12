import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const instant = false;
import { WorkGallery } from "@/components/work-gallery";
import { workPieces } from "@/lib/work-pieces";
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
  return { title: copy.work.heading, description: copy.meta.description };
}

export default async function WorkPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const copy = getCopy(locale);

  return <WorkGallery locale={locale} pieces={workPieces()} copy={copy.work} />;
}
