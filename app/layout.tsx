import type { Metadata } from "next";
import {
  Bebas_Neue,
  Caveat,
  Chakra_Petch,
  Cormorant_Garamond,
  Fredoka,
  Geist,
  Geist_Mono,
  Instrument_Serif,
  Newsreader,
  Noto_Sans_Myanmar,
  Nunito,
} from "next/font/google";
import { headers } from "next/headers";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const notoMyanmar = Noto_Sans_Myanmar({
  variable: "--font-myanmar",
  subsets: ["myanmar"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const inkLovely = Cormorant_Garamond({
  weight: "600",
  style: "italic",
  subsets: ["latin"],
  variable: "--font-ink-lovely",
  display: "swap",
});

const inkCartoon = Fredoka({
  weight: "600",
  subsets: ["latin"],
  variable: "--font-ink-cartoon",
  display: "swap",
});

const inkClassic = Instrument_Serif({
  weight: "400",
  style: "italic",
  subsets: ["latin"],
  variable: "--font-ink-classic",
  display: "swap",
});

const inkCyber = Chakra_Petch({
  weight: "600",
  subsets: ["latin"],
  variable: "--font-ink-cyber",
  display: "swap",
});

const inkPrint = Bebas_Neue({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-ink-print",
  display: "swap",
});

const inkPen = Caveat({
  weight: "600",
  subsets: ["latin"],
  variable: "--font-ink-pen",
  display: "swap",
});

const inkEditorial = Newsreader({
  weight: "500",
  style: "italic",
  subsets: ["latin"],
  variable: "--font-ink-editorial",
  display: "swap",
});

const inkSoft = Nunito({
  weight: "800",
  subsets: ["latin"],
  variable: "--font-ink-soft",
  display: "swap",
});

const inkFonts = [
  inkLovely,
  inkCartoon,
  inkClassic,
  inkCyber,
  inkPrint,
  inkPen,
  inkEditorial,
  inkSoft,
]
  .map((font) => font.variable)
  .join(" ");

export const metadata: Metadata = {
  title: "Indigo",
  description: "Moving forward with indigo",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const headerStore = await headers();
  const locale = headerStore.get("x-locale") === "my" ? "my" : "en";

  return (
    <html
      lang={locale}
      className={`${geistSans.variable} ${geistMono.variable} ${notoMyanmar.variable} ${inkFonts} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
