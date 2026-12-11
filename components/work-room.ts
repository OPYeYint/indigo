import * as THREE from "three";

export type RoomPiece = {
  title: string;
  category: string;
  cover: string;
  count: number;
};

export type WorkRoomApi = {
  destroy: () => void;
  setActive: (on: boolean) => void;
  next: () => void;
  prev: () => void;
  stepBack: () => void;
  openFocused: () => void;
};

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
const PY = 1.95;
const MAT = 0.085;
const FRAME = 0.062;
const BRASS = 0.012;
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

function easeOutExpo(t: number) {
  return t >= 1 ? 1 : 1 - 2 ** (-10 * t);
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

const MAX_W = 1.58;
const MAX_H = 2.08;
const WALL = 0xf4f1eb;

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
  ctx.fillStyle = "#f4f0e8";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#1c1916";
  ctx.font = "600 72px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(title, canvas.width / 2, canvas.height / 2, canvas.width - 160);
  return canvas;
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement | null>((resolve) => {
    const image = new Image();
    const timer = window.setTimeout(() => resolve(null), 8000);
    image.onload = () => {
      window.clearTimeout(timer);
      resolve(image);
    };
    image.onerror = () => {
      window.clearTimeout(timer);
      resolve(null);
    };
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
  const probe = document.createElement("span");
  probe.style.fontFamily = "var(--font-geist-mono), ui-monospace, monospace";
  probe.style.position = "absolute";
  probe.style.opacity = "0";
  document.body.append(probe);
  const mono = fontList(getComputedStyle(probe).fontFamily);
  probe.remove();
  return { sans, mono };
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
  count: number,
  photos: string,
  sans: string,
  mono: string,
) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 280;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.strokeStyle = "rgba(28, 25, 22, 0.4)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(412, 34);
  ctx.lineTo(612, 34);
  ctx.stroke();
  ctx.fillStyle = "#1c1916";
  fitText(ctx, title, 960, 62, 28, sans, "600");
  ctx.fillText(title, 512, 118);
  ctx.fillStyle = "rgba(28, 25, 22, 0.62)";
  const meta =
    category && category !== title ? `${category}  ·  ${count} ${photos}` : `${count} ${photos}`;
  fitText(ctx, meta, 960, 30, 18, mono, "400");
  ctx.fillText(meta, 512, 198);
  return canvas;
}

function canvasTexture(canvas: HTMLCanvasElement, anisotropy: number) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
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

function grain(ctx: CanvasRenderingContext2D, amount: number) {
  const { width, height } = ctx.canvas;
  const image = ctx.getImageData(0, 0, width, height);
  const data = image.data;
  for (let i = 0; i < data.length; i += 4) {
    const n = (Math.random() - 0.5) * amount;
    data[i] = Math.max(0, Math.min(255, data[i] + n));
    data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + n));
    data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + n));
  }
  ctx.putImageData(image, 0, 0);
}

function plasterMap(anisotropy: number) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvasTexture(canvas, anisotropy);
  const gradient = ctx.createLinearGradient(0, 0, 0, 512);
  gradient.addColorStop(0, "#e4dfd6");
  gradient.addColorStop(0.1, "#f3f0ea");
  gradient.addColorStop(0.46, "#f7f5f1");
  gradient.addColorStop(0.8, "#f3f0ea");
  gradient.addColorStop(1, "#e2dcd2");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 512, 512);
  grain(ctx, 7);
  const texture = canvasTexture(canvas, anisotropy);
  texture.wrapS = THREE.RepeatWrapping;
  texture.repeat.set(18, 1);
  return texture;
}

function galleryFloor(anisotropy: number) {
  const size = 2048;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvasTexture(canvas, anisotropy);
  const center = size / 2;
  const gradient = ctx.createRadialGradient(center, center, size * 0.08, center, center, size * 0.5);
  gradient.addColorStop(0, "#d5cdc2");
  gradient.addColorStop(0.28, "#ddd6cc");
  gradient.addColorStop(0.46, "#f4f0e8");
  gradient.addColorStop(0.72, "#e7e1d7");
  gradient.addColorStop(1, "#d8d0c4");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  grain(ctx, 4);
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
  ctx.fillStyle = "#ebe6dc";
  ctx.fillRect(0, 0, 1024, 1024);
  const wash = ctx.createRadialGradient(512, 512, 60, 512, 512, 520);
  wash.addColorStop(0, "rgba(255, 252, 246, 0.7)");
  wash.addColorStop(1, "rgba(255, 252, 246, 0)");
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, 1024, 1024);
  const ring = 438;
  for (let i = 0; i < 18; i += 1) {
    const angle = (i / 18) * Math.PI * 2;
    const x = 512 + Math.cos(angle) * ring;
    const y = 512 + Math.sin(angle) * ring;
    const glow = ctx.createRadialGradient(x, y, 2, x, y, 54);
    glow.addColorStop(0, "rgba(255, 248, 232, 0.98)");
    glow.addColorStop(0.22, "rgba(255, 236, 204, 0.55)");
    glow.addColorStop(1, "rgba(255, 236, 204, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, 54, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fffaf2";
    ctx.beginPath();
    ctx.arc(x, y, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  return canvasTexture(canvas, anisotropy);
}

function washMap(anisotropy: number) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvasTexture(canvas, anisotropy);
  const gradient = ctx.createRadialGradient(256, 132, 12, 256, 200, 250);
  gradient.addColorStop(0, "rgba(255, 246, 230, 0.62)");
  gradient.addColorStop(0.42, "rgba(255, 244, 226, 0.2)");
  gradient.addColorStop(1, "rgba(255, 244, 226, 0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 512, 512);
  const texture = canvasTexture(canvas, anisotropy);
  texture.premultiplyAlpha = false;
  return texture;
}

function shadowMap(anisotropy: number) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvasTexture(canvas, anisotropy);
  const gradient = ctx.createRadialGradient(128, 128, 8, 128, 128, 124);
  gradient.addColorStop(0, "rgba(24, 20, 16, 0.32)");
  gradient.addColorStop(0.5, "rgba(24, 20, 16, 0.12)");
  gradient.addColorStop(1, "rgba(24, 20, 16, 0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 256, 256);
  const texture = canvasTexture(canvas, anisotropy);
  texture.premultiplyAlpha = false;
  return texture;
}

export async function createWorkRoom(
  canvas: HTMLCanvasElement,
  pieces: RoomPiece[],
  photosWord: string,
  hooks: {
    onReady: () => void;
    onFail: () => void;
    onFocus: (focused: boolean) => void;
    onOpen: (index: number) => void;
    placePill: (x: number | null, y: number | null, interactive: boolean) => void;
  },
  life: { dead: boolean },
): Promise<WorkRoomApi | null> {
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
  await Promise.race([
    Promise.all([readFonts(), ...loads]),
    new Promise((resolve) => window.setTimeout(resolve, 7000)),
  ]);
  if (life.dead) return null;

  const fonts = await readFonts().catch(() => ({ sans: "sans-serif", mono: "monospace" }));
  if (life.dead) return null;

  await new Promise((resolve) => requestAnimationFrame(() => resolve(null)));
  if (life.dead) return null;

  let renderer: THREE.WebGLRenderer | null = null;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: "high-performance",
    });
  } catch {
    renderer = null;
  }
  if (!renderer?.getContext()) {
    hooks.onFail();
    return null;
  }

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.setClearColor(WALL, 1);
  const anisotropy = renderer.capabilities.getMaxAnisotropy();

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(WALL);
  scene.fog = new THREE.Fog(WALL, 24, 54);

  const camera = new THREE.PerspectiveCamera(56, 1, 0.05, 100);
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();

  const track = (mesh: THREE.Mesh) => {
    geometries.add(mesh.geometry);
    const list = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const material of list) {
      materials.add(material);
      const map = (material as THREE.MeshBasicMaterial).map;
      if (map) textures.add(map);
    }
    return mesh;
  };

  const band = (radius: number, y: number, height: number, color: number, side: THREE.Side) => {
    const mesh = track(
      new THREE.Mesh(
        new THREE.CylinderGeometry(radius, radius, height, 160, 1, true),
        new THREE.MeshBasicMaterial({ color, side }),
      ),
    );
    mesh.position.y = y;
    scene.add(mesh);
  };

  const outerWall = track(
    new THREE.Mesh(
      new THREE.CylinderGeometry(R, R, 6.2, 180, 1, true),
      new THREE.MeshBasicMaterial({ map: plasterMap(anisotropy), side: THREE.BackSide }),
    ),
  );
  outerWall.position.y = 3.1;
  scene.add(outerWall);

  const innerWall = track(
    new THREE.Mesh(
      new THREE.CylinderGeometry(RIN, RIN, 6.2, 140, 1, true),
      new THREE.MeshBasicMaterial({ map: plasterMap(anisotropy), side: THREE.FrontSide }),
    ),
  );
  innerWall.position.y = 3.1;
  scene.add(innerWall);

  band(R - 0.015, 0.045, 0.07, 0x2c2824, THREE.BackSide);
  band(RIN + 0.015, 0.045, 0.07, 0x2c2824, THREE.FrontSide);
  band(R - 0.02, 6.12, 0.06, 0xd9d3c8, THREE.BackSide);
  band(RIN + 0.02, 6.12, 0.06, 0xd9d3c8, THREE.FrontSide);

  const floor = track(
    new THREE.Mesh(
      new THREE.CircleGeometry(R, 220),
      new THREE.MeshBasicMaterial({ map: galleryFloor(anisotropy), fog: false }),
    ),
  );
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);

  const court = track(
    new THREE.Mesh(
      new THREE.CircleGeometry(RIN - 0.08, 140),
      new THREE.MeshBasicMaterial({ color: 0xd4cdc3, fog: false }),
    ),
  );
  court.rotation.x = -Math.PI / 2;
  court.position.y = 0.004;
  scene.add(court);

  const inlay = (radius: number) => {
    const ring = track(
      new THREE.Mesh(
        new THREE.RingGeometry(radius - 0.014, radius + 0.014, 256),
        new THREE.MeshBasicMaterial({ color: 0xc6b496, side: THREE.DoubleSide, fog: false }),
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
  ceiling.position.y = 6.2;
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
      drawPlaque(piece.title, piece.category, piece.count, photosWord, fonts.sans, fonts.mono),
      anisotropy,
    );
    texture.premultiplyAlpha = false;
    return texture;
  });
  coverTextures.forEach((texture) => textures.add(texture));
  labelTextures.forEach((texture) => textures.add(texture));

  const frameMaterial = new THREE.MeshBasicMaterial({ color: 0x141210, fog: false });
  const lipMaterial = new THREE.MeshBasicMaterial({ color: 0xc6b496, fog: false });
  const matMaterial = new THREE.MeshBasicMaterial({ color: 0xf7f4ee, fog: false });
  const lampMaterial = new THREE.MeshBasicMaterial({ color: 0xc6b496, fog: false });
  const washMaterial = new THREE.MeshBasicMaterial({
    map: washMap(anisotropy),
    transparent: true,
    depthWrite: false,
    fog: false,
  });
  const shadowMaterial = new THREE.MeshBasicMaterial({
    map: shadowMap(anisotropy),
    transparent: true,
    depthWrite: false,
    fog: false,
  });
  for (const material of [frameMaterial, lipMaterial, matMaterial, lampMaterial, washMaterial, shadowMaterial]) {
    materials.add(material);
    if (material.map) textures.add(material.map);
  }

  const pickables: THREE.Object3D[] = [];
  const prints = new Map<string, THREE.Object3D>();

  const hang = (slot: Slot, radius: number, rotation: number) => {
    const { w, h } = sizes[slot.piece];
    const outerW = w + (MAT + FRAME) * 2;
    const outerH = h + (MAT + FRAME) * 2;
    const matW = w + MAT * 2;
    const matH = h + MAT * 2;
    const plaqueW = Math.min(Math.max(w, 0.78), 1.22);
    const plaqueH = plaqueW * (280 / 1024);

    const group = new THREE.Group();
    group.position.set(Math.cos(slot.angle) * radius, 0, Math.sin(slot.angle) * radius);
    group.rotation.y = rotation;

    const wash = track(
      new THREE.Mesh(new THREE.PlaneGeometry(outerW * 1.65, outerH * 1.7), washMaterial),
    );
    wash.position.set(0, PY + outerH * 0.16, 0.004);
    group.add(wash);

    const shadow = track(
      new THREE.Mesh(new THREE.PlaneGeometry(outerW * 0.86, 0.16), shadowMaterial),
    );
    shadow.position.set(0.02, PY - outerH / 2 - 0.04, 0.008);
    group.add(shadow);

    const back = track(
      new THREE.Mesh(new THREE.BoxGeometry(outerW - 0.01, outerH - 0.01, 0.036), frameMaterial),
    );
    back.position.set(0, PY, 0.028);
    back.userData = slot;
    group.add(back);
    pickables.push(back);

    const mould = (width: number, height: number, x: number, y: number, material: THREE.Material, z: number) => {
      const mesh = track(new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.016), material));
      mesh.position.set(x, y, z);
      mesh.userData = slot;
      group.add(mesh);
      pickables.push(mesh);
    };
    const halfW = outerW / 2;
    const halfH = outerH / 2;
    mould(outerW, FRAME, 0, PY + halfH - FRAME / 2, frameMaterial, 0.058);
    mould(outerW, FRAME, 0, PY - halfH + FRAME / 2, frameMaterial, 0.058);
    mould(FRAME, outerH - FRAME * 2, -halfW + FRAME / 2, PY, frameMaterial, 0.058);
    mould(FRAME, outerH - FRAME * 2, halfW - FRAME / 2, PY, frameMaterial, 0.058);
    const openW = outerW - FRAME * 2;
    const openH = outerH - FRAME * 2;
    mould(openW, BRASS, 0, PY + openH / 2 - BRASS / 2, lipMaterial, 0.081);
    mould(openW, BRASS, 0, PY - openH / 2 + BRASS / 2, lipMaterial, 0.081);
    mould(BRASS, openH - BRASS * 2, -openW / 2 + BRASS / 2, PY, lipMaterial, 0.081);
    mould(BRASS, openH - BRASS * 2, openW / 2 - BRASS / 2, PY, lipMaterial, 0.081);

    const mat = track(new THREE.Mesh(new THREE.PlaneGeometry(matW, matH), matMaterial));
    mat.position.set(0, PY, 0.078);
    mat.userData = slot;
    group.add(mat);
    pickables.push(mat);

    const print = track(
      new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({ map: coverTextures[slot.piece], fog: false }),
      ),
    );
    print.position.set(0, PY, 0.084);
    print.userData = slot;
    group.add(print);
    pickables.push(print);
    prints.set(slotKey(slot), print);

    const lamp = track(
      new THREE.Mesh(
        new THREE.BoxGeometry(Math.min(w * 0.5, 0.7), 0.022, 0.04),
        lampMaterial,
      ),
    );
    lamp.position.set(0, PY + outerH / 2 + 0.028, 0.055);
    group.add(lamp);

    const label = track(
      new THREE.Mesh(
        new THREE.PlaneGeometry(plaqueW, plaqueH),
        new THREE.MeshBasicMaterial({
          map: labelTextures[slot.piece],
          transparent: true,
          depthWrite: false,
          fog: false,
        }),
      ),
    );
    label.position.set(0, PY - outerH / 2 - 0.04 - plaqueH / 2, 0.03);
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
      return { th, r: R - (near ? 5.2 : 4.26), yaw: Math.PI / 2, y: PY - (near ? 1.05 : 0.52), pitch: 0 };
    }
    return { th, r: RIN + (near ? 5.2 : 4.26), yaw: -Math.PI / 2, y: PY - (near ? 1.05 : 0.52), pitch: 0 };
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
      dur: reduced ? 0 : kind === "intro" ? 1400 : 950,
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
    hooks.placePill(null, null, false);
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
      hooks.placePill(null, null, false);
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
        hooks.placePill(null, null, true);
        return;
      }
      const rect = canvas.getBoundingClientRect();
      hooks.placePill(
        rect.left + (projected.x * 0.5 + 0.5) * rect.width,
        rect.top + (-projected.y * 0.5 + 0.5) * rect.height,
        true,
      );
      return;
    }
    hooks.placePill(clientX ?? null, clientY ?? null, false);
  };

  const update = (dt: number, now: number) => {
    if (glide) {
      const t = glide.dur <= 0 ? 1 : Math.min(1, (now - glide.t0) / glide.dur);
      const travel = glide.kind === "intro" ? easeOutExpo(t) : easeOutQuart(t);
      const turn = glide.kind === "intro" ? easeOutExpo(t) : easeOutQuad(t);
      const settle = glide.kind === "intro" ? easeOutExpo(t) : easeOutCubic(t);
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
      const k = reduced ? 1 : 1 - Math.exp(-dt / 0.36);
      pose.th += (targetTh - pose.th) * k;
      const next = walkPose(pose.th);
      pose.r += (next.r - pose.r) * k;
      pose.yaw += (next.yaw - pose.yaw) * k;
      pose.y += (next.y - pose.y) * k;
      pose.pitch += (next.pitch - pose.pitch) * k;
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
    if (glide) glide = null;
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
      hooks.placePill(event.clientX, event.clientY, false);
    } else if (aim !== "focus" || glide) {
      hooks.placePill(null, null, false);
    }
  };

  const onWheel = (event: WheelEvent) => {
    if (!active) return;
    event.preventDefault();
    if (aim === "focus") {
      stepBack();
      return;
    }
    if (glide) glide = null;
    let delta = event.deltaY;
    if (event.deltaMode === 1) delta *= 33;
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

  const begin = walkPose(offset());
  pose = reduced ? begin : { ...begin, th: begin.th + 0.16, r: begin.r - 0.35 };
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
      renderer.forceContextLoss();
    },
    setActive(on: boolean) {
      active = on;
      if (!on) {
        hooks.placePill(null, null, false);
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
