"use client";

import { ArrowRight } from "lucide-react";
import { useRef } from "react";
import { useContactMenu } from "@/components/contact-sheet";
import { Button } from "@/components/ui/button";
import { cn } from "cn";

const ctaClass =
  "press cta-start h-12 rounded-full bg-[var(--accent)] px-6 text-base text-[var(--neutral-ink)] hover:bg-[var(--accent)] hover:brightness-110 active:scale-[0.98] focus-visible:ring-[var(--accent)]";

export function StartLink({
  children,
}: {
  href?: string;
  children: React.ReactNode;
}) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const { openFrom, isOpen, anchor } = useContactMenu();
  const expanded = isOpen && anchor === buttonRef.current;

  return (
    <Button
      ref={buttonRef}
      type="button"
      className={cn(ctaClass, expanded && "is-contact-open")}
      aria-haspopup="dialog"
      aria-expanded={expanded}
      onClick={() => {
        if (buttonRef.current) openFrom(buttonRef.current);
      }}
    >
      {children}
      <ArrowRight aria-hidden="true" />
    </Button>
  );
}

export function StartButton({
  children,
  type = "submit",
  disabled,
}: {
  children: React.ReactNode;
  type?: "submit" | "button";
  disabled?: boolean;
}) {
  return (
    <Button type={type} disabled={disabled} className={ctaClass}>
      {children}
      <ArrowRight aria-hidden="true" />
    </Button>
  );
}