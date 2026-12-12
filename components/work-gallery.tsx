"use client";

import Image from "next/image";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Copy } from "@/content/types";
import type { WorkPiece } from "@/lib/work-pieces";
import type { Locale } from "@/lib/locale";
import { PageLoader } from "@/components/page-loader";
import type { WorkRoomApi } from "@/components/work-room";
import { getCopy } from "@/lib/copy";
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
  const viewRef = useRef<Origin | "detail">("gallery");
  const originRef = useRef<Origin>("gallery");
  const openRef = useRef<(index: number) => void>(() => {});
  const closeRef = useRef<() => void>(() => {});
  const galleryRef = useRef<() => void>(() => {});

  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [canvasEpoch, setCanvasEpoch] = useState(0);
  const canvasTries = useRef(0);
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

  useLayoutEffect(() => {
    setReady(false);
  }, [pieceKey, copy.photos, canvasEpoch, locale]);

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
        locale === "my",
      );
      if (life.dead) {
        api?.destroy();
        return;
      }
      if (!api) {
        if (canvasTries.current < 1) {
          canvasTries.current += 1;
          setCanvasEpoch((epoch) => epoch + 1);
          return;
        }
        setFailed(true);
        setView("list");
        viewRef.current = "list";
        return;
      }
      canvasTries.current = 0;
      setFailed(false);
      roomRef.current = api;
    })();

    return () => {
      life.dead = true;
      api?.destroy();
      roomRef.current = null;
    };
  }, [pieceKey, copy.photos, canvasEpoch, locale]);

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
        <canvas key={canvasEpoch} ref={canvasRef} className={styles.canvas} aria-label={copy.heading} />
        <div className={cn(styles.veil, ready && styles.veilOff)} aria-hidden={ready}>
          <PageLoader
            tone="dark"
            placement="overlay"
            label={getCopy(locale).loading}
            myanmar={locale === "my"}
          />
        </div>
        <div
          className={cn(styles.gui, ready && styles.guiReady, view !== "gallery" && styles.guiAway)}
          inert={view !== "gallery"}
        >
          <div className={styles.dock}>
            <div className={styles.arrows}>
              <button type="button" className={styles.arrow} aria-label={copy.previous} onClick={() => roomRef.current?.prev()}>
                <ArrowLeft aria-hidden strokeWidth={1.6} size={18} />
              </button>
              <button type="button" className={styles.arrow} aria-label={copy.next} onClick={() => roomRef.current?.next()}>
                <ArrowRight aria-hidden strokeWidth={1.6} size={18} />
              </button>
            </div>

            <p className={styles.hint}>
              <span className={styles.mask}>
                <span style={line("260ms")}>{focused ? copy.hintOpen : copy.hintWalk}</span>
              </span>
            </p>

            <div className={cn(styles.toggle, styles.dockToggle)} role="group" aria-label={copy.heading}>
              <button type="button" data-on={view === "gallery"} onClick={showGallery}>
                {copy.gallery}
              </button>
              <button type="button" data-on="false" onClick={showList}>
                {copy.list}
              </button>
            </div>
          </div>
        </div>
      </div>

      <button ref={pillRef} type="button" className={styles.pill} onClick={() => roomRef.current?.openFocused()}>
        {copy.open}
      </button>

      {view === "list" ? (
        <section className={cn(styles.sheet, failed && "static inset-auto overflow-visible")} aria-label={copy.list}>
          <div className={styles.editorialWrap}>
            <div className={styles.editorialHeader}>
              <div className={styles.editorialHeadingGroup}>
                <h1 className="slogan max-w-4xl">{copy.heading}</h1>
                <p className={styles.editorialProjects}>
                  {pieces.length} {copy.projects}
                </p>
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
            <ul className={styles.editorialGrid}>
              {pieces.map((item, index) => (
                <li key={item.id}>
                  <button type="button" className={styles.editorialCard} onClick={() => openFromList(index)}>
                    <span className={styles.editorialArt}>
                      {item.images[0] ? (
                        <Image
                          src={item.images[0]}
                          alt=""
                          fill
                          sizes="(min-width: 1280px) 22vw, (min-width: 1024px) 30vw, (min-width: 640px) 46vw, 92vw"
                          className="object-contain"
                        />
                      ) : null}
                    </span>
                    <span className={styles.editorialMeta}>
                      <span className={styles.editorialRow}>
                        <span className={styles.editorialIndex}>{String(index + 1).padStart(2, "0")}</span>
                        <span className={styles.editorialTitle}>{item.title}</span>
                        <ArrowRight aria-hidden strokeWidth={1.6} size={15} className={styles.editorialArrow} />
                      </span>
                      <span className={styles.editorialSub}>
                        <span>{item.category !== item.title ? item.category : ""}</span>
                        <span className={styles.editorialCount}>
                          {item.images.length} {copy.photos}
                        </span>
                      </span>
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
  const total = String(piece.images.length).padStart(2, "0");

  useEffect(() => {
    backRef.current?.focus();
  }, [piece.id]);

  return (
    <section className={styles.sheet} aria-label={piece.title}>
      <div className={styles.editorialWrap}>
        <button ref={backRef} type="button" onClick={onBack} className={styles.editorialBack}>
          <ArrowLeft aria-hidden strokeWidth={1.6} size={15} />
          {copy.back}
        </button>

        <div className={styles.detailHead}>
          <div>
            {piece.category !== piece.title ? (
              <p className={styles.editorialKicker}>{piece.category}</p>
            ) : null}
            <h1 className="slogan mt-3 max-w-4xl">{piece.title}</h1>
          </div>
          <p className={styles.detailSpec}>
            {piece.images.length} {copy.photos}
          </p>
        </div>

        <ul className={styles.plateGrid}>
          {piece.images.map((src, index) => (
            <li key={`${src}-${index}`} className={styles.plateItem}>
              <div className={styles.plateSurface}>
                <Image
                  src={src}
                  alt={`${piece.title} ${index + 1}`}
                  fill
                  priority={index < 2}
                  sizes="(min-width: 1480px) 680px, (min-width: 768px) 46vw, 92vw"
                  className="object-contain"
                />
              </div>
              <div className={styles.plateCaption}>
                <span>{piece.title}</span>
                <span>
                  {String(index + 1).padStart(2, "0")} / {total}
                </span>
              </div>
            </li>
          ))}
        </ul>

        <div className={styles.detailFoot}>
          <button type="button" onClick={onBack} className={styles.editorialBack}>
            <ArrowLeft aria-hidden strokeWidth={1.6} size={15} />
            {copy.back}
          </button>
        </div>
      </div>
    </section>
  );
}
