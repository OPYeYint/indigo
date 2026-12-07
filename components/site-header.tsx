"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { Copy } from "@/content/types";
import type { Locale } from "@/lib/locale";
import { swapLocale } from "@/lib/locale";
import { cn } from "cn";

export function SiteHeader({ locale, copy }: { locale: Locale; copy: Copy }) {
  const pathname = usePathname();
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const open = menuPath === pathname;
  const [solid, setSolid] = useState(false);

  useEffect(() => {
    const hero = document.getElementById("hero");
    if (!hero) {
      const onScroll = () => setSolid(window.scrollY > 8);
      window.addEventListener("scroll", onScroll, { passive: true });
      return () => window.removeEventListener("scroll", onScroll);
    }

    const observer = new IntersectionObserver(([entry]) => {
      setSolid(!entry?.isIntersecting);
    });
    observer.observe(hero);
    return () => observer.disconnect();
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuPath(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const links = [
    { href: `/${locale}/work`, label: copy.nav.work },
    { href: `/${locale}/about`, label: copy.nav.about },
    { href: `/${locale}/contact`, label: copy.nav.contact },
  ];

  return (
    <header
      className={cn(
        "sticky top-0 z-40 transition-colors duration-300",
        solid && "border-b border-border bg-background/92 backdrop-blur-md",
      )}
    >
      <div className="flex items-center justify-between gap-4 px-5 py-4 md:px-8">
        <Link
          href={`/${locale}`}
          className="text-lg font-medium tracking-tight text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        >
          Indigo
        </Link>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={pathname === link.href ? "page" : undefined}
              className="text-sm text-foreground/80 transition-colors hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] aria-[current=page]:text-foreground"
            >
              {link.label}
            </Link>
          ))}
          <LanguageSwitch locale={locale} pathname={pathname} />
        </nav>

        <button
          type="button"
          className="press h-10 rounded-full px-3 text-sm hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] md:hidden"
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={() => setMenuPath(open ? null : pathname)}
        >
          {open ? copy.nav.close : copy.nav.menu}
        </button>
      </div>

      {open ? (
        <div id="site-menu" className="border-t border-border px-5 py-4 md:hidden">
          <nav className="flex flex-col gap-4" aria-label="Primary">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={pathname === link.href ? "page" : undefined}
                className="text-2xl tracking-tight"
              >
                {link.label}
              </Link>
            ))}
            <LanguageSwitch locale={locale} pathname={pathname} />
          </nav>
        </div>
      ) : null}
    </header>
  );
}

function LanguageSwitch({
  locale,
  pathname,
}: {
  locale: Locale;
  pathname: string;
}) {
  const items: { code: Locale; label: string }[] = [
    { code: "en", label: "EN" },
    { code: "my", label: "မြန်မာ" },
  ];

  return (
    <div className="flex items-center gap-3 text-sm">
      {items.map((item) => (
        <Link
          key={item.code}
          href={swapLocale(pathname, item.code)}
          hrefLang={item.code}
          lang={item.code}
          aria-current={locale === item.code ? "true" : undefined}
          className={cn(
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]",
            item.code === "my" && "font-mm",
            locale === item.code
              ? "text-foreground"
              : "text-foreground/45 hover:text-[var(--accent)]",
          )}
        >
          {item.label}
        </Link>
      ))}
    </div>
  );
}
