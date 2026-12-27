import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

export const instant = false;
import { HeroShowcase } from "@/components/hero-showcase";
import { HeroTitle } from "@/components/hero-title";
import { specimenFontClass } from "@/lib/hero-fonts";
import { Reveal } from "@/components/reveal";
import { FaqList } from "@/components/faq-list";
import { ProjectJourney } from "@/components/project-journey";
import { StartLink } from "@/components/start-link";
import { Button } from "@/components/ui/button";
import { StudyList } from "@/components/study-list";
import { getCopy } from "@/lib/copy";
import { highlightImages } from "@/lib/highlights";
import { isLocale } from "@/lib/locale";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const copy = getCopy(locale);
  const featured = copy.studies.filter((study) => study.featured);

  return (
    <main>
      <section
        id="hero"
        data-tone="invert"
        className={`${specimenFontClass} hero-poster`}
      >
        <div className="hero-panel">
          <div className="hero-grid">
            <div className="hero-copy">
              <p className="hero-kicker hero-note settle settle-1" data-ink="print">
                {copy.hero.kicker.map((word) => (
                  <span key={word}>{word}</span>
                ))}
              </p>
              <div className="hero-lockup">
                <div className="settle settle-2">
                  <HeroTitle lines={copy.hero.lines} fonts={specimenFontClass} />
                </div>
                <p className="hero-sub settle settle-3">{copy.hero.line}</p>
                <div className="hero-actions settle settle-4">
                  <StartLink>{copy.cta.start}</StartLink>
                  <Button
                    nativeButton={false}
                    render={<Link href={`/${locale}/work`} />}
                    className="press hero-action-main h-12 rounded-full px-6 text-base active:scale-[0.98] focus-visible:ring-[var(--accent)]"
                  >
                    {copy.cta.seeWork}
                    <ArrowRight aria-hidden="true" />
                  </Button>
                </div>
              </div>
            </div>

            <HeroShowcase locale={locale} />
          </div>
        </div>

        <div className="hero-strip">
          <div className="hero-strip-curve-wrap">
            <svg
              className="hero-strip-curve"
              viewBox="0 0 1440 62"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path d="M0 62 H1062 C1092 62 1098 54 1116 34 C1138 9 1146 1 1178 1 H1440 V62 Z" />
            </svg>
            <ul className="hero-scan">
              {copy.highlights.items.map((item, index) => (
                <li key={item.slug}>
                  {index > 0 ? (
                    <span className="hero-scan-sep" aria-hidden="true">
                      /
                    </span>
                  ) : null}
                  <Link href={`/${locale}/services/${item.slug}`}>
                    {item.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="hero-strip-body">
            <p className="hero-strip-lead">
              {copy.hero.stripLead.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </p>
            <ul className="hero-stats">
              {copy.hero.stats.map((stat) => (
                <li key={stat.label} className="hero-stat">
                  <span className="hero-stat-value">{stat.value}</span>
                  <span className="hero-stat-label">{stat.label}</span>
                </li>
              ))}
            </ul>
            <p className="hero-promise">
              {copy.hero.meta.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </p>
          </div>
        </div>
      </section>

      <Reveal>
        <section id="highlights" className="highlight-section px-5 py-20 md:px-[7.8vw] md:py-28">
          <h2 className="highlight-heading text-3xl tracking-tight md:text-5xl" data-ink="editorial">
            {copy.highlights.heading}
          </h2>
          <p className="highlight-intro mt-4 text-lg text-muted-foreground" data-ink="lovely">
            {copy.highlights.intro}
          </p>
          <ul className="highlight-grid">
            {copy.highlights.items.map((item, index) => {
              const preview = highlightImages[item.slug]?.[0];
              return (
                <li key={item.slug}>
                  <Link
                    href={`/${locale}/services/${item.slug}`}
                    className="highlight-card"
                    data-tone={item.tone}
                  >
                    <span className="highlight-index">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="highlight-post">{item.post}</span>
                    <span className="highlight-foot">
                      <span className="highlight-title">{item.title}</span>
                      <span className="highlight-read">{copy.highlights.read}</span>
                    </span>
                    {preview ? (
                      <span className="highlight-photo" aria-hidden="true">
                        <span className="highlight-photo-frame">
                          <Image
                            src={preview}
                            alt=""
                            fill
                            sizes="180px"
                            className="object-cover"
                          />
                        </span>
                      </span>
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      </Reveal>

      <section className="brand-ticker" aria-label={copy.hero.ticker.join(". ")}>
        <div className="brand-ticker-track" aria-hidden="true">
          {[0, 1].map((copyIndex) => (
            <div className="brand-ticker-group" key={copyIndex}>
              {[...copy.hero.ticker, ...copy.hero.ticker, ...copy.hero.ticker].map(
                (phrase, index) => (
                  <span className="brand-ticker-item" key={`${copyIndex}-${phrase}-${index}`}>
                    <span>{phrase}</span>
                    <span className="brand-ticker-logo">
                      <Image
                        src="/portfolio/logo-3-light.png"
                        alt=""
                        width={2000}
                        height={2000}
                      />
                    </span>
                  </span>
                ),
              )}
            </div>
          ))}
        </div>
      </section>

      <Reveal>
        <section className="px-5 py-20 md:px-8 md:py-28">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-3xl tracking-tight md:text-5xl" data-ink="classic">
                {copy.homeWork.heading}
              </h2>
              <p className="mt-4 max-w-xl text-lg text-muted-foreground" data-ink="pen">
                {copy.homeWork.intro}
              </p>
            </div>
            <Link
              href={`/${locale}/work`}
              className="inline-flex h-10 items-center rounded-full border border-border px-4 text-sm transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              {copy.homeWork.all}
            </Link>
          </div>
          <StudyList locale={locale} studies={featured} />
        </section>
      </Reveal>

      <Reveal>
        <ProjectJourney
          locale={locale}
          copy={copy.steps}
          startLabel={copy.cta.start}
        />
      </Reveal>

      <Reveal>
        <FaqList copy={copy.faqs} />
      </Reveal>

    </main>
  );
}
