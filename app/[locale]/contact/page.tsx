import { notFound, redirect } from "next/navigation";

export const instant = false;
import { contactHref, isLocale } from "@/lib/locale";

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  redirect(contactHref(locale));
}
