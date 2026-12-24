import Image from "next/image";
import { StartLink } from "@/components/start-link";
import type { Copy } from "@/content/types";
import type { Locale } from "@/lib/locale";

const tones = ["magenta", "purple", "teal", "indigo", "ink"] as const;

export function ProjectJourney({
  locale,
  copy,
  startLabel,
}: {
  locale: Locale;
  copy: Copy["steps"];
  startLabel: string;
}) {
  return (
    <section className="journey" aria-labelledby="journey-heading">
      <div className="journey-board">
        <div className="journey-head">
          <span className="journey-mark" aria-hidden="true">
            <Image
              src="/portfolio/logo-4.png"
              alt=""
              width={2000}
              height={2000}
            />
          </span>
          <h2 id="journey-heading" className="journey-heading">
            {copy.heading}
          </h2>
        </div>

        <ol className="journey-list">
          {copy.items.map((step, index) => (
            <li
              key={step.title}
              className="journey-stop"
              data-tone={tones[index] ?? "ink"}
            >
              <p className="journey-index">
                {String(index + 1).padStart(2, "0")}
              </p>
              <div className="journey-copy">
                <h3 className="journey-title">{step.title}</h3>
                <p className="journey-line">{step.line}</p>
                {step.notes?.length ? (
                  <ul className="journey-notes">
                    {step.notes.map((note) => (
                      <li key={note}>{note}</li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </li>
          ))}
        </ol>

        <div className="journey-cta">
          <StartLink href={`/${locale}/contact`}>{startLabel}</StartLink>
        </div>
      </div>
    </section>
  );
}
