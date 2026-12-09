"use client";

import { useLayoutEffect, useRef } from "react";

const INKS = ["lovely", "cartoon", "classic", "cyber", "print", "pen", "editorial", "soft"] as const;

function graphemes(value: string) {
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    return Array.from(
      new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(value),
      (part) => part.segment,
    );
  }
  return Array.from(value);
}

export function HeroTitle({ lines }: { lines: string[] }) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const litRef = useRef<HTMLElement | null>(null);

  useLayoutEffect(() => {
    const title = titleRef.current;
    if (!title) return;

    let frame = 0;
    let alive = true;
    const measure = () => {
      if (!alive) return;
      const chars = [...title.querySelectorAll<HTMLElement>(".hero-char")];
      const lit = chars.filter((char) => char.classList.contains("is-lit"));
      lit.forEach((char) => char.classList.remove("is-lit"));
      chars.forEach((char) => {
        char.style.width = "auto";
      });
      const widths = chars.map((char) => char.offsetWidth);
      chars.forEach((char, index) => {
        char.style.width = `${widths[index]}px`;
      });
      lit.forEach((char) => char.classList.add("is-lit"));
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };

    measure();
    void document.fonts?.ready.then(() => {
      if (alive) schedule();
    });
    window.addEventListener("resize", schedule);
    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", schedule);
    };
  }, [lines]);

  useLayoutEffect(() => {
    const cursor = cursorRef.current;
    const title = titleRef.current;
    if (!cursor || !title) return;

    const fine = window.matchMedia("(pointer: fine)");
    let inside = false;

    const place = (x: number, y: number) => {
      cursor.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    };

    const hide = () => {
      if (!inside) return;
      inside = false;
      title.classList.remove("is-cursor");
      cursor.classList.remove("is-on", "is-hot");
      if (litRef.current) {
        litRef.current.classList.remove("is-lit");
        litRef.current.removeAttribute("data-ink");
      }
      litRef.current = null;
    };

    const show = (event: PointerEvent) => {
      if (!fine.matches || event.pointerType === "touch") {
        hide();
        return;
      }
      if (!title.contains(event.target as Node)) {
        hide();
        return;
      }
      place(event.clientX, event.clientY);
      if (!inside) {
        inside = true;
        title.classList.add("is-cursor");
        cursor.classList.add("is-on");
      }
    };

    const onFine = () => {
      if (!fine.matches) hide();
    };

    fine.addEventListener("change", onFine);
    window.addEventListener("pointermove", show);
    return () => {
      fine.removeEventListener("change", onFine);
      window.removeEventListener("pointermove", show);
    };
  }, []);

  const clear = (el: HTMLElement) => {
    el.classList.remove("is-lit");
    el.removeAttribute("data-ink");
  };

  const light = (el: HTMLElement) => {
    if (litRef.current && litRef.current !== el) clear(litRef.current);
    const seed = Number(el.dataset.seed);
    const seen = el.dataset.step;
    const step = seen === undefined ? seed : (Number(seen) + 1) % INKS.length;
    el.dataset.step = String(step);
    el.dataset.ink = INKS[step] ?? INKS[0];
    el.classList.add("is-lit");
    litRef.current = el;
    cursorRef.current?.classList.add("is-hot");
  };

  const dim = (el: HTMLElement) => {
    if (litRef.current !== el) return;
    clear(el);
    litRef.current = null;
    cursorRef.current?.classList.remove("is-hot");
  };

  return (
    <>
      <h1 ref={titleRef} className="hero-title" aria-label={lines.join(" ")}>
        {lines.map((line, lineIndex) => (
          <span key={line} className="hero-line">
            {graphemes(line).map((char, charIndex) => {
              if (char.trim() === "") return char;
              const seed = (lineIndex * 5 + charIndex * 3) % INKS.length;
              return (
                <span
                  key={`${lineIndex}-${charIndex}`}
                  className="hero-char"
                  data-seed={seed}
                  onPointerEnter={(event) => {
                    if (event.pointerType === "touch") return;
                    light(event.currentTarget);
                  }}
                  onPointerDown={(event) => {
                    if (event.pointerType !== "touch") return;
                    light(event.currentTarget);
                  }}
                  onPointerLeave={(event) => dim(event.currentTarget)}
                  onPointerUp={(event) => {
                    if (event.pointerType === "touch") dim(event.currentTarget);
                  }}
                  onPointerCancel={(event) => dim(event.currentTarget)}
                >
                  {char}
                </span>
              );
            })}
          </span>
        ))}
      </h1>
      <div ref={cursorRef} className="hero-cursor" aria-hidden="true">
        <span className="hero-cursor-ring" />
        <span className="hero-cursor-dot" />
      </div>
    </>
  );
}
