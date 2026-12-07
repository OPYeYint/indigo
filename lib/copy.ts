import { en } from "@/content/en";
import { my } from "@/content/my";
import type { Copy, Study } from "@/content/types";
import type { Locale } from "@/lib/locale";

const copies: Record<Locale, Copy> = { en, my };

export function getCopy(locale: Locale) {
  return copies[locale];
}

export function getStudy(locale: Locale, slug: string): Study | undefined {
  return getCopy(locale).studies.find((study) => study.slug === slug);
}

export function studySlugs() {
  return en.studies.map((study) => study.slug);
}
