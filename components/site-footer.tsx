import Link from "next/link";
import type { Copy } from "@/content/types";
import type { Locale } from "@/lib/locale";

export function SiteFooter({ locale, copy }: { locale: Locale; copy: Copy }) {
  return (
    <footer className="border-t border-border px-5 py-10 md:px-8">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-primary">Indigo</p>
          <p className="mt-2 max-w-md text-sm text-foreground/70">{copy.hero.slogan}</p>
        </div>
        <nav className="flex gap-5 text-sm" aria-label="Footer">
          <Link href={`/${locale}/work`} className="hover:text-[var(--accent)]">
            {copy.nav.work}
          </Link>
          <Link href={`/${locale}/about`} className="hover:text-[var(--accent)]">
            {copy.nav.about}
          </Link>
          <Link href={`/${locale}/contact`} className="hover:text-[var(--accent)]">
            {copy.nav.contact}
          </Link>
        </nav>
      </div>
      <p className="mt-8 max-w-xl text-sm text-foreground/60">{copy.footer.sample}</p>
    </footer>
  );
}
