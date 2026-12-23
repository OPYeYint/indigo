import * as THREE from "three";

export type RoomPiece = {
  title: string;
  category: string;
  cover: string;
};

export type WorkRoomApi = {
  destroy: () => void;
  setActive: (on: boolean) => void;
  next: () => void;
  prev: () => void;
  stepBack: () => void;
  openFocused: () => void;
};

type RoomHooks = {
  onReady: () => void;
  onFail: () => void;
  onFocus: (focused: boolean) => void;
  onOpen: (index: number) => void;
  placePill: (x: number | null, y: number | null, interactive: boolean) => void;
};

type RoomLife = { dead: boolean };

function isRoomHooks(value: unknown): value is RoomHooks {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as RoomHooks).placePill === "function"
  );
}

type Slot = {
  piece: number;
  angle: number;
  wall: "outer" | "inner";
};

type Pose = {
  th: number;
  r: number;
  yaw: number;
  y: number;
  pitch: number;
};

type GlideKind = "intro" | "focus" | "back";

const SMALL_QUERY =
  "(max-width: 819px), (orientation: portrait) and (max-width: 1100px), (orientation: landscape) and (max-height: 500px)";

const R = 18;
const RIN = 12.2;
const PY = 1.98;
const FRAME = 0.066;
const GROOVE = 0.011;
const RABBET = 0.014;
const BORDER = FRAME + GROOVE + RABBET;
const STEP = (Math.PI * 2) / 36;
const OUTER_COUNT = 36;
const INNER_COUNT = 24;

function easeOutQuart(t: number) {
  return 1 - (1 - t) ** 4;
}

function easeOutQuad(t: number) {
  return 1 - (1 - t) ** 2;
}

function easeOutCubic(t: number) {
  return 1 - (1 - t) ** 3;
}

function closestTurn(from: number, to: number) {
  const tau = Math.PI * 2;
  let delta = to - from;
  delta = ((delta + Math.PI) % tau + tau) % tau - Math.PI;
  return from + delta;
}

function slotKey(slot: Slot) {
  return `${slot.wall}:${slot.angle.toFixed(4)}`;
}

function sameSlot(a: Slot, b: Slot) {
  return a.wall === b.wall && Math.abs(a.angle - b.angle) < 0.0001;
}

const MAX_W = 1.62;
const MAX_H = 2.12;
const WALL = 0x1a0f33;

function optimizedSrc(src: string) {
  return `/_next/image?url=${encodeURIComponent(src)}&w=1920&q=90`;
}

function pieceSize(image: HTMLImageElement | null) {
  const ratio =
    image && image.naturalWidth > 0 && image.naturalHeight > 0
      ? image.naturalWidth / image.naturalHeight
      : 3 / 4;
  let w = MAX_W;
  let h = w / ratio;
  if (h > MAX_H) {
    h = MAX_H;
    w = h * ratio;
  }
  return { w, h };
}

function paintFallback(title: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 1600;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  const grad = ctx.createLinearGradient(0, 0, 1200, 1600);
  grad.addColorStop(0, "#2a1848");
  grad.addColorStop(1, "#130d1f");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#f4f5f8";
  ctx.font = "700 72px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(title, canvas.width / 2, canvas.height / 2, canvas.width - 160);
  return canvas;
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement | null>((resolve) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = optimizedSrc(src);
  });
}

function fontList(family: string) {
  return family || "sans-serif";
}

async function readFonts() {
  await (document.fonts?.ready ?? Promise.resolve());
  const host = document.querySelector("[data-locale]") ?? document.body;
  const sans = fontList(getComputedStyle(host).fontFamily);
  return { sans };
}

function fitText(
  ctx: CanvasRenderingContext2D,
  text: string,
  max: number,
  size: number,
  min: number,
  family: string,
  weight: string,
) {
  let next = size;
  ctx.font = `${weight} ${next}px ${family}`;
  while (next > min && ctx.measureText(text).width > max) {
    next -= 2;
    ctx.font = `${weight} ${next}px ${family}`;
  }
  return next;
}

function drawPlaque(
  title: string,
  category: string,
  sans: string,
  isMyanmar: boolean,
) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 280;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const showCategory = Boolean(category && category !== title);

  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.82)";
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 4;

  ctx.fillStyle = "#f4f5f8";
  fitText(ctx, title, 940, isMyanmar ? 56 : 60, 28, sans, "700");
  ctx.fillText(title, 512, showCategory ? 108 : 140);

  if (showCategory) {
    ctx.shadowBlur = 12;
    ctx.fillStyle = "rgba(244, 245, 248, 0.72)";
    fitText(ctx, category, 920, isMyanmar ? 28 : 30, 18, sans, "600");
    ctx.fillText(category, 512, 182);
  }
  ctx.restore();

  return canvas;
}

function canvasTexture(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  colorSpace: THREE.ColorSpace = THREE.SRGBColorSpace,
) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = colorSpace;
  texture.anisotropy = anisotropy;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.needsUpdate = true;
  return texture;
}

function imageTexture(image: HTMLImageElement, anisotropy: number) {
  const texture = new THREE.Texture(image);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = anisotropy;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

function seededNoise(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function createConcreteCanvases() {
  const size = 1024;
  const albedo = document.createElement("canvas");
  albedo.width = size;
  albedo.height = size;
  const aCtx = albedo.getContext("2d");

  const bump = document.createElement("canvas");
  bump.width = size;
  bump.height = size;
  const bCtx = bump.getContext("2d");

  const rough = document.createElement("canvas");
  rough.width = size;
  rough.height = size;
  const rCtx = rough.getContext("2d");

  if (!aCtx || !bCtx || !rCtx) return { albedo, bump, rough };

  const rand = seededNoise(40931);
  const cols = 4;
  const rows = 4;
  const cellW = size / cols;
  const cellH = size / rows;

  // Base architectural dark concrete tone
  aCtx.fillStyle = "#2a2238";
  aCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = "#888888";
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = "#e2e2e2";
  rCtx.fillRect(0, 0, size, size);

  // Subtle per-slab tonal shift + troweled concrete clouds
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const x = col * cellW;
      const y = row * cellH;
      const shift = Math.round((rand() - 0.5) * 14);
      const baseR = 42 + shift;
      const baseG = 32 + shift;
      const baseB = 58 + shift;
      aCtx.fillStyle = `rgb(${baseR}, ${baseG}, ${baseB})`;
      aCtx.fillRect(x, y, cellW, cellH);

      const roughShift = Math.round(224 + (rand() - 0.5) * 20);
      rCtx.fillStyle = `rgb(${roughShift}, ${roughShift}, ${roughShift})`;
      rCtx.fillRect(x, y, cellW, cellH);

      // Soft poured-concrete mottling inside each slab
      for (let i = 0; i < 6; i += 1) {
        const cx = x + rand() * cellW;
        const cy = y + rand() * cellH;
        const rad = 42 + rand() * 110;
        const bright = rand() > 0.48;
        const grad = aCtx.createRadialGradient(cx, cy, 4, cx, cy, rad);
        grad.addColorStop(0, bright ? "rgba(92, 68, 138, 0.18)" : "rgba(16, 10, 28, 0.24)");
        grad.addColorStop(1, "rgba(0, 0, 0, 0)");
        aCtx.fillStyle = grad;
        aCtx.fillRect(x, y, cellW, cellH);

        const bGrad = bCtx.createRadialGradient(cx, cy, 4, cx, cy, rad);
        bGrad.addColorStop(0, bright ? "rgba(175, 175, 175, 0.16)" : "rgba(95, 95, 95, 0.16)");
        bGrad.addColorStop(1, "rgba(128, 128, 128, 0)");
        bCtx.fillStyle = bGrad;
        bCtx.fillRect(x, y, cellW, cellH);
      }

      // Subtle architectural form-tie dimples (2 per panel)
      const tieY = y + cellH * 0.5;
      for (const tx of [x + cellW * 0.22, x + cellW * 0.78]) {
        aCtx.fillStyle = "rgba(14, 8, 24, 0.52)";
        aCtx.beginPath();
        aCtx.arc(tx, tieY, 4.2, 0, Math.PI * 2);
        aCtx.fill();
        aCtx.strokeStyle = "rgba(128, 98, 176, 0.24)";
        aCtx.lineWidth = 1;
        aCtx.beginPath();
        aCtx.arc(tx + 0.8, tieY + 0.8, 4.4, 0, Math.PI * 2);
        aCtx.stroke();

        bCtx.fillStyle = "rgb(36, 36, 36)";
        bCtx.beginPath();
        bCtx.arc(tx, tieY, 4.4, 0, Math.PI * 2);
        bCtx.fill();
      }
    }
  }

  // Pixel-level aggregate grain & micro-pitting across albedo, bump & roughness
  const aImg = aCtx.getImageData(0, 0, size, size);
  const bImg = bCtx.getImageData(0, 0, size, size);
  const rImg = rCtx.getImageData(0, 0, size, size);
  const aData = aImg.data;
  const bData = bImg.data;
  const rData = rImg.data;

  for (let i = 0; i < aData.length; i += 4) {
    const n = (rand() - 0.5) * 18;
    const coarse = rand() < 0.012 ? -18 - rand() * 14 : 0;
    const delta = n + coarse;
    aData[i] = Math.max(10, Math.min(255, aData[i] + delta * 0.92));
    aData[i + 1] = Math.max(8, Math.min(255, aData[i + 1] + delta * 0.72));
    aData[i + 2] = Math.max(16, Math.min(255, aData[i + 2] + delta * 1.12));

    const bVal = Math.max(0, Math.min(255, bData[i] + n * 2.1 + coarse * 2.8));
    bData[i] = bVal;
    bData[i + 1] = bVal;
    bData[i + 2] = bVal;

    const rVal = Math.max(180, Math.min(252, rData[i] + (rand() - 0.5) * 26 - coarse * 0.6));
    rData[i] = rVal;
    rData[i + 1] = rVal;
    rData[i + 2] = rVal;
  }
  aCtx.putImageData(aImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  // Air-pocket concrete pits (signature poured brutalist concrete detail)
  for (let i = 0; i < 480; i += 1) {
    const px = rand() * size;
    const py = rand() * size;
    const pr = 0.7 + rand() * 2.1;
    aCtx.fillStyle = `rgba(12, 8, 22, ${0.32 + rand() * 0.4})`;
    aCtx.beginPath();
    aCtx.arc(px, py, pr, 0, Math.PI * 2);
    aCtx.fill();

    bCtx.fillStyle = `rgba(18, 18, 18, ${0.65 + rand() * 0.3})`;
    bCtx.beginPath();
    bCtx.arc(px, py, pr + 0.3, 0, Math.PI * 2);
    bCtx.fill();
  }

  // Crisp recessed panel seam joints (horizontal & vertical concrete block grid)
  for (let c = 0; c < cols; c += 1) {
    const x = Math.round(c * cellW);
    aCtx.fillStyle = "rgba(10, 6, 18, 0.85)";
    aCtx.fillRect(x, 0, 3, size);
    aCtx.fillStyle = "rgba(118, 88, 168, 0.24)";
    aCtx.fillRect(x + 3, 0, 1.5, size);

    bCtx.fillStyle = "rgb(14, 14, 14)";
    bCtx.fillRect(x, 0, 3, size);
    bCtx.fillStyle = "rgb(176, 176, 176)";
    bCtx.fillRect(x + 3, 0, 2, size);

    rCtx.fillStyle = "rgb(248, 248, 248)";
    rCtx.fillRect(x, 0, 4, size);
  }
  for (let r = 0; r < rows; r += 1) {
    const y = Math.round(r * cellH);
    aCtx.fillStyle = "rgba(10, 6, 18, 0.85)";
    aCtx.fillRect(0, y, size, 3);
    aCtx.fillStyle = "rgba(118, 88, 168, 0.24)";
    aCtx.fillRect(0, y + 3, size, 1.5);

    bCtx.fillStyle = "rgb(14, 14, 14)";
    bCtx.fillRect(0, y, size, 3);
    bCtx.fillStyle = "rgb(176, 176, 176)";
    bCtx.fillRect(0, y + 3, size, 2);

    rCtx.fillStyle = "rgb(248, 248, 248)";
    rCtx.fillRect(0, y, size, 4);
  }

  return { albedo, bump, rough };
}

function makeWallMaterial(
  canvases: { albedo: HTMLCanvasElement; bump: HTMLCanvasElement; rough: HTMLCanvasElement },
  anisotropy: number,
  repeatX: number,
  repeatY: number,
  side: THREE.Side,
) {
  const map = canvasTexture(canvases.albedo, anisotropy, THREE.SRGBColorSpace);
  const bumpMap = canvasTexture(canvases.bump, anisotropy, THREE.NoColorSpace);
  const roughnessMap = canvasTexture(canvases.rough, anisotropy, THREE.NoColorSpace);
  for (const tex of [map, bumpMap, roughnessMap]) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  return new THREE.MeshStandardMaterial({
    map,
    bumpMap,
    bumpScale: 0.042,
    roughnessMap,
    roughness: 0.92,
    metalness: 0.05,
    side,
  });
}

function createBrushedMetalMaterial(anisotropy: number, baseHex: string, metalness: number, roughness: number) {
  const size = 256;
  const albedo = document.createElement("canvas");
  albedo.width = size;
  albedo.height = size;
  const aCtx = albedo.getContext("2d");

  const bump = document.createElement("canvas");
  bump.width = size;
  bump.height = size;
  const bCtx = bump.getContext("2d");

  if (aCtx && bCtx) {
    const rand = seededNoise(9917);
    aCtx.fillStyle = baseHex;
    aCtx.fillRect(0, 0, size, size);
    bCtx.fillStyle = "#808080";
    bCtx.fillRect(0, 0, size, size);

    for (let y = 0; y < size; y += 1) {
      const shade = (rand() - 0.5) * 14;
      aCtx.fillStyle = shade > 0 ? `rgba(255,255,255,${shade / 240})` : `rgba(0,0,0,${-shade / 160})`;
      aCtx.fillRect(0, y, size, 1);

      const bVal = Math.round(128 + shade * 2.4);
      bCtx.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
      bCtx.fillRect(0, y, size, 1);
    }
  }

  const map = canvasTexture(albedo, anisotropy, THREE.SRGBColorSpace);
  const bumpMap = canvasTexture(bump, anisotropy, THREE.NoColorSpace);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;

  return new THREE.MeshStandardMaterial({
    map,
    bumpMap,
    bumpScale: 0.008,
    metalness,
    roughness,
  });
}

function galleryFloor(anisotropy: number) {
  const size = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvasTexture(canvas, anisotropy);
  const center = size / 2;
  const gradient = ctx.createRadialGradient(center, center, size * 0.08, center, center, size * 0.5);
  gradient.addColorStop(0, "#1a1030");
  gradient.addColorStop(0.32, "#22143c");
  gradient.addColorStop(0.46, "#341c58");
  gradient.addColorStop(0.68, "#24143f");
  gradient.addColorStop(1, "#160e28");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);

  // Subtle radial concrete expansion joints
  ctx.strokeStyle = "rgba(18, 10, 32, 0.5)";
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 36; i += 1) {
    const angle = (i / 36) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(center + Math.cos(angle) * size * 0.34, center + Math.sin(angle) * size * 0.34);
    ctx.lineTo(center + Math.cos(angle) * size * 0.5, center + Math.sin(angle) * size * 0.5);
    ctx.stroke();
  }

  const rand = seededNoise(12841);
  const img = ctx.getImageData(0, 0, size, size);
  const data = img.data;
  for (let i = 0; i < data.length; i += 4) {
    const n = (rand() - 0.5) * 10;
    data[i] = Math.max(0, Math.min(255, data[i] + n));
    data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + n));
    data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + n));
  }
  ctx.putImageData(img, 0, 0);

  const texture = canvasTexture(canvas, anisotropy);
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.generateMipmaps = false;
  texture.minFilter = THREE.LinearFilter;
  return texture;
}

function ceilingMap(anisotropy: number) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvasTexture(canvas, anisotropy);
  ctx.fillStyle = "#160f24";
  ctx.fillRect(0, 0, 1024, 1024);

  // Subtle architectural lighting track ring
  ctx.strokeStyle = "rgba(255, 255, 255, 0.06)";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(512, 512, 434, 0, Math.PI * 2);
  ctx.stroke();

  const ring = 434;
  for (let i = 0; i < 24; i += 1) {
    const angle = (i / 24) * Math.PI * 2;
    const x = 512 + Math.cos(angle) * ring;
    const y = 512 + Math.sin(angle) * ring;
    const glow = ctx.createRadialGradient(x, y, 1.5, x, y, 42);
    glow.addColorStop(0, "rgba(255, 250, 238, 0.92)");
    glow.addColorStop(0.24, "rgba(235, 232, 255, 0.28)");
    glow.addColorStop(1, "rgba(65, 0, 209, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fffcf5";
    ctx.beginPath();
    ctx.arc(x, y, 4.2, 0, Math.PI * 2);
    ctx.fill();
  }
  return canvasTexture(canvas, anisotropy);
}

function diagonalSpotlightMap(anisotropy: number) {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvasTexture(canvas, anisotropy);

  ctx.clearRect(0, 0, size, size);

  // Dramatic diagonal gallery spotlight shaft from upper-left to lower-right
  ctx.save();
  ctx.translate(size * 0.49, size * 0.47);
  ctx.rotate(0.68);

  const beam = ctx.createLinearGradient(-size * 0.34, 0, size * 0.34, 0);
  beam.addColorStop(0, "rgba(255, 252, 245, 0)");
  beam.addColorStop(0.14, "rgba(255, 252, 245, 0.05)");
  beam.addColorStop(0.24, "rgba(255, 251, 244, 0.22)");
  beam.addColorStop(0.48, "rgba(255, 251, 244, 0.34)");
  beam.addColorStop(0.72, "rgba(255, 250, 242, 0.24)");
  beam.addColorStop(0.84, "rgba(255, 250, 242, 0.06)");
  beam.addColorStop(1, "rgba(255, 250, 242, 0)");
  ctx.fillStyle = beam;
  ctx.fillRect(-size * 0.38, -size * 0.72, size * 0.76, size * 1.44);
  ctx.restore();

  // Soft radial falloff so edges of the plane never clip visibly
  ctx.globalCompositeOperation = "destination-in";
  const mask = ctx.createRadialGradient(size * 0.46, size * 0.42, size * 0.06, size * 0.5, size * 0.5, size * 0.5);
  mask.addColorStop(0, "rgba(255, 255, 255, 1)");
  mask.addColorStop(0.58, "rgba(255, 255, 255, 0.78)");
  mask.addColorStop(0.84, "rgba(255, 255, 255, 0.24)");
  mask.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = mask;
  ctx.fillRect(0, 0, size, size);

  const texture = canvasTexture(canvas, anisotropy);
  texture.premultiplyAlpha = false;
  return texture;
}

function frameShadowMap(anisotropy: number) {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvasTexture(canvas, anisotropy);

  ctx.clearRect(0, 0, size, size);

  // Frame occupies normalized region [0.16..0.76] x [0.16..0.76]; shadow casts down & right
  const fx = size * 0.16;
  const fy = size * 0.16;
  const fw = size * 0.6;
  const fh = size * 0.6;

  // Wide soft directional cast shadow (to bottom-right from upper-left spotlight)
  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.72)";
  ctx.shadowBlur = 42;
  ctx.shadowOffsetX = 34;
  ctx.shadowOffsetY = 38;
  ctx.fillStyle = "rgba(0, 0, 0, 0.72)";
  ctx.fillRect(fx, fy, fw, fh);
  ctx.restore();

  // Mid crisp directional shadow right beside the frame edge
  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.88)";
  ctx.shadowBlur = 18;
  ctx.shadowOffsetX = 16;
  ctx.shadowOffsetY = 18;
  ctx.fillStyle = "rgba(0, 0, 0, 0.88)";
  ctx.fillRect(fx, fy, fw, fh);
  ctx.restore();

  // Tight ambient occlusion behind perimeter
  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.92)";
  ctx.shadowBlur = 10;
  ctx.fillStyle = "rgba(0, 0, 0, 0.92)";
  ctx.fillRect(fx, fy, fw, fh);
  ctx.restore();

  const texture = canvasTexture(canvas, anisotropy);
  texture.premultiplyAlpha = false;
  return texture;
}

function glassSheenMap(anisotropy: number) {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvasTexture(canvas, anisotropy);

  ctx.clearRect(0, 0, size, size);

  // Subtle angled museum-glass highlight from upper-left
  const sheen = ctx.createLinearGradient(0, 0, size * 0.92, size * 0.85);
  sheen.addColorStop(0, "rgba(255, 255, 255, 0.16)");
  sheen.addColorStop(0.24, "rgba(255, 255, 255, 0.06)");
  sheen.addColorStop(0.42, "rgba(255, 255, 255, 0.0)");
  sheen.addColorStop(0.62, "rgba(255, 255, 255, 0.035)");
  sheen.addColorStop(0.74, "rgba(255, 255, 255, 0)");
  sheen.addColorStop(1, "rgba(0, 0, 0, 0.08)");
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, size, size);

  // Subtle recessed inner frame edge shadow on the artwork perimeter
  const edge = 18;
  const top = ctx.createLinearGradient(0, 0, 0, edge);
  top.addColorStop(0, "rgba(0, 0, 0, 0.42)");
  top.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = top;
  ctx.fillRect(0, 0, size, edge);

  const left = ctx.createLinearGradient(0, 0, edge, 0);
  left.addColorStop(0, "rgba(0, 0, 0, 0.36)");
  left.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = left;
  ctx.fillRect(0, 0, edge, size);

  const bottom = ctx.createLinearGradient(0, size, 0, size - edge * 0.7);
  bottom.addColorStop(0, "rgba(0, 0, 0, 0.25)");
  bottom.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = bottom;
  ctx.fillRect(0, size - edge * 0.7, size, edge * 0.7);

  const right = ctx.createLinearGradient(size, 0, size - edge * 0.7, 0);
  right.addColorStop(0, "rgba(0, 0, 0, 0.25)");
  right.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = right;
  ctx.fillRect(size - edge * 0.7, 0, edge * 0.7, size);

  const texture = canvasTexture(canvas, anisotropy);
  texture.premultiplyAlpha = false;
  return texture;
}

const GL_ATTRIBUTES: WebGLContextAttributes = {
  alpha: true,
  depth: true,
  stencil: false,
  antialias: true,
  premultipliedAlpha: true,
  preserveDrawingBuffer: false,
  powerPreference: "high-performance",
  failIfMajorPerformanceCaveat: false,
};

function liveContext(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", GL_ATTRIBUTES);
  if (!(gl instanceof WebGL2RenderingContext) || gl.isContextLost()) return null;
  return gl;
}

export async function createWorkRoom(
  canvas: HTMLCanvasElement,
  pieces: RoomPiece[],
  hooksOrPhotos: RoomHooks | string,
  lifeOrHooks: RoomLife | RoomHooks,
  isMyanmarOrLife: boolean | RoomLife = false,
  maybeMyanmar = false,
): Promise<WorkRoomApi | null> {
  const legacy = typeof hooksOrPhotos === "string";
  const hooks = (legacy ? lifeOrHooks : hooksOrPhotos) as RoomHooks;
  const life = (legacy ? isMyanmarOrLife : lifeOrHooks) as RoomLife;
  const isMyanmar = legacy ? maybeMyanmar : Boolean(isMyanmarOrLife);
  if (!isRoomHooks(hooks) || !life || typeof life !== "object") {
    if (isRoomHooks(hooks)) hooks.onFail();
    return null;
  }
  const placePill = hooks.placePill.bind(hooks);
  const stage = canvas.parentElement;
  if (!stage || pieces.length === 0) {
    hooks.onFail();
    return null;
  }

  const covers: (HTMLImageElement | null)[] = pieces.map(() => null);
  const loads = pieces.map((piece, index) =>
    loadImage(piece.cover).then((image) => {
      covers[index] = image;
    }),
  );
  await Promise.all([readFonts(), ...loads]);
  if (life.dead) return null;

  const fonts = await readFonts().catch(() => ({ sans: "sans-serif" }));
  if (life.dead) return null;

  await new Promise((resolve) => requestAnimationFrame(() => resolve(null)));
  if (life.dead) return null;

  const gl = liveContext(canvas);
  if (!gl) return null;

  let renderer: THREE.WebGLRenderer | null = null;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      context: gl,
      antialias: true,
      alpha: false,
      powerPreference: "high-performance",
    });
  } catch {
    renderer = null;
  }
  if (!renderer?.getContext() || renderer.getContext().isContextLost()) {
    renderer?.dispose();
    return null;
  }

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.14;
  renderer.setClearColor(WALL, 1);
  const anisotropy = renderer.capabilities.getMaxAnisotropy();

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(WALL);
  scene.fog = new THREE.Fog(WALL, 18, 46);

  const camera = new THREE.PerspectiveCamera(56, 1, 0.05, 100);
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();

  const trackMaterial = (material: THREE.Material) => {
    materials.add(material);
    const std = material as THREE.MeshStandardMaterial;
    if (std.map) textures.add(std.map);
    if (std.bumpMap) textures.add(std.bumpMap);
    if (std.roughnessMap) textures.add(std.roughnessMap);
    if (std.emissiveMap) textures.add(std.emissiveMap);
  };

  const track = (mesh: THREE.Mesh) => {
    geometries.add(mesh.geometry);
    const list = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const material of list) trackMaterial(material);
    return mesh;
  };

  // Studio architectural lighting: cool top fill + subtle indigo floor bounce
  const hemi = new THREE.HemisphereLight(0xe8e4ff, 0x2a1460, 0.9);
  scene.add(hemi);

  const dirA = new THREE.DirectionalLight(0xfff7ec, 0.88);
  dirA.position.set(16, 18, 12);
  scene.add(dirA);

  const dirB = new THREE.DirectionalLight(0xd2d8f8, 0.52);
  dirB.position.set(-16, 14, -14);
  scene.add(dirB);

  // Camera-tracking upper-left gallery spotlight so concrete bump & bolted metal frames glint realistically
  const galleryLight = new THREE.PointLight(0xfff8ee, 28, 28, 1.4);
  scene.add(galleryLight);

  // Subtle indigo ambient fill light in the corridor center for brand cohesion
  const indigoFill = new THREE.PointLight(0x4100d1, 4.2, 26, 1.6);
  scene.add(indigoFill);

  const band = (radius: number, y: number, height: number, color: number, side: THREE.Side) => {
    const mesh = track(
      new THREE.Mesh(
        new THREE.CylinderGeometry(radius, radius, height, 160, 1, true),
        new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.45, side }),
      ),
    );
    mesh.position.y = y;
    scene.add(mesh);
  };

  const concrete = createConcreteCanvases();

  const outerWall = track(
    new THREE.Mesh(
      new THREE.CylinderGeometry(R, R, 6.4, 180, 1, true),
      makeWallMaterial(concrete, anisotropy, 16, 1.5, THREE.BackSide),
    ),
  );
  outerWall.position.y = 3.2;
  scene.add(outerWall);

  const innerWall = track(
    new THREE.Mesh(
      new THREE.CylinderGeometry(RIN, RIN, 6.4, 140, 1, true),
      makeWallMaterial(concrete, anisotropy, 11, 1.5, THREE.FrontSide),
    ),
  );
  innerWall.position.y = 3.2;
  scene.add(innerWall);

  // Dark anodized steel baseboard & shadow-gap ceiling trim
  band(R - 0.015, 0.045, 0.08, 0x120c1c, THREE.BackSide);
  band(RIN + 0.015, 0.045, 0.08, 0x120c1c, THREE.FrontSide);
  band(R - 0.02, 6.32, 0.08, 0x130d1f, THREE.BackSide);
  band(RIN + 0.02, 6.32, 0.08, 0x130d1f, THREE.FrontSide);

  const floor = track(
    new THREE.Mesh(
      new THREE.CircleGeometry(R, 220),
      new THREE.MeshStandardMaterial({
        map: galleryFloor(anisotropy),
        roughness: 0.62,
        metalness: 0.14,
        fog: true,
      }),
    ),
  );
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);

  const court = track(
    new THREE.Mesh(
      new THREE.CircleGeometry(RIN - 0.08, 140),
      new THREE.MeshStandardMaterial({ color: 0x1a1030, roughness: 0.85, metalness: 0.1 }),
    ),
  );
  court.rotation.x = -Math.PI / 2;
  court.position.y = 0.004;
  scene.add(court);

  // Subtle recessed architectural Indigo floor track inlays
  const inlay = (radius: number) => {
    const ring = track(
      new THREE.Mesh(
        new THREE.RingGeometry(radius - 0.012, radius + 0.012, 256),
        new THREE.MeshBasicMaterial({ color: 0x4100d1, side: THREE.DoubleSide, fog: true }),
      ),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.008;
    scene.add(ring);
  };
  inlay(16.62);
  inlay(13.22);

  const ceiling = track(
    new THREE.Mesh(
      new THREE.CircleGeometry(R, 180),
      new THREE.MeshBasicMaterial({ map: ceilingMap(anisotropy), side: THREE.BackSide }),
    ),
  );
  ceiling.rotation.x = -Math.PI / 2;
  ceiling.position.y = 6.4;
  scene.add(ceiling);

  const sizes = pieces.map((_, index) => pieceSize(covers[index]));
  const coverTextures = pieces.map((piece, index) => {
    const image = covers[index];
    return image
      ? imageTexture(image, anisotropy)
      : canvasTexture(paintFallback(piece.title), anisotropy);
  });
  const labelTextures = pieces.map((piece) => {
    const texture = canvasTexture(
      drawPlaque(piece.title, piece.category, fonts.sans, isMyanmar),
      anisotropy,
    );
    texture.premultiplyAlpha = false;
    return texture;
  });
  coverTextures.forEach((texture) => textures.add(texture));
  labelTextures.forEach((texture) => textures.add(texture));

  // Shared PBR materials for the bolted matte-black metal frames & lighting effects
  const frameMaterial = createBrushedMetalMaterial(anisotropy, "#1a1424", 0.72, 0.36);
  const grooveMaterial = new THREE.MeshStandardMaterial({
    color: 0x100c18,
    metalness: 0.4,
    roughness: 0.75,
  });
  const rabbetMaterial = createBrushedMetalMaterial(anisotropy, "#241c32", 0.78, 0.3);
  const rivetMaterial = new THREE.MeshStandardMaterial({
    color: 0x525766,
    metalness: 0.92,
    roughness: 0.24,
  });
  const rivetCollarMaterial = new THREE.MeshStandardMaterial({
    color: 0x120c1c,
    metalness: 0.5,
    roughness: 0.6,
  });

  const washMaterial = new THREE.MeshBasicMaterial({
    map: diagonalSpotlightMap(anisotropy),
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: true,
  });
  const shadowMaterial = new THREE.MeshBasicMaterial({
    map: frameShadowMap(anisotropy),
    transparent: true,
    depthWrite: false,
    fog: true,
  });
  const glassMaterial = new THREE.MeshBasicMaterial({
    map: glassSheenMap(anisotropy),
    transparent: true,
    depthWrite: false,
    fog: false,
  });

  for (const material of [
    frameMaterial,
    grooveMaterial,
    rabbetMaterial,
    rivetMaterial,
    rivetCollarMaterial,
    washMaterial,
    shadowMaterial,
    glassMaterial,
  ]) {
    trackMaterial(material);
  }

  // Shared 3D rivet geometries (reused across every frame for crisp 60fps performance)
  const rivetGeo = new THREE.CylinderGeometry(0.0068, 0.0092, 0.008, 10);
  rivetGeo.rotateX(Math.PI / 2);
  const rivetCollarGeo = new THREE.CylinderGeometry(0.0115, 0.0125, 0.003, 12);
  rivetCollarGeo.rotateX(Math.PI / 2);
  geometries.add(rivetGeo);
  geometries.add(rivetCollarGeo);

  const pickables: THREE.Object3D[] = [];
  const prints = new Map<string, THREE.Object3D>();

  const curvedWallPlane = (
    width: number,
    height: number,
    wall: Slot["wall"],
    xShift: number,
    zOffset: number,
  ) => {
    const geo = new THREE.PlaneGeometry(width, height, 28, 1);
    const pos = geo.attributes.position;
    const rad = wall === "outer" ? R : RIN;
    for (let i = 0; i < pos.count; i += 1) {
      const lx = pos.getX(i) + xShift;
      const clamped = Math.min(Math.abs(lx), rad - 0.1);
      const curveZ =
        wall === "outer"
          ? rad - Math.sqrt(rad * rad - clamped * clamped)
          : Math.sqrt(rad * rad - clamped * clamped) - rad;
      pos.setZ(i, curveZ + zOffset);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    return geo;
  };

  const hang = (slot: Slot, radius: number, rotation: number) => {
    const { w, h } = sizes[slot.piece];
    const outerW = w + BORDER * 2;
    const outerH = h + BORDER * 2;
    const plaqueW = Math.min(Math.max(w * 0.96, 0.88), 1.38);
    const plaqueH = plaqueW * (280 / 1024);

    const group = new THREE.Group();
    group.position.set(Math.cos(slot.angle) * radius, 0, Math.sin(slot.angle) * radius);
    group.rotation.y = rotation;

    // 1. Diagonal gallery spotlight wash curved seamlessly to hug the concrete cylinder wall
    const washShiftX = -outerW * 0.06;
    const wash = track(
      new THREE.Mesh(
        curvedWallPlane(outerW * 2.45, outerH * 2.15, slot.wall, washShiftX, 0.006),
        washMaterial,
      ),
    );
    wash.position.set(washShiftX, PY + outerH * 0.08, 0);
    group.add(wash);

    // 2. Deep offset directional cast shadow curved to hug the wall & cut the spotlight beam
    const shadowW = outerW / 0.6;
    const shadowH = outerH / 0.6;
    const shadowShiftX = outerW * 0.068;
    const shadow = track(
      new THREE.Mesh(
        curvedWallPlane(shadowW, shadowH, slot.wall, shadowShiftX, 0.011),
        shadowMaterial,
      ),
    );
    shadow.position.set(shadowShiftX, PY - outerH * 0.068, 0);
    group.add(shadow);

    // 3. Solid deep anodized steel backing box (z: 0.002 -> 0.050, embeds flush on curved walls)
    const backDepth = 0.048;
    const back = track(
      new THREE.Mesh(new THREE.BoxGeometry(outerW - 0.006, outerH - 0.006, backDepth), frameMaterial),
    );
    back.position.set(0, PY, 0.002 + backDepth / 2);
    back.userData = slot;
    group.add(back);
    pickables.push(back);

    const rail = (
      width: number,
      height: number,
      depth: number,
      x: number,
      y: number,
      z: number,
      material: THREE.Material,
    ) => {
      const mesh = track(new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material));
      mesh.position.set(x, y, z);
      mesh.userData = slot;
      group.add(mesh);
      pickables.push(mesh);
    };

    // 4. Outer matte-black bolted steel frame rails (z: 0.050 -> 0.076)
    const halfW = outerW / 2;
    const halfH = outerH / 2;
    const outerDepth = 0.026;
    const outerZ = 0.05 + outerDepth / 2;
    rail(outerW, FRAME, outerDepth, 0, PY + halfH - FRAME / 2, outerZ, frameMaterial);
    rail(outerW, FRAME, outerDepth, 0, PY - halfH + FRAME / 2, outerZ, frameMaterial);
    rail(FRAME, outerH - FRAME * 2, outerDepth, -halfW + FRAME / 2, PY, outerZ, frameMaterial);
    rail(FRAME, outerH - FRAME * 2, outerDepth, halfW - FRAME / 2, PY, outerZ, frameMaterial);

    // 5. Recessed shadow step groove between outer steel rail and inner rabbet (z: 0.050 -> 0.062)
    const gW = outerW - FRAME * 2;
    const gH = outerH - FRAME * 2;
    rail(gW, GROOVE, 0.012, 0, PY + gH / 2 - GROOVE / 2, 0.056, grooveMaterial);
    rail(gW, GROOVE, 0.012, 0, PY - gH / 2 + GROOVE / 2, 0.056, grooveMaterial);
    rail(GROOVE, gH - GROOVE * 2, 0.012, -gW / 2 + GROOVE / 2, PY, 0.056, grooveMaterial);
    rail(GROOVE, gH - GROOVE * 2, 0.012, gW / 2 - GROOVE / 2, PY, 0.056, grooveMaterial);

    // 6. Crisp beveled inner metal rabbet holding the artwork flush (z: 0.050 -> 0.066)
    const rW = gW - GROOVE * 2;
    const rH = gH - GROOVE * 2;
    rail(rW, RABBET, 0.016, 0, PY + rH / 2 - RABBET / 2, 0.058, rabbetMaterial);
    rail(rW, RABBET, 0.016, 0, PY - rH / 2 + RABBET / 2, 0.058, rabbetMaterial);
    rail(RABBET, rH - RABBET * 2, 0.016, -rW / 2 + RABBET / 2, PY, 0.058, rabbetMaterial);
    rail(RABBET, rH - RABBET * 2, 0.016, rW / 2 - RABBET / 2, PY, 0.058, rabbetMaterial);

    // 7. Physical metallic rivets along the matte-black steel rail (corners + side midpoints)
    const rx = halfW - FRAME * 0.5;
    const ry = halfH - FRAME * 0.5;
    const rivetPositions: [number, number][] = [
      [-rx, PY + ry],
      [rx, PY + ry],
      [-rx, PY - ry],
      [rx, PY - ry],
      [-rx, PY],
      [rx, PY],
    ];
    if (w > h * 1.1) {
      rivetPositions.push([0, PY + ry], [0, PY - ry]);
    }
    const rivetFaceZ = 0.05 + outerDepth;
    for (const [bx, by] of rivetPositions) {
      const collar = new THREE.Mesh(rivetCollarGeo, rivetCollarMaterial);
      collar.position.set(bx, by, rivetFaceZ + 0.001);
      group.add(collar);

      const bolt = new THREE.Mesh(rivetGeo, rivetMaterial);
      bolt.position.set(bx, by, rivetFaceZ + 0.0035);
      group.add(bolt);
    }

    // 8. Flush artwork print (z: 0.054, cleanly in front of backing box & recessed inside steel rails)
    const print = track(
      new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshStandardMaterial({
          map: coverTextures[slot.piece],
          emissiveMap: coverTextures[slot.piece],
          emissive: new THREE.Color(0xffffff),
          emissiveIntensity: 0.78,
          roughness: 0.36,
          metalness: 0.04,
          fog: true,
        }),
      ),
    );
    print.position.set(0, PY, 0.054);
    print.userData = slot;
    group.add(print);
    pickables.push(print);
    prints.set(slotKey(slot), print);

    // 9. Museum-glass diagonal reflection sheen & subtle inner-rabbet perimeter shadow (z: 0.057)
    const glass = track(new THREE.Mesh(new THREE.PlaneGeometry(w, h), glassMaterial));
    glass.position.set(0, PY, 0.057);
    group.add(glass);

    // 10. Bold white + Indigo-yellow architectural wall typography beneath the frame
    const label = track(
      new THREE.Mesh(
        new THREE.PlaneGeometry(plaqueW, plaqueH),
        new THREE.MeshBasicMaterial({
          map: labelTextures[slot.piece],
          transparent: true,
          depthWrite: false,
          fog: true,
        }),
      ),
    );
    label.position.set(0, PY - outerH / 2 - 0.065 - plaqueH / 2, 0.025);
    label.userData = slot;
    group.add(label);
    pickables.push(label);

    scene.add(group);
  };

  for (let slot = 0; slot < OUTER_COUNT; slot += 1) {
    const angle = slot * STEP;
    hang(
      { piece: slot % pieces.length, angle, wall: "outer" },
      17.98,
      -angle - Math.PI / 2,
    );
  }
  for (let slot = 0; slot < INNER_COUNT; slot += 1) {
    const angle = (slot + 0.5) * ((Math.PI * 2) / INNER_COUNT);
    hang(
      { piece: (slot + 4) % pieces.length, angle, wall: "inner" },
      12.22,
      Math.PI / 2 - angle,
    );
  }

  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const look = new THREE.Vector3();
  const projected = new THREE.Vector3();
  const forward = new THREE.Vector3();
  const rightVec = new THREE.Vector3();
  const worldUp = new THREE.Vector3(0, 1, 0);

  const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  let reduced = reducedQuery.matches;
  const onReduce = () => {
    reduced = reducedQuery.matches;
  };
  reducedQuery.addEventListener("change", onReduce);

  const smallScreen = () => window.matchMedia(SMALL_QUERY).matches;
  const portraitSmall = () => smallScreen() && window.innerHeight >= window.innerWidth;
  const offset = () => (portraitSmall() ? 0.14 + 0.9 * STEP : 0.14);

  const walkPose = (th: number): Pose =>
    portraitSmall()
      ? { th, r: 15.4, yaw: -0.42, y: 1.9, pitch: -0.1 }
      : { th, r: 15.6, yaw: -0.3, y: 1.92, pitch: -0.12 };

  const focusPose = (wall: Slot["wall"], th: number): Pose => {
    const near = portraitSmall();
    if (wall === "outer") {
      return { th, r: R - (near ? 5.2 : 4.26), yaw: Math.PI / 2, y: PY - (near ? 1.05 : 0.48), pitch: 0 };
    }
    return { th, r: RIN + (near ? 5.2 : 4.26), yaw: -Math.PI / 2, y: PY - (near ? 1.05 : 0.48), pitch: 0 };
  };

  let pose = walkPose(offset());
  let targetTh = pose.th;
  let glide: { from: Pose; to: Pose; t0: number; dur: number; kind: GlideKind } | null = null;
  let aim: "walk" | "focus" = "walk";
  let focusedSlot: Slot | null = null;
  let openWhenSettled = false;
  let active = true;
  let running = true;
  let raf = 0;
  let last = performance.now();

  const snapshot = (): Pose => ({ ...pose });

  const applyPose = () => {
    camera.position.set(pose.r * Math.cos(pose.th), pose.y, pose.r * Math.sin(pose.th));
    const tx = Math.sin(pose.th);
    const tz = -Math.cos(pose.th);
    const nx = Math.cos(pose.th);
    const nz = Math.sin(pose.th);
    const dx = Math.cos(pose.yaw) * tx + Math.sin(pose.yaw) * nx;
    const dz = Math.cos(pose.yaw) * tz + Math.sin(pose.yaw) * nz;
    look.set(camera.position.x + dx, camera.position.y + pose.pitch, camera.position.z + dz);
    camera.lookAt(look);

    // Position the studio spotlight upper-left of the viewer's sightline to match the diagonal shaft
    forward.set(dx, 0, dz).normalize();
    rightVec.crossVectors(forward, worldUp).normalize();
    galleryLight.position.set(
      camera.position.x + forward.x * 2.4 - rightVec.x * 1.9,
      4.55,
      camera.position.z + forward.z * 2.4 - rightVec.z * 1.9,
    );
    indigoFill.position.set(
      camera.position.x - forward.x * 1.6,
      1.6,
      camera.position.z - forward.z * 1.6,
    );
  };

  const resize = () => {
    const width = canvas.clientWidth || 1;
    const height = canvas.clientHeight || 1;
    camera.aspect = width / height;
    camera.fov = width >= height ? 56 : 70;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
  };

  const startGlide = (to: Pose, kind: GlideKind) => {
    glide = {
      from: snapshot(),
      to,
      t0: performance.now(),
      dur: reduced ? 0 : kind === "intro" ? 900 : 950,
      kind,
    };
    targetTh = to.th;
  };

  const focusSlot = (slot: Slot) => {
    focusedSlot = slot;
    aim = "focus";
    openWhenSettled = false;
    hooks.onFocus(true);
    startGlide(focusPose(slot.wall, closestTurn(pose.th, slot.angle)), "focus");
  };

  const stepBack = () => {
    if (aim !== "focus") return;
    openWhenSettled = false;
    aim = "walk";
    focusedSlot = null;
    hooks.onFocus(false);
    placePill(null, null, false);
    startGlide(walkPose(pose.th + offset()), "back");
  };

  const nudge = (dir: 1 | -1) => {
    if (!active) return;
    if (aim === "focus") {
      stepBack();
      return;
    }
    if (glide) glide = null;
    const mark = offset();
    targetTh = (Math.round((targetTh - mark) / STEP) - dir) * STEP + mark;
  };

  const pick = (event: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;
    ndc.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    ndc.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(ndc, camera);
    const hit = raycaster.intersectObjects(pickables, false)[0];
    if (!hit) return null;
    return hit.object.userData as Slot;
  };

  const placeFocusedPill = (clientX?: number, clientY?: number) => {
    if (aim !== "focus" || glide || !focusedSlot) {
      placePill(null, null, false);
      return;
    }
    const small = smallScreen();
    if (!small && clientX == null) return;
    if (small) {
      const mesh = prints.get(slotKey(focusedSlot));
      if (!mesh) return;
      mesh.getWorldPosition(projected);
      projected.y -= 0.08;
      projected.project(camera);
      if (projected.z > 1) {
        placePill(null, null, true);
        return;
      }
      const rect = canvas.getBoundingClientRect();
      placePill(
        rect.left + (projected.x * 0.5 + 0.5) * rect.width,
        rect.top + (-projected.y * 0.5 + 0.5) * rect.height,
        true,
      );
      return;
    }
    placePill(clientX ?? null, clientY ?? null, false);
  };

  const update = (dt: number, now: number) => {
    if (glide) {
      const t = glide.dur <= 0 ? 1 : Math.min(1, (now - glide.t0) / glide.dur);
      const travel = glide.kind === "intro" ? easeOutCubic(t) : easeOutQuart(t);
      const turn = glide.kind === "intro" ? easeOutCubic(t) : easeOutQuad(t);
      const settle = easeOutCubic(t);
      pose.th = glide.from.th + (glide.to.th - glide.from.th) * travel;
      pose.yaw = glide.from.yaw + (glide.to.yaw - glide.from.yaw) * turn;
      pose.r = glide.from.r + (glide.to.r - glide.from.r) * settle;
      pose.y = glide.from.y + (glide.to.y - glide.from.y) * settle;
      pose.pitch = glide.from.pitch + (glide.to.pitch - glide.from.pitch) * settle;
      if (t >= 1) {
        pose = { ...glide.to };
        targetTh = pose.th;
        const kind = glide.kind;
        glide = null;
        if (kind === "focus" && openWhenSettled && focusedSlot) {
          const index = focusedSlot.piece;
          openWhenSettled = false;
          hooks.onOpen(index);
        }
      }
    } else if (aim === "focus" && focusedSlot) {
      const next = focusPose(focusedSlot.wall, pose.th);
      const k = reduced ? 1 : 1 - Math.exp(-dt / 0.36);
      pose.r += (next.r - pose.r) * k;
      pose.yaw += (next.yaw - pose.yaw) * k;
      pose.y += (next.y - pose.y) * k;
      pose.pitch += (next.pitch - pose.pitch) * k;
    } else {
      const turn = reduced ? 1 : 1 - Math.exp(-dt / 0.12);
      const settle = reduced ? 1 : 1 - Math.exp(-dt / 0.28);
      pose.th += (targetTh - pose.th) * turn;
      const next = walkPose(pose.th);
      pose.r += (next.r - pose.r) * settle;
      pose.yaw += (next.yaw - pose.yaw) * settle;
      pose.y += (next.y - pose.y) * settle;
      pose.pitch += (next.pitch - pose.pitch) * settle;
    }
    applyPose();
    if (smallScreen()) placeFocusedPill();
  };

  const loop = (now: number) => {
    raf = 0;
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!active) return;
    update(dt, now);
    renderer.render(scene, camera);
    raf = requestAnimationFrame(loop);
  };

  const fromControl = (event: Event) => {
    const target = event.target;
    return target instanceof Element && !!target.closest("button, a");
  };

  let drag: { x: number; y: number; th: number; moved: boolean; stepped: boolean } | null = null;

  const onWindowMove = (event: PointerEvent) => {
    if (!drag || !active) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!drag.moved && dx * dx + dy * dy < 36) return;
    drag.moved = true;
    stage.style.cursor = "grabbing";
    if (aim === "focus") {
      if (!drag.stepped) {
        drag.stepped = true;
        stepBack();
      }
      return;
    }
    if (glide?.kind === "intro") drag.th = pose.th;
    releaseIntro();
    const delta = Math.abs(dx) > Math.abs(dy) ? dx : dy;
    const gain = smallScreen() ? 0.0042 : 0.0022;
    targetTh = drag.th + delta * gain;
  };

  const onUp = (event: PointerEvent) => {
    window.removeEventListener("pointermove", onWindowMove);
    window.removeEventListener("pointerup", onUp);
    const moved = drag?.moved ?? false;
    drag = null;
    if (!active) return;
    if (!moved) {
      const slot = pick(event);
      if (!slot) {
        if (aim === "focus") stepBack();
        stage.style.cursor = "grab";
        return;
      }
      if (aim === "focus" && focusedSlot && sameSlot(slot, focusedSlot)) {
        if (glide) openWhenSettled = true;
        else hooks.onOpen(slot.piece);
      } else {
        focusSlot(slot);
      }
      stage.style.cursor = "pointer";
      return;
    }
    stage.style.cursor = "grab";
  };

  const onDown = (event: PointerEvent) => {
    if (!active || event.button !== 0 || fromControl(event)) return;
    drag = { x: event.clientX, y: event.clientY, th: targetTh, moved: false, stepped: false };
    window.addEventListener("pointermove", onWindowMove);
    window.addEventListener("pointerup", onUp);
  };

  const onMove = (event: PointerEvent) => {
    if (drag || !active || fromControl(event)) return;
    const slot = pick(event);
    stage.style.cursor = slot ? "pointer" : "grab";
    if (smallScreen()) return;
    if (aim === "focus" && !glide && slot && focusedSlot && sameSlot(slot, focusedSlot)) {
      placePill(event.clientX, event.clientY, false);
    } else if (aim !== "focus" || glide) {
      placePill(null, null, false);
    }
  };

  const releaseIntro = () => {
    if (glide?.kind === "intro") {
      const walk = walkPose(pose.th);
      pose.r = walk.r;
      pose.yaw = walk.yaw;
      pose.y = walk.y;
      pose.pitch = walk.pitch;
      targetTh = pose.th;
    }
    if (glide?.kind !== "focus") glide = null;
  };

  const onWheel = (event: WheelEvent) => {
    if (!active) return;
    event.preventDefault();
    if (aim === "focus") {
      stepBack();
      return;
    }
    releaseIntro();
    let delta = event.deltaY;
    if (event.deltaMode === 1) delta *= 33;
    else if (event.deltaMode === 2) delta *= window.innerHeight;
    delta = Math.max(-160, Math.min(160, delta));
    targetTh += -delta * 0.0016;
  };

  const onResize = () => resize();
  resize();
  stage.addEventListener("pointerdown", onDown);
  stage.addEventListener("pointermove", onMove);
  stage.addEventListener("wheel", onWheel, { passive: false });
  window.addEventListener("resize", onResize);
  const observer = new ResizeObserver(() => resize());
  observer.observe(stage);

  scene.traverse((object) => {
    if (object instanceof THREE.Mesh) object.geometry.computeBoundingSphere();
  });
  renderer.compile(scene, camera);

  const begin = walkPose(offset());
  pose = reduced ? begin : { ...begin, th: begin.th + 0.12, r: begin.r - 0.2 };
  targetTh = begin.th;
  applyPose();
  renderer.render(scene, camera);
  if (!reduced) startGlide(begin, "intro");
  else pose = begin;
  hooks.onReady();
  last = performance.now();
  raf = requestAnimationFrame(loop);

  return {
    destroy() {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onWindowMove);
      window.removeEventListener("pointerup", onUp);
      stage.removeEventListener("pointerdown", onDown);
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("wheel", onWheel);
      window.removeEventListener("resize", onResize);
      reducedQuery.removeEventListener("change", onReduce);
      observer.disconnect();
      geometries.forEach((geometry) => geometry.dispose());
      materials.forEach((material) => material.dispose());
      textures.forEach((texture) => texture.dispose());
      renderer.dispose();
    },
    setActive(on: boolean) {
      active = on;
      if (!on) {
        placePill(null, null, false);
        return;
      }
      last = performance.now();
      if (running && !raf) raf = requestAnimationFrame(loop);
    },
    next() {
      nudge(1);
    },
    prev() {
      nudge(-1);
    },
    stepBack,
    openFocused() {
      if (aim === "focus" && !glide && focusedSlot) hooks.onOpen(focusedSlot.piece);
    },
  };
}
