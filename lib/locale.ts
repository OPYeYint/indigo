export const locales = ["en", "my"] as const;

export type Locale = (typeof locales)[number];

export function isLocale(value: string): value is Locale {
  return value === "en" || value === "my";
}

export function swapLocale(pathname: string, next: Locale) {
  if (/^\/(en|my)(\/|$)/.test(pathname)) {
    return pathname.replace(/^\/(en|my)/, `/${next}`);
  }
  return `/${next}`;
}

export function contactHref(locale: Locale) {
  return `/${locale}#contact`;
}
