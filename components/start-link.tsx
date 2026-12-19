import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

const ctaClass =
  "press cta-start h-12 rounded-full bg-[var(--accent)] px-6 text-base text-[var(--neutral-ink)] hover:bg-[var(--accent)] hover:brightness-110 active:scale-[0.98] focus-visible:ring-[var(--accent)]";

export function StartLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Button
      nativeButton={false}
      render={<Link href={href} />}
      className={ctaClass}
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
