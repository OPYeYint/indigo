import {
  Bodoni_Moda,
  Cormorant_Garamond,
  DM_Sans,
  EB_Garamond,
  Inter,
  JetBrains_Mono,
  Jost,
  Libre_Baskerville,
  Montserrat,
  Open_Sans,
  Playfair_Display,
  Plus_Jakarta_Sans,
  Poppins,
  Roboto,
  Roboto_Slab,
  Space_Grotesk,
  Syne,
  Work_Sans,
} from "next/font/google";

const inter = Inter({
  subsets: ["latin"],
  weight: "500",
  display: "swap",
  preload: false,
  variable: "--font-face-inter",
});
const montserrat = Montserrat({
  subsets: ["latin"],
  weight: "600",
  display: "swap",
  preload: false,
  variable: "--font-face-montserrat",
});
const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: "600",
  display: "swap",
  preload: false,
  variable: "--font-face-jakarta",
});
const dm = DM_Sans({
  subsets: ["latin"],
  weight: "500",
  display: "swap",
  preload: false,
  variable: "--font-face-dm",
});
const roboto = Roboto({
  subsets: ["latin"],
  weight: "500",
  display: "swap",
  preload: false,
  variable: "--font-face-roboto",
});
const openSans = Open_Sans({
  subsets: ["latin"],
  weight: "600",
  display: "swap",
  preload: false,
  variable: "--font-face-open",
});
const poppins = Poppins({
  subsets: ["latin"],
  weight: "600",
  display: "swap",
  preload: false,
  variable: "--font-face-poppins",
});
const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: "500",
  display: "swap",
  preload: false,
  variable: "--font-face-playfair",
});
const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  weight: "500",
  display: "swap",
  preload: false,
  variable: "--font-face-jetbrains",
});
const eb = EB_Garamond({
  subsets: ["latin"],
  weight: "500",
  display: "swap",
  preload: false,
  variable: "--font-face-eb",
});
const bodoni = Bodoni_Moda({
  subsets: ["latin"],
  weight: "500",
  display: "swap",
  preload: false,
  variable: "--font-face-bodoni",
});
const jost = Jost({
  subsets: ["latin"],
  weight: "500",
  display: "swap",
  preload: false,
  variable: "--font-face-jost",
});
const slab = Roboto_Slab({
  subsets: ["latin"],
  weight: "500",
  display: "swap",
  preload: false,
  variable: "--font-face-slab",
});
const baskerville = Libre_Baskerville({
  subsets: ["latin"],
  weight: "400",
  display: "swap",
  preload: false,
  variable: "--font-face-baskerville",
});
const grotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: "500",
  display: "swap",
  preload: false,
  variable: "--font-face-grotesk",
});
const work = Work_Sans({
  subsets: ["latin"],
  weight: "500",
  display: "swap",
  preload: false,
  variable: "--font-face-work",
});
const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: "500",
  display: "swap",
  preload: false,
  variable: "--font-face-cormorant",
});
const syne = Syne({
  subsets: ["latin"],
  weight: "700",
  display: "swap",
  preload: false,
  variable: "--font-face-syne",
});

export const specimenFontClass = [
  inter,
  montserrat,
  jakarta,
  dm,
  roboto,
  openSans,
  poppins,
  playfair,
  jetbrains,
  eb,
  bodoni,
  jost,
  slab,
  baskerville,
  grotesk,
  work,
  cormorant,
  syne,
]
  .map((font) => font.variable)
  .join(" ");
