"use client";

import Image from "next/image";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Copy } from "@/content/types";
import type { WorkPiece } from "@/lib/work-pieces";
import type { Locale } from "@/lib/locale";
import type { WorkRoomApi } from "@/components/work-room";
import { cn } from "cn";
import styles from "./work-gallery.module.css";

type WorkCopy = Copy["work"];
type Origin = "gallery" | "list";

const line = (delay: string) => ({ "--d": delay }) as React.CSSProperties;

export function WorkGallery({
  locale,
  pieces,
  copy,
}: {
  locale: Locale;
  pieces: WorkPiece[];
  copy: WorkCopy;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const roomRef = useRef<WorkRoomApi | null>(null);
  const pillRef = useRef<HTMLButtonElement>(null);
  const headRef = useRef<HTMLHeadingElement>(null);
  const linkRef = useRef<HTMLButtonElement>(null);
  const capRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<Origin | "detail">("gallery");
  const originRef = useRef<Origin>("gallery");
  const openRef = useRef<(index: number) => void>(() => {});
  const closeRef = useRef<() => void>(() => {});
  const galleryRef = useRef<() => void>(() => {});

  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [focused, setFocused] = useState(false);
  const [view, setView] = useState<Origin | "detail">("gallery");
  const [origin, setOrigin] = useState<Origin>("gallery");
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const pieceKey = pieces.map((piece) => `${piece.id}:${piece.images.length}`).join("|");

  viewRef.current = view;
  originRef.current = origin;

  openRef.current = (index: number) => {
    originRef.current = "gallery";
    viewRef.current = "detail";
    setOrigin("gallery");
    setOpenIndex(index);
    setView("detail");
    roomRef.current?.setActive(false);
    hidePill(pillRef.current);
  };

  closeRef.current = () => {
    const next = originRef.current;
    viewRef.current = next;
    setView(next);
    if (next === "gallery") roomRef.current?.setActive(true);
  };

  galleryRef.current = () => {
    viewRef.current = "gallery";
    setView("gallery");
    roomRef.current?.setActive(true);
  };

  useLayoutEffect(() => {
    if (failed) {
      document.documentElement.classList.remove("work-room-lock");
      return;
    }
    document.documentElement.classList.add("work-room-lock");
    return () => document.documentElement.classList.remove("work-room-lock");
  }, [failed]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || pieces.length === 0) return;
    const life = { dead: false };
    let api: WorkRoomApi | null = null;

    (async () => {
      const { createWorkRoom } = await import("@/components/work-room");
      if (life.dead) return;
      api = await createWorkRoom(
        canvas,
        pieces.map((piece) => ({
          title: piece.title,
          category: piece.category,
          cover: piece.images[0] ?? "",
          count: piece.images.length,
        })),
        copy.photos,
        {
          onReady: () => {
            if (!life.dead) setReady(true);
          },
          onFail: () => {
            if (life.dead) return;
            setFailed(true);
            setView("list");
            viewRef.current = "list";
          },
          onFocus: (isFocused) => {
            if (!life.dead) setFocused(isFocused);
          },
          onOpen: (index) => {
            if (!life.dead) openRef.current(index);
          },
          placePill: (x, y, interactive) => {
            const pill = pillRef.current;
            if (!pill) return;
            if (x == null || y == null || viewRef.current !== "gallery") {
              hidePill(pill);
              return;
            }
            pill.style.opacity = "1";
            pill.style.pointerEvents = interactive ? "auto" : "none";
            pill.style.left = `${x}px`;
            pill.style.top = `${y}px`;
          },
        },
        life,
      );
      if (life.dead || !api) {
        api?.destroy();
        return;
      }
      roomRef.current = api;
    })();

    return () => {
      life.dead = true;
      api?.destroy();
      roomRef.current = null;
    };
  }, [pieceKey, copy.photos]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const current = viewRef.current;
      if (event.key === "Escape") {
        if (current === "detail") closeRef.current();
        else if (current === "list") galleryRef.current();
        else roomRef.current?.stepBack();
        return;
      }
      if (current !== "gallery") return;
      if (event.key === "ArrowRight" || event.key === "ArrowDown") {
        event.preventDefault();
        roomRef.current?.next();
      } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
        event.preventDefault();
        roomRef.current?.prev();
      } else if (event.key === "Enter") {
        roomRef.current?.openFocused();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useLayoutEffect(() => {
    const head = headRef.current;
    const link = linkRef.current;
    const cap = capRef.current;
    if (!head || !link || !cap) return;
    const apply = () => {
      const small = window.matchMedia(
        "(max-width: 819px), (orientation: portrait) and (max-width: 1100px), (orientation: landscape) and (max-height: 500px)",
      ).matches;
      if (small || locale === "my") {
        link.style.position = "";
        link.style.left = "";
        link.style.bottom = "";
        link.style.marginTop = "";
        return;
      }
      const headBox = head.getBoundingClientRect();
      const capBox = cap.getBoundingClientRect();
      const unit = Math.min(window.innerWidth / 1440, window.innerHeight / 900);
      link.style.position = "absolute";
      link.style.left = `${headBox.right - capBox.left + 26 * unit}px`;
      link.style.bottom = "0px";
      link.style.marginTop = "0px";
    };
    apply();
    const observer = new ResizeObserver(apply);
    observer.observe(head);
    window.addEventListener("resize", apply);
    document.fonts.ready.then(apply).catch(() => {});
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", apply);
    };
  }, [locale, ready, view]);

  const piece = openIndex == null ? null : pieces[openIndex];

  const showList = () => {
    viewRef.current = "list";
    setView("list");
    roomRef.current?.setActive(false);
    hidePill(pillRef.current);
  };

  const showGallery = () => galleryRef.current();

  const openFromList = (index: number) => {
    originRef.current = "list";
    viewRef.current = "detail";
    setOrigin("list");
    setOpenIndex(index);
    setView("detail");
  };

  return (
    <div className={cn(styles.root, locale === "my" && styles.my)}>
      <div className={styles.stage} hidden={failed}>
        <canvas ref={canvasRef} className={styles.canvas} aria-label={copy.heading} />
        <div className={cn(styles.veil, ready && styles.veilOff)} />
        <div
          className={cn(styles.gui, ready && styles.guiReady, view !== "gallery" && styles.guiAway)}
          inert={view !== "gallery"}
        >
          <div className={styles.arrows}>
            <button type="button" className={styles.arrow} aria-label={copy.previous} onClick={() => roomRef.current?.prev()}>
              <ArrowLeft aria-hidden strokeWidth={1.6} size={20} />
            </button>
            <button type="button" className={styles.arrow} aria-label={copy.next} onClick={() => roomRef.current?.next()}>
              <ArrowRight aria-hidden strokeWidth={1.6} size={20} />
            </button>
          </div>

          <p className={styles.hint}>
            <span className={styles.mask}>
              <span style={line("250ms")}>{focused ? copy.hintOpen : copy.hintWalk}</span>
            </span>
            <span className={styles.mask}>
              <span style={line("310ms")}>{focused ? copy.hintBack : copy.hintClick}</span>
            </span>
          </p>

          <div ref={capRef} className={styles.caption}>
            <p className={styles.kicker}>
              <span className={styles.mask}>
                <span style={line("370ms")}>{copy.kicker}</span>
              </span>
            </p>
            <h1 ref={headRef} className={cn(styles.headline, locale === "my" && styles.headlineMy)}>
              <span className={styles.mask}>
                <span style={line("430ms")}>{copy.heading}</span>
              </span>
            </h1>
            <button ref={linkRef} type="button" className={styles.enter} onClick={showList}>
              <span className={styles.mask}>
                <span style={line("490ms")}>{copy.enter} →</span>
              </span>
            </button>
          </div>

          <div className={cn(styles.toggle, styles.toggleFloat)} role="group" aria-label={copy.heading}>
            <button type="button" data-on={view === "gallery"} onClick={showGallery}>
              {copy.gallery}
            </button>
            <button type="button" data-on="false" onClick={showList}>
              {copy.list}
            </button>
          </div>
        </div>
      </div>

      <button ref={pillRef} type="button" className={styles.pill} onClick={() => roomRef.current?.openFocused()}>
        {copy.open}
      </button>

      {view === "list" ? (
        <section className={cn(styles.sheet, failed && "static inset-auto overflow-visible")} aria-label={copy.list}>
          <div className="px-5 pt-8 pb-16 md:px-8 md:pt-12">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <h1 className="slogan max-w-4xl">{copy.heading}</h1>
                <p className="mt-4 max-w-xl text-lg text-foreground/75">{copy.intro}</p>
              </div>
              {failed ? null : (
                <div className={styles.toggle} role="group" aria-label={copy.heading}>
                  <button type="button" data-on="false" onClick={showGallery}>
                    {copy.gallery}
                  </button>
                  <button type="button" data-on="true" onClick={showList}>
                    {copy.list}
                  </button>
                </div>
              )}
            </div>
            <ul className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
              {pieces.map((item, index) => (
                <li key={item.id}>
                  <button type="button" className="block w-full text-left" onClick={() => openFromList(index)}>
                    <span className="relative block aspect-[4/5] border border-border bg-card">
                      {item.images[0] ? (
                        <Image
                          src={item.images[0]}
                          alt=""
                          fill
                          sizes="(min-width: 1024px) 22vw, (min-width: 768px) 30vw, 45vw"
                          className="object-contain"
                        />
                      ) : null}
                    </span>
                    <span className="mt-3 block text-xl tracking-tight">{item.title}</span>
                    {item.category !== item.title ? (
                      <span className="mt-1 block text-sm text-foreground/60">{item.category}</span>
                    ) : null}
                    <span className="mt-1 block font-mono text-xs tracking-wide text-foreground/55">
                      {item.images.length} {copy.photos}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {view === "detail" && piece ? (
        <Detail piece={piece} copy={copy} onBack={() => closeRef.current()} />
      ) : null}
    </div>
  );
}

function hidePill(pill: HTMLButtonElement | null) {
  if (!pill) return;
  pill.style.opacity = "0";
  pill.style.pointerEvents = "none";
}

function Detail({
  piece,
  copy,
  onBack,
}: {
  piece: WorkPiece;
  copy: WorkCopy;
  onBack: () => void;
}) {
  const backRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    backRef.current?.focus();
  }, [piece.id]);

  return (
    <section className={styles.sheet} aria-label={piece.title}>
      <div className="px-5 pt-8 pb-20 md:px-8 md:pt-12">
        <button
          ref={backRef}
          type="button"
          onClick={onBack}
          className="inline-flex min-h-10 items-center text-sm underline decoration-foreground/40 underline-offset-4 hover:decoration-foreground"
        >
          {copy.back}
        </button>
        {piece.category !== piece.title ? (
          <p className="mt-8 text-sm text-foreground/60">{piece.category}</p>
        ) : null}
        <h1 className="slogan mt-3 max-w-4xl">{piece.title}</h1>
        <p className="mt-4 font-mono text-sm text-foreground/60">
          {piece.images.length} {copy.photos}
        </p>
        <ul className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-3">
          {piece.images.map((src, index) => (
            <li key={`${src}-${index}`} className="relative aspect-square border border-border bg-card">
              <Image
                src={src}
                alt={`${piece.title} ${index + 1}`}
                fill
                sizes="(min-width: 768px) 30vw, 45vw"
                className="object-contain"
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
