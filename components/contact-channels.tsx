import { ArrowRight } from "lucide-react";
import Image from "next/image";
import type { Copy } from "@/content/types";
import {
  contactChannelHrefs,
  contactChannelLogos,
} from "@/lib/contact-channels";

function shouldOpenExternally(href: string) {
  return (
    href.startsWith("http://") ||
    href.startsWith("https://") ||
    href.startsWith("//")
  );
}

export function ContactChannels({
  copy,
  variant = "rows",
  menuSurface,
  onChannelSelect,
}: {
  copy: Copy["contact"];
  variant?: "rows" | "tiles" | "icons";
  menuSurface?: "sheet" | "popover";
  onChannelSelect?: () => void;
}) {
  const listClass =
    variant === "icons"
      ? menuSurface === "sheet"
        ? "contact-icons contact-icons--sheet"
        : "contact-icons contact-icons--popover"
      : variant === "tiles"
        ? "contact-tiles"
        : "contact-channels";

  return (
    <ul className={listClass}>
      {copy.channels.map((channel) => {
        const href = contactChannelHrefs[channel.id];
        const action = channel.id === "phone" ? copy.call : copy.message;
        const content =
          variant === "icons" ? (
            <Image
              src={contactChannelLogos[channel.id]}
              alt=""
              width={56}
              height={56}
            />
          ) : variant === "tiles" ? (
            <>
              <span className="contact-tile-logo">
                <Image
                  src={contactChannelLogos[channel.id]}
                  alt=""
                  width={56}
                  height={56}
                />
              </span>
              <span className="contact-tile-name">{channel.name}</span>
              <span className="contact-tile-action">{action}</span>
            </>
          ) : (
            <>
              <span className="contact-channel-name">
                <span className="contact-channel-logo">
                  <Image
                    src={contactChannelLogos[channel.id]}
                    alt=""
                    width={40}
                    height={40}
                  />
                </span>
                {channel.name}
              </span>
              <span className="contact-channel-action">
                {action}
                <ArrowRight aria-hidden="true" />
              </span>
            </>
          );

        const className =
          variant === "icons"
            ? "contact-icon"
            : variant === "tiles"
              ? "contact-tile"
              : "contact-channel";

        const label =
          variant === "icons"
            ? `${channel.name}${channel.id === "phone" ? `, ${copy.call}` : `, ${copy.message}`}`
            : undefined;

        return (
          <li key={channel.id}>
            {href ? (
              <a
                href={href}
                className={className}
                aria-label={label}
                onClick={(event) => {
                  onChannelSelect?.();
                  if (!shouldOpenExternally(href)) return;
                  event.preventDefault();
                  window.open(href, "_blank", "noopener,noreferrer");
                }}
                {...(shouldOpenExternally(href)
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : {})}
              >
                {content}
              </a>
            ) : (
              <span className={className} aria-label={label}>
                {content}
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
