"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { ContactChannels } from "@/components/contact-channels";
import type { Copy } from "@/content/types";
import { cn } from "cn";

const SHEET_MQ = "(max-width: 767px)";

function prefersContactSheet() {
  if (typeof window === "undefined") return true;
  return window.matchMedia(SHEET_MQ).matches;
}

type ContactMenuContextValue = {
  openFrom: (anchor: HTMLElement) => void;
  close: () => void;
  isOpen: boolean;
  anchor: HTMLElement | null;
  isSheet: boolean;
};

const ContactMenuContext = createContext<ContactMenuContextValue | null>(null);

export function useContactMenu() {
  const value = useContext(ContactMenuContext);
  if (!value) {
    throw new Error("Contact menu is missing.");
  }
  return value;
}

export function useContactSheet() {
  const { openFrom } = useContactMenu();
  return {
    open: (anchor?: HTMLElement | null) => {
      if (anchor) openFrom(anchor);
    },
  };
}

type MenuPosition = {
  top: number;
  left: number;
  width: number;
  caretX: number;
};

function measureMenuWidth(anchor: HTMLElement) {
  const wide = window.matchMedia("(min-width: 1024px)").matches;
  const rect = anchor.getBoundingClientRect();
  if (wide) {
    const rowWidth = 6 * 52 + 5 * 8 + 24;
    return Math.max(rect.width, rowWidth);
  }
  return Math.max(rect.width, 13.75 * 16);
}

function useAnchorPosition(anchor: HTMLElement | null, enabled: boolean) {
  const [position, setPosition] = useState<MenuPosition>({
    top: 0,
    left: 0,
    width: 0,
    caretX: 24,
  });

  useLayoutEffect(() => {
    if (!enabled || !anchor) return;

    const update = () => {
      const rect = anchor.getBoundingClientRect();
      const panelWidth = Math.min(
        measureMenuWidth(anchor),
        window.innerWidth - 24,
      );
      let left = rect.left;
      if (left + panelWidth > window.innerWidth - 12) {
        left = Math.max(12, window.innerWidth - 12 - panelWidth);
      }
      const caretX = rect.left + rect.width / 2 - left;
      setPosition({
        top: rect.bottom + 12,
        left,
        width: panelWidth,
        caretX: Math.min(Math.max(caretX, 20), panelWidth - 20),
      });
    };

    update();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [anchor, enabled]);

  return position;
}

function ContactPanelBody({
  copy,
  onClose,
  showHandle,
  menuSurface,
}: {
  copy: Copy["contact"];
  onClose: () => void;
  showHandle: boolean;
  menuSurface: "sheet" | "popover";
}) {
  return (
    <>
      {showHandle ? <div className="contact-sheet-handle" aria-hidden="true" /> : null}
      <ContactChannels
        copy={copy}
        variant="icons"
        menuSurface={menuSurface}
        onChannelSelect={onClose}
      />
    </>
  );
}

export function ContactSheetProvider({
  copy,
  closeLabel,
  children,
}: {
  copy: Copy["contact"];
  closeLabel: string;
  children: React.ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [isSheet, setIsSheet] = useState(true);
  const titleId = useId();
  const position = useAnchorPosition(anchor, isOpen && !isSheet);

  const close = useCallback(() => {
    setIsOpen(false);
    setAnchor(null);
  }, []);

  const openFrom = useCallback(
    (element: HTMLElement) => {
      const sheet = prefersContactSheet();
      if (isOpen && anchor === element && !sheet) {
        close();
        return;
      }
      setIsSheet(sheet);
      setAnchor(element);
      setIsOpen(true);
    },
    [anchor, close, isOpen],
  );

  useEffect(() => {
    if (!isOpen || !isSheet) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [close, isOpen, isSheet]);

  useEffect(() => {
    if (!isOpen || isSheet) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    const onPointer = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (anchor?.contains(target)) return;
      const panel = document.getElementById(`contact-panel-${titleId}`);
      if (panel?.contains(target)) return;
      close();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onPointer);
    };
  }, [anchor, close, isOpen, isSheet, titleId]);

  useEffect(() => {
    if (!isOpen) return;
    const mq = window.matchMedia(SHEET_MQ);
    const onChange = () => {
      const sheet = mq.matches;
      setIsSheet(sheet);
      if (!sheet) {
        document.body.style.overflow = "";
      }
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [isOpen]);

  const panelId = `contact-panel-${titleId}`;

  return (
    <ContactMenuContext.Provider
      value={{ openFrom, close, isOpen, anchor, isSheet }}
    >
      {children}
      {isOpen && isSheet ? (
        <div className="contact-sheet-root">
          <button
            type="button"
            className="contact-sheet-backdrop"
            aria-label={closeLabel}
            onClick={close}
          />
          <div
            className="contact-sheet contact-sheet--menu"
            id={panelId}
            role="dialog"
            aria-modal="true"
            aria-label={copy.title}
          >
            <ContactPanelBody
              copy={copy}
              onClose={close}
              showHandle
              menuSurface="sheet"
            />
          </div>
        </div>
      ) : null}
      {isOpen && !isSheet && anchor && typeof document !== "undefined"
        ? createPortal(
            <div
              id={panelId}
              className="contact-popover contact-popover--menu"
              role="dialog"
              aria-modal="false"
              aria-label={copy.title}
              style={
                {
                  top: position.top,
                  left: position.left,
                  width: position.width,
                  "--contact-caret-x": `${position.caretX}px`,
                } as React.CSSProperties
              }
            >
              <ContactPanelBody
                copy={copy}
                onClose={close}
                showHandle={false}
                menuSurface="popover"
              />
            </div>,
            document.body,
          )
        : null}
    </ContactMenuContext.Provider>
  );
}

export function ContactTrigger({
  className,
  children,
  onClick,
}: {
  className?: string;
  children: React.ReactNode;
  onClick?: () => void;
}) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const { openFrom, isOpen, anchor } = useContactMenu();
  const expanded = isOpen && anchor === buttonRef.current;

  return (
    <button
      ref={buttonRef}
      type="button"
      className={cn(className, expanded && "is-contact-open")}
      aria-haspopup="dialog"
      aria-expanded={expanded}
      onClick={() => {
        onClick?.();
        if (buttonRef.current) openFrom(buttonRef.current);
      }}
    >
      {children}
    </button>
  );
}