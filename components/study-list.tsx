import Link from "next/link";
import type { Study } from "@/content/types";
import type { Locale } from "@/lib/locale";
import { StudyStill } from "@/components/study-still";

export function StudyList({
  locale,
  studies,
}: {
  locale: Locale;
  studies: Study[];
}) {
  return (
    <ul className="border-b border-border">
      {studies.map((study, index) => (
        <li key={study.slug} className="border-t border-border">
          <Link
            href={`/${locale}/work/${study.slug}`}
            className="group grid items-center gap-6 py-8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] md:grid-cols-[1fr_200px] md:gap-10"
          >
            <span>
              <span className="block text-sm text-foreground/60" data-ink="cyber">
                {study.service}
              </span>
              <span
                className="mt-2 block text-3xl tracking-tight md:text-5xl"
                data-ink={["classic", "cartoon", "editorial", "print", "soft"][index % 5]}
              >
                {study.name}
              </span>
              <span
                className="mt-3 block max-w-xl text-base text-foreground/80 md:text-lg"
                data-ink="pen"
              >
                {study.problem}
              </span>
            </span>
            <span className="still-reveal block aspect-[4/5] w-full max-w-[200px]">
              <StudyStill cover={study.cover} title={study.name} />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
