"use client";

import { Fragment, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { pickSpecimen, specimenColors, specimenFaces, type SpecimenFace } from "@/lib/hero-specimens";

function graphemes(value: string) {
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    return Array.from(
      new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(value),
      (part) => part.segment,
    );
  }
  return Array.from(value);
}

export function HeroTitle({ lines, fonts }: { lines: string[]; fonts: string }) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const litRef = useRef<HTMLElement | null>(null);
  const previewRef = useRef<HTMLElement | null>(null);
  const discoveredRef = useRef(false);
  const previewTimersRef = useRef<number[]>([]);
  const pickerRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const faceRef = useRef<HTMLSpanElement>(null);
  const colorRef = useRef<HTMLSpanElement>(null);
  const hexRef = useRef<HTMLSpanElement>(null);
  const swatchRef = useRef<HTMLSpanElement>(null);
  const dismissRef = useRef<() => void>(() => {});
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(true);
  }, []);

  useLayoutEffect(() => {
    const title = titleRef.current;
    if (!title) return;

    let frame = 0;
    let alive = true;
    const measure = () => {
      if (!alive) return;
      const chars = [...title.querySelectorAll<HTMLElement>(".hero-char")];
      const lit = chars.filter((char) => char.classList.contains("is-lit") || char.classList.contains("is-preview"));
      lit.forEach((char) => {
        char.classList.remove("is-lit");
        char.classList.remove("is-preview");
      });
      chars.forEach((char) => {
        char.style.width = "auto";
      });
      const widths = chars.map((char) => char.offsetWidth);
      chars.forEach((char, index) => {
        char.style.width = `${widths[index]}px`;
      });
      lit.forEach((char) => {
        if (char === litRef.current) char.classList.add("is-lit");
        if (char === previewRef.current) char.classList.add("is-preview");
      });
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

  const clear = (el: HTMLElement) => {
    el.classList.remove("is-lit");
    el.classList.remove("is-preview");
    el.style.fontFamily = "";
    el.style.fontWeight = "";
    el.style.color = "";
    delete el.dataset.faceId;
    delete el.dataset.faceName;
    delete el.dataset.colorId;
    delete el.dataset.colorName;
    delete el.dataset.colorHex;
  };

  const clearPreview = () => {
    const preview = previewRef.current;
    if (!preview) return;
    clear(preview);
    previewRef.current = null;
  };

  const stopPreview = () => {
    previewTimersRef.current.forEach((id) => window.clearTimeout(id));
    previewTimersRef.current = [];
    clearPreview();
  };

  const discover = () => {
    discoveredRef.current = true;
    stopPreview();
  };

  const drawableFaces = (glyph: string) => {
    const latin = /^[\p{Script=Latin}0-9!?.]+$/u.test(glyph);
    if (!latin) return [];
    return specimenFaces.filter((face) => {
      if (!face.system) return true;
      return document.fonts.check(`16px "${face.system}"`);
    });
  };

  const light = (el: HTMLElement) => {
    discover();
    if (litRef.current && litRef.current !== el) clear(litRef.current);
    const face = pickSpecimen(drawableFaces(el.textContent ?? ""), el.dataset.faceId);
    const color = pickSpecimen(specimenColors, el.dataset.colorId);
    applyFace(el, face);
    el.style.color = color.hex;
    el.dataset.colorId = color.id;
    el.dataset.colorName = color.name;
    el.dataset.colorHex = color.hex;
    el.classList.add("is-lit");
    litRef.current = el;
  };

  const applyFace = (el: HTMLElement, face: SpecimenFace | undefined) => {
    if (!face) {
      el.style.fontFamily = "";
      el.style.fontWeight = "";
      delete el.dataset.faceId;
      delete el.dataset.faceName;
      return;
    }
    el.style.fontFamily = face.family;
    el.style.fontWeight = String(face.weight);
    el.dataset.faceId = face.id;
    el.dataset.faceName = face.name;
  };

  const dim = (el: HTMLElement) => {
    if (litRef.current !== el) return;
    clear(el);
    litRef.current = null;
  };

  const placePicker = (el: HTMLElement) => {
    const picker = pickerRef.current;
    const title = titleRef.current;
    if (!picker || !title) return;
    const rect = el.getBoundingClientRect();
    const margin = 8;
    const width = picker.offsetWidth;
    const height = picker.offsetHeight;
    const lockup = title.closest(".hero-lockup");
    const obstacles = [
      ...title.querySelectorAll<HTMLElement>(".hero-char"),
      ...((lockup?.querySelectorAll<HTMLElement>(".hero-actions") ?? [])),
    ]
      .filter((node) => node !== el)
      .map((node) => node.getBoundingClientRect());
    const blocked = (left: number, top: number) => {
      if (left < margin || top < margin) return true;
      if (left + width > window.innerWidth - margin || top + height > window.innerHeight - margin) return true;
      const right = left + width;
      const bottom = top + height;
      return obstacles.some(
        (box) => right > box.left + 1 && left < box.right - 1 && bottom > box.top + 1 && top < box.bottom - 1,
      );
    };
    const preferLeft = rect.left + (rect.width - width) / 2;
    const clampLeft = (left: number) =>
      Math.min(Math.max(left, margin), window.innerWidth - margin - width);
    const place = (left: number, top: number) => {
      const next = clampLeft(left);
      return blocked(next, top) ? null : { left: next, top };
    };
    const seek = (top: number) => {
      for (let shift = 0; shift <= window.innerWidth; shift += 8) {
        const spots = shift === 0 ? [preferLeft] : [preferLeft + shift, preferLeft - shift];
        for (const left of spots) {
          const spot = place(left, top);
          if (spot) return spot;
        }
      }
      return null;
    };
    const above = place(preferLeft, rect.top - height - 16);
    const below = above ? null : place(preferLeft, rect.bottom + 8);
    let spot = above ?? below ?? seek(rect.top - height - 16) ?? seek(rect.bottom + 8);
    if (!spot) {
      const lineChars = [...(el.parentElement?.querySelectorAll<HTMLElement>(".hero-char") ?? [])];
      const edge = lineChars.at(-1)?.getBoundingClientRect().right ?? rect.right;
      const sideTop = rect.top + (rect.height - height) / 2;
      spot = blocked(edge + 10, sideTop)
        ? { left: Math.min(preferLeft, window.innerWidth - margin - width), top: rect.top - height - 16 }
        : { left: edge + 10, top: sideTop };
    }
    picker.style.transform = `translate3d(${spot.left}px, ${spot.top}px, 0)`;
  };

  const placeDot = (x: number, y: number) => {
    const dot = dotRef.current;
    if (!dot) return;
    dot.style.transform = `translate3d(${x - 5}px, ${y - 5}px, 0)`;
  };

  const showDot = (x: number, y: number) => {
    dotRef.current?.classList.add("is-on");
    placeDot(x, y);
  };

  const hideDot = () => {
    dotRef.current?.classList.remove("is-on");
  };

  const showPicker = (el: HTMLElement) => {
    const picker = pickerRef.current;
    if (!picker) return;
    const faceName = el.dataset.faceName ?? "";
    const colorName = el.dataset.colorName ?? "";
    if (faceRef.current) {
      faceRef.current.textContent = faceName;
      faceRef.current.style.fontFamily = el.style.fontFamily;
      faceRef.current.style.fontWeight = el.style.fontWeight;
    }
    if (colorRef.current) colorRef.current.textContent = colorName;
    if (hexRef.current) hexRef.current.textContent = el.dataset.colorHex ?? "";
    if (swatchRef.current) swatchRef.current.style.background = el.dataset.colorHex ?? "#18181B";
    picker.classList.toggle("has-face", faceName !== "");
    picker.classList.add("is-on");
    placePicker(el);
  };

  const hidePicker = () => {
    pickerRef.current?.classList.remove("is-on");
    hideDot();
  };

  dismissRef.current = () => {
    const lit = litRef.current;
    if (lit) {
      clear(lit);
      litRef.current = null;
    }
    hidePicker();
  };

  useEffect(() => {
    const onScroll = () => dismissRef.current();
    window.addEventListener("scroll", onScroll, { capture: true, passive: true });
    return () => window.removeEventListener("scroll", onScroll, { capture: true });
  }, []);

  useEffect(() => {
    const title = titleRef.current;
    if (!title || discoveredRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let alive = true;
    let lastIndex = -1;

    const later = (fn: () => void, ms: number) => {
      const id = window.setTimeout(fn, ms);
      previewTimersRef.current.push(id);
    };

    const restPreview = () => {
      const preview = previewRef.current;
      if (!preview) return;
      preview.classList.remove("is-preview");
      preview.style.fontFamily = "";
      preview.style.fontWeight = "";
      preview.style.color = "";
      delete preview.dataset.faceId;
      delete preview.dataset.faceName;
      delete preview.dataset.colorId;
      delete preview.dataset.colorName;
      delete preview.dataset.colorHex;
      previewRef.current = null;
    };

    const showPreview = () => {
      if (!alive || discoveredRef.current) return;
      if (litRef.current) {
        later(showPreview, 3600);
        return;
      }

      const chars = [...title.querySelectorAll<HTMLElement>(".hero-char")];
      if (chars.length === 0) return;

      let index = Math.floor(Math.random() * chars.length);
      if (chars.length > 1 && index === lastIndex) index = (index + 1) % chars.length;
      lastIndex = index;

      const el = chars[index];
      const latin = /^[\p{Script=Latin}0-9!?.]+$/u.test(el.textContent ?? "");
      const faces = latin
        ? specimenFaces.filter((face) => !face.system || document.fonts.check(`16px "${face.system}"`))
        : [];
      const face = pickSpecimen(faces);
      const color = pickSpecimen(specimenColors);

      restPreview();
      if (face) {
        el.style.fontFamily = face.family;
        el.style.fontWeight = String(face.weight);
        el.dataset.faceId = face.id;
        el.dataset.faceName = face.name;
      }
      el.style.color = color.hex;
      el.dataset.colorId = color.id;
      el.dataset.colorName = color.name;
      el.dataset.colorHex = color.hex;
      el.classList.add("is-preview");
      previewRef.current = el;

      later(() => {
        if (!alive || discoveredRef.current) return;
        restPreview();
        later(showPreview, 3600);
      }, 1200);
    };

    later(showPreview, 1800);

    return () => {
      alive = false;
      previewTimersRef.current.forEach((id) => window.clearTimeout(id));
      previewTimersRef.current = [];
      restPreview();
    };
  }, [lines]);

  const stillOnChar = (target: EventTarget | null) =>
    target instanceof Element && Boolean(target.closest(".hero-char"));

  return (
    <Fragment>
    <h1 ref={titleRef} className="hero-title" aria-label={lines.join(" ")}>
      {lines.map((line, lineIndex) => (
        <span key={line} className="hero-line">
          {graphemes(line).map((char, charIndex) => {
            if (char.trim() === "") return char;
            return (
              <span
                key={`${lineIndex}-${charIndex}`}
                className="hero-char"
                onPointerEnter={(event) => {
                  if (event.pointerType === "touch") return;
                  light(event.currentTarget);
                  showPicker(event.currentTarget);
                  showDot(event.clientX, event.clientY);
                }}
                onPointerMove={(event) => {
                  if (event.pointerType === "touch") return;
                  placeDot(event.clientX, event.clientY);
                }}
                onPointerDown={(event) => {
                  if (event.pointerType !== "touch") return;
                  light(event.currentTarget);
                }}
                onPointerLeave={(event) => {
                  dim(event.currentTarget);
                  if (stillOnChar(event.relatedTarget)) return;
                  hidePicker();
                }}
                onPointerUp={(event) => {
                  if (event.pointerType === "touch") dim(event.currentTarget);
                }}
                onPointerCancel={(event) => {
                  dim(event.currentTarget);
                  hidePicker();
                }}
              >
                {char}
              </span>
            );
          })}
        </span>
      ))}
    </h1>
      {ready
        ? createPortal(
            <>
              <div ref={dotRef} className="hero-dot" aria-hidden="true" />
              <div ref={pickerRef} className={`hero-picker ${fonts}`} aria-hidden="true">
                <span ref={swatchRef} className="hero-picker-swatch" />
                <span className="hero-picker-copy">
                  <span ref={faceRef} className="hero-picker-face" />
                  <span className="hero-picker-meta">
                    <span ref={colorRef} className="hero-picker-color" />
                    <span ref={hexRef} className="hero-picker-hex" />
                  </span>
                </span>
              </div>
            </>,
            document.body,
          )
        : null}
    </Fragment>
  );
}
