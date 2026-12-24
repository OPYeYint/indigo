import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const instant = false;
import { ContactForm } from "@/components/contact-form";
import { getCopy } from "@/lib/copy";
import { isLocale } from "@/lib/locale";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const copy = getCopy(locale);
  return { title: copy.contact.title, description: copy.contact.line };
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const copy = getCopy(locale);

  return (
    <main className="px-5 py-16 md:px-8 md:py-24">
      <h1 className="slogan max-w-4xl">{copy.contact.title}</h1>
      <p className="mt-6 max-w-xl text-lg text-muted-foreground">{copy.contact.line}</p>
      <p className="mt-4 max-w-xl text-sm text-muted-foreground">{copy.contact.emailNote}</p>
      <div className="mt-12">
        <ContactForm copy={copy.contact} />
      </div>
    </main>
  );
}
