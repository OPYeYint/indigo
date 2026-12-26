import Link from "next/link";
import { ContactTrigger } from "@/components/contact-sheet";
import type { Copy } from "@/content/types";
import type { Locale } from "@/lib/locale";

export function SiteFooter({ locale, copy }: { locale: Locale; copy: Copy }) {
  return (
    <footer id="contact" className="contact-close border-t border-border px-5 py-10 md:px-8">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-primary">Indigo</p>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">{copy.hero.slogan}</p>
        </div>
        <nav className="flex gap-5 text-sm" aria-label="Footer">
          <Link href={`/${locale}/work`} className="hover:text-foreground">
            {copy.nav.work}
          </Link>
          <Link href={`/${locale}/about`} className="hover:text-foreground">
            {copy.nav.about}
          </Link>
          <ContactTrigger className="hover:text-foreground">
            {copy.nav.contact}
          </ContactTrigger>
        </nav>
      </div>
      <ul className="mt-8 flex flex-wrap items-center gap-y-2 text-sm">
        {copy.hero.marks.map((item, index) => (
          <li key={item} className="inline-flex items-center">
            {index > 0 ? (
              <span className="px-2.5 text-muted-foreground" aria-hidden="true">
                •
              </span>
            ) : null}
            {item}
          </li>
        ))}
      </ul>
      <p className="mt-4 max-w-xl text-sm text-muted-foreground">{copy.footer.sample}</p>
    </footer>
  );
}
