"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useState } from "react";
import type { Copy } from "@/content/types";
import type { Locale } from "@/lib/locale";
import { swapLocale } from "@/lib/locale";
import { cn } from "cn";

export function SiteHeader({ locale, copy }: { locale: Locale; copy: Copy }) {
  const pathname = usePathname();
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const open = menuPath === pathname;
  const [solid, setSolid] = useState(false);
  const [onDark, setOnDark] = useState(false);

  useLayoutEffect(() => {
    const hero = document.getElementById("hero");
    setOnDark(hero?.dataset.tone === "invert");
    if (!hero) {
      const onScroll = () => setSolid(window.scrollY > 8);
      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });
      return () => window.removeEventListener("scroll", onScroll);
    }

    const onScroll = () => setSolid(hero.getBoundingClientRect().bottom <= 80);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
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
  const workRoom = pathname === `/${locale}/work`;
  const light = workRoom || (onDark && !solid && !open);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 transition-colors duration-300",
        workRoom
          ? "border-b border-white/10 bg-[#0b0c10]/94 text-white backdrop-blur-md"
          : (solid || open) &&
            "border-b border-border bg-background/92 backdrop-blur-md",
      )}
    >
      <div className="flex items-center justify-between gap-4 px-5 py-4 md:px-8">
        <Link
          href={`/${locale}`}
          aria-label="Indigo"
          className={cn(
            "relative block h-9 w-40 shrink-0 overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]",
            !light && "mix-blend-multiply",
          )}
        >
          <Image
            src={light ? "/portfolio/logo-3-light.png" : "/portfolio/logo-3.png"}
            alt=""
            width={2000}
            height={2000}
            priority
            className="absolute top-1/2 left-1/2 h-auto w-48 max-w-none -translate-x-1/2 -translate-y-1/2"
          />
        </Link>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={pathname === link.href ? "page" : undefined}
              className={cn(
                "text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]",
                light
                  ? "text-white/75 hover:text-white aria-[current=page]:text-[var(--accent)]"
                  : "text-foreground/80 hover:text-foreground aria-[current=page]:text-foreground",
              )}
            >
              {link.label}
            </Link>
          ))}
          <LanguageSwitch locale={locale} pathname={pathname} light={light} />
          <Link
            href={`/${locale}/contact`}
            className="inline-flex h-10 items-center rounded-full bg-[var(--accent)] px-4 text-sm font-medium text-[var(--neutral-ink)] transition-[filter] hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            {copy.cta.start}
          </Link>
        </nav>

        <button
          type="button"
          className={cn(
            "press h-10 rounded-full px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] md:hidden",
            light ? "text-white" : "hover:text-foreground",
          )}
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={() => setMenuPath(open ? null : pathname)}
        >
          {open ? copy.nav.close : copy.nav.menu}
        </button>
      </div>

      {open ? (
        <div
          id="site-menu"
          className={cn(
            "border-t px-5 py-4 md:hidden",
            workRoom
              ? "border-white/10 bg-[#0f1016] text-white"
              : "border-border bg-background text-foreground",
          )}
        >
          <nav className="flex flex-col gap-4" aria-label="Primary">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={pathname === link.href ? "page" : undefined}
                className={cn(
                  "text-2xl tracking-tight",
                  workRoom && "aria-[current=page]:text-[var(--accent)]",
                )}
              >
                {link.label}
              </Link>
            ))}
            <LanguageSwitch locale={locale} pathname={pathname} light={workRoom} />
            <Link
              href={`/${locale}/contact`}
              className="mt-2 inline-flex h-12 w-fit items-center rounded-full bg-[var(--accent)] px-6 text-base text-[var(--neutral-ink)]"
            >
              {copy.cta.start}
            </Link>
          </nav>
        </div>
      ) : null}
    </header>
  );
}

function LanguageSwitch({
  locale,
  pathname,
  light = false,
}: {
  locale: Locale;
  pathname: string;
  light?: boolean;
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
            light
              ? locale === item.code
                ? "text-white"
                : "text-white/50 hover:text-white"
              : locale === item.code
                ? "text-foreground"
                : "text-foreground/45 hover:text-foreground",
          )}
        >
          {item.label}
        </Link>
      ))}
    </div>
  );
}
