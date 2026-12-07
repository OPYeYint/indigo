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
        className="grid min-h-[calc(100svh-4.5rem)] items-center gap-12 px-5 py-16 md:grid-cols-12 md:px-8"
      >
        <div className="md:col-span-7">
          <p className="settle settle-1 text-sm text-foreground/70">
            {copy.hero.eyebrow}
          </p>
          <h1 className="settle settle-2 slogan mt-5 max-w-4xl">{copy.hero.slogan}</h1>
          <p className="settle settle-3 mt-6 max-w-xl text-lg leading-relaxed text-foreground/80 md:text-xl">
            {copy.hero.line}
          </p>
          <div className="settle settle-4 mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <StartLink href={`/${locale}/contact`}>{copy.cta.start}</StartLink>
            <Link
              href={`/${locale}/work`}
              className="text-base underline decoration-transparent underline-offset-4 transition-colors hover:text-[var(--accent)] hover:decoration-current focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              {copy.cta.seeWork}
            </Link>
          </div>
        </div>
        {lead ? (
          <div className="settle settle-5 md:col-span-4 md:col-start-9">
            <div className="aspect-[4/5] w-full">
              <StudyStill cover={lead.cover} title={lead.name} />
            </div>
          </div>
        ) : null}
      </section>

      <Reveal>
        <section className="px-5 py-20 md:px-8 md:py-28">
          <h2 className="text-3xl tracking-tight md:text-5xl">{copy.services.heading}</h2>
          <p className="mt-4 max-w-xl text-lg text-foreground/75">{copy.services.intro}</p>
          <ol className="mt-12 border-b border-border">
            {copy.services.items.map((item, index) => (
              <li
                key={item.title}
                className="grid gap-3 border-t border-border py-7 md:grid-cols-[4.5rem_16rem_1fr] md:items-baseline md:gap-8"
              >
                <span className="text-sm tabular-nums text-foreground/50">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="text-xl tracking-tight">{item.title}</h3>
                <p className="max-w-xl text-foreground/80">{item.line}</p>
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
              className="text-sm underline underline-offset-4 hover:text-[var(--accent)]"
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
          <ol className="mt-10 grid gap-10 md:grid-cols-3">
            {copy.steps.items.map((step, index) => (
              <li key={step.title}>
                <p className="text-sm tabular-nums text-foreground/50">
                  {String(index + 1).padStart(2, "0")}
                </p>
                <h3 className="mt-3 text-2xl tracking-tight">{step.title}</h3>
                <p className="mt-3 text-foreground/80">{step.line}</p>
              </li>
            ))}
          </ol>
        </section>
      </Reveal>

      <Reveal>
        <section className="px-5 py-24 md:px-8 md:py-32">
          <h2 className="max-w-3xl text-4xl tracking-tight md:text-6xl">
            {copy.close.heading}
          </h2>
          <p className="mt-5 max-w-xl text-lg text-foreground/75">{copy.close.line}</p>
          <div className="mt-8">
            <StartLink href={`/${locale}/contact`}>{copy.cta.start}</StartLink>
          </div>
        </section>
      </Reveal>
    </main>
  );
}
