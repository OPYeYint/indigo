import type { StudyCover } from "@/content/types";

const label: Record<StudyCover, string> = {
  marks: "Three overlapping marks",
  sentence: "A single sentence on a page",
  posts: "Two post frames",
  pack: "A pack on a shelf",
  room: "A line readable across a room",
};

export function StudyStill({
  cover,
  title,
}: {
  cover: StudyCover;
  title: string;
}) {
  return (
    <svg
      viewBox="0 0 320 400"
      role="img"
      aria-label={`${title}. ${label[cover]}`}
      className="h-full w-full"
    >
      <rect width="320" height="400" fill="var(--neutral-canvas)" />
      <rect
        x="1"
        y="1"
        width="318"
        height="398"
        fill="none"
        stroke="var(--neutral-ink)"
        strokeOpacity="0.2"
      />
      {cover === "marks" ? <Marks /> : null}
      {cover === "sentence" ? <Sentence /> : null}
      {cover === "posts" ? <Posts /> : null}
      {cover === "pack" ? <Pack /> : null}
      {cover === "room" ? <Room /> : null}
    </svg>
  );
}

function Marks() {
  return (
    <>
      <rect x="48" y="70" width="140" height="180" fill="var(--primary)" />
      <rect
        x="108"
        y="120"
        width="140"
        height="180"
        fill="none"
        stroke="var(--neutral-ink)"
        strokeWidth="3"
      />
      <rect x="78" y="160" width="90" height="120" fill="var(--neutral-ink)" />
    </>
  );
}

function Sentence() {
  return (
    <>
      <rect x="40" y="48" width="240" height="304" fill="var(--neutral-ink)" />
      <rect x="64" y="168" width="150" height="10" fill="var(--neutral-canvas)" />
      <rect
        x="64"
        y="190"
        width="92"
        height="10"
        fill="var(--neutral-canvas)"
        opacity="0.45"
      />
    </>
  );
}

function Posts() {
  return (
    <>
      <rect x="36" y="56" width="116" height="288" fill="var(--primary)" />
      <rect x="168" y="56" width="116" height="288" fill="var(--neutral-ink)" />
      <rect x="52" y="180" width="72" height="8" fill="var(--neutral-canvas)" />
      <rect x="184" y="210" width="72" height="8" fill="var(--neutral-canvas)" />
      <rect
        x="184"
        y="228"
        width="48"
        height="8"
        fill="var(--neutral-canvas)"
        opacity="0.5"
      />
    </>
  );
}

function Pack() {
  return (
    <>
      <rect x="28" y="250" width="264" height="8" fill="var(--neutral-ink)" />
      <path d="M96 250 L118 78 H202 L224 250 Z" fill="var(--primary)" />
      <rect x="132" y="132" width="56" height="8" fill="var(--neutral-canvas)" />
    </>
  );
}

function Room() {
  return (
    <>
      <rect x="0" y="250" width="320" height="150" fill="var(--neutral-ink)" />
      <rect x="36" y="78" width="200" height="28" fill="var(--primary)" />
      <rect
        x="36"
        y="286"
        width="88"
        height="12"
        fill="var(--neutral-canvas)"
      />
    </>
  );
}
