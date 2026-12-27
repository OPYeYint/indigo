"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Locale } from "@/lib/locale";

type ShowcasePlate = {
  title: string;
  src: string;
  discipline: Record<Locale, string>;
};

const PLATES: ShowcasePlate[] = [
  {
    title: "Haymarn 27",
    src: "/portfolio/logo-branding/hayman-27/1.jpg",
    discipline: { en: "Logo & Packaging", my: "လိုဂိုနှင့် ထုပ်ပိုးမှု" },
  },
  {
    title: "First Class",
    src: "/portfolio/logo-branding/first-class/1.png",
    discipline: { en: "Brand Identity", my: "အမှတ်တံဆိပ်ဒီဇိုင်း" },
  },
  {
    title: "96 Tattoo",
    src: "/portfolio/logo-branding/96-tattoo/1.jpg",
    discipline: { en: "Brand Identity", my: "အမှတ်တံဆိပ်ဒီဇိုင်း" },
  },
  {
    title: "SLK Sneaker",
    src: "/portfolio/logo-branding/slk-sneaker/4.png",
    discipline: { en: "Brand Application", my: "အမှတ်တံဆိပ် အသုံးချမှု" },
  },
  {
    title: "Han 10",
    src: "/portfolio/logo-branding/han-10/1.png",
    discipline: { en: "Brand Identity", my: "အမှတ်တံဆိပ်ဒီဇိုင်း" },
  },
];

const AUTOPLAY_MS = 5000;

export function HeroShowcase({ locale }: { locale: Locale }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const active = PLATES[index] ?? PLATES[0];
  const step = (delta: number) =>
    setIndex((current) => (current + delta + PLATES.length) % PLATES.length);

  useEffect(() => {
    if (paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      setIndex((current) => (current + 1) % PLATES.length);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [paused, index]);

  return (
    <aside
      className="hero-showcase settle settle-4"
      aria-label={locale === "my" ? "ရွေးထားသော လုပ်ငန်းနမူနာ" : "Selected work preview"}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => {
        if (event.currentTarget.contains(event.relatedTarget as Node | null)) return;
        setPaused(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          step(-1);
        }
        if (event.key === "ArrowRight") {
          event.preventDefault();
          step(1);
        }
      }}
    >
      <Link
        href={`/${locale}/work`}
        className="hero-showcase-stage"
        aria-label={`${active.title} — ${active.discipline[locale]}`}
      >
        {PLATES.map((plate, plateIndex) => (
          <Image
            key={plate.src}
            src={plate.src}
            alt={
              plateIndex === index
                ? `${plate.title} — ${plate.discipline[locale]}`
                : ""
            }
            fill
            preload={plateIndex === 0}
            fetchPriority={plateIndex === 0 ? "high" : "low"}
            sizes="(min-width: 1024px) 22rem, (min-width: 720px) 20rem, 86vw"
            className={
              plateIndex === index
                ? "hero-showcase-img is-active"
                : "hero-showcase-img"
            }
            aria-hidden={plateIndex !== index}
          />
        ))}
      </Link>

      <div className="hero-showcase-foot">
        <div className="hero-showcase-meta">
          <span className="hero-showcase-kicker">
            {locale === "my" ? "ရွေးထားသော လုပ်ငန်း" : "Selected work"}
          </span>
          <span className="hero-showcase-title" aria-live="polite">
            {active.title}
          </span>
          <span className="hero-showcase-discipline">
            {active.discipline[locale]}
          </span>
        </div>

        <div className="hero-showcase-controls">
          <button
            type="button"
            className="hero-showcase-btn"
            aria-label={locale === "my" ? "ရှေ့ပုံ" : "Previous project"}
            onClick={() => step(-1)}
          >
            <ChevronLeft aria-hidden="true" />
          </button>
          <button
            type="button"
            className="hero-showcase-btn"
            aria-label={locale === "my" ? "နောက်ပုံ" : "Next project"}
            onClick={() => step(1)}
          >
            <ChevronRight aria-hidden="true" />
          </button>
        </div>
      </div>
    </aside>
  );
}
