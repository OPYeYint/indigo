export type SpecimenFace = {
  id: string;
  name: string;
  family: string;
  weight: number;
  presence: number;
  system?: string;
};

export type SpecimenColor = {
  id: string;
  name: string;
  hex: string;
};

export const specimenFaces: SpecimenFace[] = [
  { id: "instrument-sans", name: "Instrument Sans", family: "var(--font-face-instrument-sans), sans-serif", weight: 600, presence: 2 },
  { id: "instrument-serif", name: "Instrument Serif", family: "var(--font-face-instrument-serif), serif", weight: 400, presence: 3 },
  { id: "jakarta", name: "Plus Jakarta Sans", family: "var(--font-face-jakarta), sans-serif", weight: 600, presence: 2 },
  { id: "inter", name: "Inter", family: "var(--font-face-inter), sans-serif", weight: 500, presence: 1 },
  { id: "dm", name: "DM Sans", family: "var(--font-face-dm), sans-serif", weight: 500, presence: 1 },
  { id: "sora", name: "Sora", family: "var(--font-face-sora), sans-serif", weight: 700, presence: 2 },
  { id: "grotesk", name: "Space Grotesk", family: "var(--font-face-grotesk), sans-serif", weight: 500, presence: 2 },
  { id: "bricolage", name: "Bricolage Grotesque", family: "var(--font-face-bricolage), sans-serif", weight: 700, presence: 2 },
  { id: "familjen", name: "Familjen Grotesk", family: "var(--font-face-familjen), sans-serif", weight: 700, presence: 2 },
  { id: "schibsted", name: "Schibsted Grotesk", family: "var(--font-face-schibsted), sans-serif", weight: 800, presence: 2 },
  { id: "syne", name: "Syne", family: "var(--font-face-syne), sans-serif", weight: 700, presence: 3 },
  { id: "unbounded", name: "Unbounded", family: "var(--font-face-unbounded), sans-serif", weight: 800, presence: 2 },
  { id: "outfit", name: "Outfit", family: "var(--font-face-outfit), sans-serif", weight: 800, presence: 2 },
  { id: "jost", name: "Jost", family: "var(--font-face-jost), sans-serif", weight: 500, presence: 2 },
  { id: "playfair", name: "Playfair Display", family: "var(--font-face-playfair), serif", weight: 500, presence: 3 },
  { id: "cormorant", name: "Cormorant Garamond", family: "var(--font-face-cormorant), serif", weight: 500, presence: 3 },
  { id: "bodoni", name: "Bodoni Moda", family: "var(--font-face-bodoni), serif", weight: 500, presence: 3 },
  { id: "libre-bodoni", name: "Libre Bodoni", family: "var(--font-face-libre-bodoni), serif", weight: 700, presence: 2 },
  { id: "fraunces", name: "Fraunces", family: "var(--font-face-fraunces), serif", weight: 700, presence: 3 },
  { id: "newsreader", name: "Newsreader", family: "var(--font-face-newsreader), serif", weight: 600, presence: 3 },
  { id: "eb", name: "EB Garamond", family: "var(--font-face-eb), serif", weight: 500, presence: 2 },
  { id: "baskerville", name: "Libre Baskerville", family: "var(--font-face-baskerville), serif", weight: 400, presence: 2 },
  { id: "gloock", name: "Gloock", family: "var(--font-face-gloock), serif", weight: 400, presence: 2 },
  { id: "young", name: "Young Serif", family: "var(--font-face-young), serif", weight: 400, presence: 2 },
  { id: "jetbrains", name: "JetBrains Mono", family: "var(--font-face-jetbrains), monospace", weight: 500, presence: 2 },
  { id: "syne-mono", name: "Syne Mono", family: "var(--font-face-syne-mono), monospace", weight: 400, presence: 2 },
];

export const specimenColors: SpecimenColor[] = [
  { id: "citron", name: "Citron", hex: "#F8F234" },
  { id: "lavender", name: "Lavender", hex: "#C4B5FD" },
  { id: "periwinkle", name: "Periwinkle", hex: "#A5B4FC" },
  { id: "lilac", name: "Lilac", hex: "#D8B4FE" },
  { id: "violet", name: "Violet", hex: "#A78BFA" },
  { id: "orchid", name: "Orchid", hex: "#E879F9" },
  { id: "blossom", name: "Blossom", hex: "#F5D0FE" },
  { id: "mist", name: "Mist", hex: "#E0E7FF" },
  { id: "ivory", name: "Ivory", hex: "#FAF5FF" },
  { id: "ice", name: "Ice", hex: "#BAE6FD" },
  { id: "sky", name: "Sky", hex: "#7DD3FC" },
  { id: "azure", name: "Azure", hex: "#38BDF8" },
  { id: "cyan", name: "Cyan", hex: "#67E8F9" },
  { id: "aqua", name: "Aqua", hex: "#22D3EE" },
  { id: "seafoam", name: "Seafoam", hex: "#5EEAD4" },
  { id: "turquoise", name: "Turquoise", hex: "#2DD4BF" },
  { id: "mint", name: "Mint", hex: "#6EE7B7" },
  { id: "emerald", name: "Emerald", hex: "#34D399" },
  { id: "lime", name: "Lime", hex: "#BEF264" },
  { id: "chartreuse", name: "Chartreuse", hex: "#D9F99D" },
  { id: "champagne", name: "Champagne", hex: "#FDE68A" },
  { id: "butter", name: "Butter", hex: "#FEF08A" },
  { id: "gold", name: "Gold", hex: "#FCD34D" },
  { id: "honey", name: "Honey", hex: "#FBBF24" },
  { id: "apricot", name: "Apricot", hex: "#FDBA74" },
  { id: "tangerine", name: "Tangerine", hex: "#FB923C" },
  { id: "peach", name: "Peach", hex: "#FECACA" },
  { id: "coral", name: "Coral", hex: "#FDA4AF" },
  { id: "salmon", name: "Salmon", hex: "#FB7185" },
  { id: "rose", name: "Rose", hex: "#F9A8D4" },
  { id: "flamingo", name: "Flamingo", hex: "#F472B6" },
  { id: "pearl", name: "Pearl", hex: "#F1F5F9" },
];

export function pickSpecimen<T extends { id: string; presence?: number }>(list: readonly T[], avoidId?: string) {
  const pool = avoidId && list.length > 1 ? list.filter((item) => item.id !== avoidId) : list;
  const tickets = pool.flatMap((item) => Array.from({ length: Math.max(1, item.presence ?? 1) }, () => item));
  return tickets[Math.floor(Math.random() * tickets.length)] ?? list[0];
}
