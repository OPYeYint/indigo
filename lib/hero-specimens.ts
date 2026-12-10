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
  { id: "inter", name: "Inter", family: "var(--font-face-inter), sans-serif", weight: 500, presence: 1 },
  { id: "montserrat", name: "Montserrat", family: "var(--font-face-montserrat), sans-serif", weight: 600, presence: 1 },
  { id: "jakarta", name: "Plus Jakarta Sans", family: "var(--font-face-jakarta), sans-serif", weight: 600, presence: 1 },
  { id: "dm", name: "DM Sans", family: "var(--font-face-dm), sans-serif", weight: 500, presence: 1 },
  { id: "roboto", name: "Roboto", family: "var(--font-face-roboto), sans-serif", weight: 500, presence: 1 },
  { id: "open", name: "Open Sans", family: "var(--font-face-open), sans-serif", weight: 600, presence: 1 },
  { id: "poppins", name: "Poppins", family: "var(--font-face-poppins), sans-serif", weight: 600, presence: 1 },
  { id: "work", name: "Work Sans", family: "var(--font-face-work), sans-serif", weight: 500, presence: 1 },
  { id: "playfair", name: "Playfair Display", family: "var(--font-face-playfair), serif", weight: 500, presence: 3 },
  { id: "jetbrains", name: "JetBrains Mono", family: "var(--font-face-jetbrains), monospace", weight: 500, presence: 3 },
  { id: "eb", name: "EB Garamond", family: "var(--font-face-eb), serif", weight: 500, presence: 3 },
  { id: "bodoni", name: "Bodoni Moda", family: "var(--font-face-bodoni), serif", weight: 500, presence: 3 },
  { id: "jost", name: "Jost", family: "var(--font-face-jost), sans-serif", weight: 500, presence: 3 },
  { id: "slab", name: "Roboto Slab", family: "var(--font-face-slab), serif", weight: 500, presence: 3 },
  { id: "baskerville", name: "Libre Baskerville", family: "var(--font-face-baskerville), serif", weight: 400, presence: 3 },
  { id: "grotesk", name: "Space Grotesk", family: "var(--font-face-grotesk), sans-serif", weight: 500, presence: 3 },
  { id: "cormorant", name: "Cormorant Garamond", family: "var(--font-face-cormorant), serif", weight: 500, presence: 3 },
  { id: "syne", name: "Syne", family: "var(--font-face-syne), sans-serif", weight: 700, presence: 3 },
  { id: "georgia", name: "Georgia", family: "Georgia, serif", weight: 400, presence: 3, system: "Georgia" },
  { id: "times", name: "Times New Roman", family: '"Times New Roman", Times, serif', weight: 400, presence: 3, system: "Times New Roman" },
];

export const specimenColors: SpecimenColor[] = [
  { id: "obsidian", name: "Obsidian", hex: "#0F172A" },
  { id: "charcoal", name: "Charcoal", hex: "#18181B" },
  { id: "navy", name: "Navy", hex: "#1E3A8A" },
  { id: "cobalt", name: "Cobalt", hex: "#2563EB" },
  { id: "cyan", name: "Cyan", hex: "#0284C7" },
  { id: "teal", name: "Teal", hex: "#0F766E" },
  { id: "forest", name: "Forest", hex: "#15803D" },
  { id: "terracotta", name: "Terracotta", hex: "#C2410C" },
  { id: "ochre", name: "Ochre", hex: "#B45309" },
  { id: "crimson", name: "Crimson", hex: "#DC2626" },
  { id: "coral", name: "Coral", hex: "#E11D48" },
  { id: "violet", name: "Violet", hex: "#6D28D9" },
  { id: "plum", name: "Plum", hex: "#7E22CE" },
  { id: "espresso", name: "Espresso", hex: "#451A03" },
  { id: "indigo", name: "Indigo", hex: "#2E0094" },
  { id: "magenta", name: "Magenta", hex: "#A21CAF" },
  { id: "olive", name: "Olive", hex: "#3F6212" },
  { id: "burgundy", name: "Burgundy", hex: "#7F1D1D" },
  { id: "prussian", name: "Prussian", hex: "#0C4A6E" },
  { id: "bronze", name: "Bronze", hex: "#854D0E" },
];

export function pickSpecimen<T extends { id: string; presence?: number }>(list: readonly T[], avoidId?: string) {
  const pool = avoidId && list.length > 1 ? list.filter((item) => item.id !== avoidId) : list;
  const tickets = pool.flatMap((item) => Array.from({ length: Math.max(1, item.presence ?? 1) }, () => item));
  return tickets[Math.floor(Math.random() * tickets.length)] ?? list[0];
}
