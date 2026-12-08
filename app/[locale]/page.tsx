import Link from "next/link";
import { notFound } from "next/navigation";

export const instant = false;
import { Reveal } from "@/components/reveal";
import { StartLink } from "@/components/start-link";
import { StudyList } from "@/components/study-list";
import { StudyStill } from "@/components/study-still";
import { getCopy } from "@/lib/copy";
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
  const lead = featured[0];

  return (
    <main>
      <section
        id="hero"
        data-tone="invert"
        className="relative -mt-[4.5rem] grid min-h-svh items-center gap-10 overflow-hidden px-5 pt-32 pb-16 text-primary-foreground md:grid-cols-12 md:px-8 md:pt-36"
      >
        <div className="md:col-span-7">
          <p className="settle settle-1 text-sm text-white/70">
            {copy.hero.eyebrow}
          </p>
          <h1 className="settle settle-2 slogan mt-5 max-w-4xl">{copy.hero.slogan}</h1>
          <p className="settle settle-3 mt-6 max-w-xl text-lg leading-relaxed text-white/80 md:text-xl">
            {copy.hero.line}
          </p>
          <div className="settle settle-4 mt-8 flex flex-wrap items-center gap-3">
            <StartLink href={`/${locale}/contact`}>{copy.cta.start}</StartLink>
            <Link
              href={`/${locale}/work`}
              className="inline-flex h-12 items-center rounded-full bg-white/10 px-6 text-base text-white ring-1 ring-white/30 transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              {copy.cta.seeWork}
            </Link>
          </div>
        </div>
        {lead ? (
          <div className="settle settle-5 md:col-span-5 md:col-start-8">
            <div className="aspect-[4/5] overflow-hidden rounded-[1.75rem] shadow-[0_30px_80px_rgb(0_0_0/0.35)]">
              <StudyStill cover={lead.cover} title={lead.name} />
            </div>
          </div>
        ) : null}
      </section>

      <Reveal>
        <section className="px-5 py-20 md:px-8 md:py-28">
          <h2 className="text-3xl tracking-tight md:text-5xl">{copy.services.heading}</h2>
          <p className="mt-4 max-w-xl text-lg text-foreground/75">{copy.services.intro}</p>
          <ol className="mt-12 grid gap-4 md:grid-cols-3">
            {copy.services.items.map((item, index) => (
              <li key={item.title} className="rounded-3xl border border-border bg-card p-6">
                <span className="text-sm tabular-nums text-foreground/50">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-8 text-xl tracking-tight">{item.title}</h3>
                <p className="mt-3 text-foreground/80">{item.line}</p>
              </li>
            ))}
          </ol>
        </section>
      </Reveal>

      <section className="bg-primary px-5 py-20 text-primary-foreground md:px-8 md:py-28">
        <p className="slogan max-w-5xl">{copy.hero.slogan}</p>
      </section>

      <Reveal>
        <section className="px-5 py-20 md:px-8 md:py-28">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-3xl tracking-tight md:text-5xl">
                {copy.homeWork.heading}
              </h2>
              <p className="mt-4 max-w-xl text-lg text-foreground/75">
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
        <section className="px-5 pb-8 md:px-8">
          <h2 className="text-3xl tracking-tight md:text-5xl">{copy.steps.heading}</h2>
          <ol className="mt-10 grid gap-4 md:grid-cols-3">
            {copy.steps.items.map((step, index) => (
              <li key={step.title} className="rounded-3xl border border-border bg-card p-6">
                <p className="text-sm tabular-nums text-foreground/50">
                  {String(index + 1).padStart(2, "0")}
                </p>
                <h3 className="mt-6 text-2xl tracking-tight">{step.title}</h3>
                <p className="mt-3 text-foreground/80">{step.line}</p>
              </li>
            ))}
          </ol>
        </section>
      </Reveal>

      <Reveal>
        <section className="px-5 py-16 md:px-8 md:py-24">
          <div className="rounded-[2rem] bg-primary px-8 py-16 text-primary-foreground md:px-14 md:py-20">
            <h2 className="max-w-3xl text-4xl tracking-tight md:text-6xl">
              {copy.close.heading}
            </h2>
            <p className="mt-5 max-w-xl text-lg text-primary-foreground/80">{copy.close.line}</p>
            <div className="mt-8">
              <StartLink href={`/${locale}/contact`}>{copy.cta.start}</StartLink>
            </div>
          </div>
        </section>
      </Reveal>
    </main>
  );
}
