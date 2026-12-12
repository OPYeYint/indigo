import Image from "next/image";
import { cn } from "cn";

export function PageLoader({
  label,
  tone = "light",
  placement = "page",
  myanmar = false,
}: {
  label: string;
  tone?: "light" | "dark";
  placement?: "page" | "overlay";
  myanmar?: boolean;
}) {
  return (
    <div
      className={cn(
        "page-loader",
        tone === "dark" && "is-dark",
        placement === "overlay" && "is-overlay",
        myanmar && "is-my",
      )}
      role="status"
      aria-live="polite"
    >
      <span className="page-loader-mark">
        <Image
          src={tone === "dark" ? "/portfolio/logo-3-light.png" : "/portfolio/logo-3.png"}
          alt=""
          width={2000}
          height={2000}
          priority
          className="page-loader-logo"
        />
      </span>
      <span className="page-loader-label">{label}</span>
      <span className="page-loader-track" aria-hidden="true">
        <span />
      </span>
    </div>
  );
}
