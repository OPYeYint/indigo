"use client";

import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment, useEffect, useLayoutEffect, useState } from "react";
import type { Copy } from "@/content/types";
import type { Locale } from "@/lib/locale";
import { ContactTrigger } from "@/components/contact-sheet";
import { contactHref, swapLocale } from "@/lib/locale";
import { cn } from "cn";

export function SiteHeader({ locale, copy }: { locale: Locale; copy: Copy }) {
  const pathname = usePathname();
  const workRoom = pathname === `/${locale}/work`;
  const darkRoute =
    !workRoom &&
    (pathname === `/${locale}` ||
      pathname === `/${locale}/about` ||
      pathname.startsWith(`/${locale}/services/`) ||
      pathname.startsWith(`/${locale}/work/`));
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const open = menuPath === pathname;
  const [scrolled, setScrolled] = useState(false);
  const [onDark, setOnDark] = useState(darkRoute);
  const [pastHero, setPastHero] = useState(false);

  useLayoutEffect(() => {
    const update = () => {
      const hero = document.getElementById("hero");
      const isDarkHero =
        hero?.dataset.tone === "invert" ||
        hero?.dataset.headerTone === "invert" ||
        darkRoute;
      setOnDark(isDarkHero);
      setScrolled(window.scrollY > 8);
      if (!isDarkHero || !hero) {
        setPastHero(false);
        return;
      }
      const heroRect = hero.getBoundingClientRect();
      if (heroRect.height === 0 || window.scrollY <= 8) {
        setPastHero(false);
        return;
      }
      const strip = hero.querySelector<HTMLElement>(".hero-strip-body");
      const cutoff = strip
        ? strip.getBoundingClientRect().top
        : heroRect.bottom;
      setPastHero(cutoff <= 73);
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [pathname, darkRoute]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuPath(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const links: { href: string; label: string; contact?: boolean }[] = [
    { href: `/${locale}/work`, label: copy.nav.work },
    { href: `/${locale}/about`, label: copy.nav.about },
    { href: contactHref(locale), label: copy.nav.contact, contact: true },
  ];
  const inDarkHero = onDark && !pastHero;
  const darkBar = workRoom || inDarkHero;
  const light = darkBar;

  return (
    <header
      className={cn(
        "site-header sticky top-0 z-40 border-b transition-colors duration-300",
        workRoom
          ? "border-white/18 bg-[#130d1f]/55 text-white backdrop-blur-xl"
          : inDarkHero
            ? scrolled || open
              ? "border-white/14 bg-[#0e0919]/76 text-white backdrop-blur-xl"
              : "border-transparent bg-transparent text-white"
            : scrolled || pastHero || open
              ? "border-border bg-background/92 text-foreground backdrop-blur-md"
              : "border-transparent bg-transparent",
      )}
    >
      <div className="flex items-center justify-between gap-4 px-5 py-4 md:px-[7.8vw]">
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
          {links.map((link) =>
            link.contact ? (
              <ContactTrigger
                key={link.label}
                className={cn(
                  "text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]",
                  light
                    ? "text-white/75 hover:text-white"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {link.label}
              </ContactTrigger>
            ) : (
              <Link
                key={link.href}
                href={link.href}
                aria-current={pathname === link.href ? "page" : undefined}
                className={cn(
                  "text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]",
                  light
                    ? "text-white/75 hover:text-white aria-[current=page]:text-[var(--accent)]"
                    : "text-muted-foreground hover:text-foreground aria-[current=page]:text-foreground",
                )}
              >
                {link.label}
              </Link>
            ),
          )}
          <LanguageSwitch locale={locale} pathname={pathname} light={light} />
          <ContactTrigger
            className={cn(
              "site-header-cta inline-flex h-10 items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 text-sm font-medium text-[var(--neutral-ink)] transition-[filter] hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]",
            )}
          >
            {copy.cta.start}
            <ArrowRight aria-hidden="true" className="size-4" />
          </ContactTrigger>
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
            darkBar
              ? "border-white/15 bg-[#0e0919]/94 text-white backdrop-blur-xl"
              : "border-border bg-background text-foreground",
          )}
        >
          <nav className="flex flex-col gap-4" aria-label="Primary">
            {links.map((link) =>
              link.contact ? (
                <ContactTrigger
                  key={link.label}
                  className="text-left text-2xl tracking-tight"
                  onClick={() => setMenuPath(null)}
                >
                  {link.label}
                </ContactTrigger>
              ) : (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={pathname === link.href ? "page" : undefined}
                  className={cn(
                    "text-2xl tracking-tight",
                    darkBar && "aria-[current=page]:text-[var(--accent)]",
                  )}
                >
                  {link.label}
                </Link>
              ),
            )}
            <LanguageSwitch locale={locale} pathname={pathname} light={darkBar} />
            <ContactTrigger
              className="site-header-cta mt-2 inline-flex h-12 w-fit items-center gap-2 rounded-full bg-[var(--accent)] px-6 text-base text-[var(--neutral-ink)]"
              onClick={() => setMenuPath(null)}
            >
              {copy.cta.start}
              <ArrowRight aria-hidden="true" className="size-4" />
            </ContactTrigger>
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
    <div
      className={cn("lang-switch", light && "is-light")}
      role="group"
      aria-label="Language"
    >
      {items.map((item, index) => {
        const active = locale === item.code;
        return (
          <Fragment key={item.code}>
            {index > 0 ? <span className="lang-switch-rule" aria-hidden="true" /> : null}
            <Link
              href={swapLocale(pathname, item.code)}
              hrefLang={item.code}
              lang={item.code}
              aria-current={active ? "true" : undefined}
              className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              {item.label}
            </Link>
          </Fragment>
        );
      })}
    </div>
  );
}
