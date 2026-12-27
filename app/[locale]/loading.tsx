"use client";

import { usePathname } from "next/navigation";
import { PageLoader } from "@/components/page-loader";
import { getCopy } from "@/lib/copy";
import { isLocale } from "@/lib/locale";

export default function Loading() {
  const pathname = usePathname() || "/en";
  const segment = pathname.split("/")[1] ?? "en";
  const locale = isLocale(segment) ? segment : "en";

  return (
    <PageLoader
      tone="dark"
      label={getCopy(locale).loading}
      myanmar={locale === "my"}
    />
  );
}
