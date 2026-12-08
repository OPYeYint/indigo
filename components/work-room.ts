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
const PW = 1.36;
const PH = 1.36 * (763 / 567);
const PY = 1.95;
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

function optimizedSrc(src: string) {
  return `/_next/image?url=${encodeURIComponent(src)}&w=1080&q=75`;
}

function paintCover(image: HTMLImageElement | null, title: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 768;
  canvas.height = Math.round(768 * (PH / PW));
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  ctx.fillStyle = "#f2f2f2";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  if (!image) {
    ctx.fillStyle = "#2e0094";
    ctx.font = "600 42px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(title, canvas.width / 2, canvas.height / 2, canvas.width - 80);
    return canvas;
  }
  const maxW = canvas.width * 0.9;
  const maxH = canvas.height * 0.9;
  const ratio = image.naturalWidth / image.naturalHeight || 1;
  let dw = maxW;
  let dh = dw / ratio;
  if (dh > maxH) {
    dh = maxH;
    dw = dh * ratio;
  }
  ctx.drawImage(image, (canvas.width - dw) / 2, (canvas.height - dh) / 2, dw, dh);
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

function drawLabel(
  title: string,
  category: string,
  count: number,
  photos: string,
  sans: string,
  mono: string,
) {
  const canvas = document.createElement("canvas");
  canvas.width = 1280;
  canvas.height = 420;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.textBaseline = "middle";
  ctx.fillStyle = "rgba(46, 0, 148, 0.72)";
  fitText(ctx, category.toUpperCase(), 1200, 48, 28, mono, "500");
  ctx.fillText(category.toUpperCase(), 36, 78);
  ctx.fillStyle = "#2e0094";
  fitText(ctx, title, 1200, 88, 36, sans, "600");
  ctx.fillText(title, 36, 200);
  ctx.fillStyle = "rgba(46, 0, 148, 0.72)";
  const meta = `${count} ${photos.toUpperCase()}`;
  fitText(ctx, meta, 1200, 40, 24, mono, "400");
  ctx.fillText(meta, 36, 330);
  return canvas;
}

function canvasTexture(canvas: HTMLCanvasElement, anisotropy: number) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = anisotropy;
  texture.needsUpdate = true;
  return texture;
}

function verticalMap(stops: [number, string][], anisotropy: number) {
  const canvas = document.createElement("canvas");
  canvas.width = 4;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvasTexture(canvas, anisotropy);
  const gradient = ctx.createLinearGradient(0, 0, 0, 256);
  for (const [stop, color] of stops) gradient.addColorStop(stop, color);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 4, 256);
  return canvasTexture(canvas, anisotropy);
}

function floorMap(anisotropy: number) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvasTexture(canvas, anisotropy);
  const inner = 512 * (RIN / R);
  const gradient = ctx.createRadialGradient(512, 512, inner, 512, 512, 512);
  gradient.addColorStop(0, "#d9d3ee");
  gradient.addColorStop(0.55, "#ece8f6");
  gradient.addColorStop(1, "#f7f6fb");
  ctx.fillStyle = "#ece8f6";
  ctx.fillRect(0, 0, 1024, 1024);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 1024, 1024);
  return canvasTexture(canvas, anisotropy);
}

function radialMap(inner: string, innerStop: number, outer: string, anisotropy: number) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvasTexture(canvas, anisotropy);
  const gradient = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  gradient.addColorStop(0, inner);
  gradient.addColorStop(innerStop, inner);
  gradient.addColorStop(1, outer);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 256, 256);
  return canvasTexture(canvas, anisotropy);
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
    new Promise((resolve) => window.setTimeout(resolve, 4000)),
  ]);
  if (life.dead) return null;

  const fonts = await readFonts().catch(() => ({ sans: "sans-serif", mono: "monospace" }));
  if (life.dead) return null;

  await new Promise((resolve) => requestAnimationFrame(() => resolve(null)));
  if (life.dead) return null;

  let renderer: THREE.WebGLRenderer | null = null;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  } catch {
    renderer = null;
  }
  if (!renderer?.getContext()) {
    hooks.onFail();
    return null;
  }

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.setClearColor(0xffffff, 1);
  const anisotropy = renderer.capabilities.getMaxAnisotropy();

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xffffff);
  scene.fog = new THREE.Fog(0xffffff, 10, 46);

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

  const outerWall = track(
    new THREE.Mesh(
      new THREE.CylinderGeometry(R, R, 6.2, 160, 1, true),
      new THREE.MeshBasicMaterial({
        map: verticalMap(
          [
            [0, "#e6e1f4"],
            [0.2, "#f7f6fb"],
            [0.6, "#ffffff"],
            [0.86, "#f2f2f2"],
            [1, "#ddd6f0"],
          ],
          anisotropy,
        ),
        side: THREE.BackSide,
      }),
    ),
  );
  outerWall.position.y = 3.1;
  scene.add(outerWall);

  const innerWall = track(
    new THREE.Mesh(
      new THREE.CylinderGeometry(RIN, RIN, 6.2, 120, 1, true),
      new THREE.MeshBasicMaterial({
        map: verticalMap(
          [
            [0, "#ece8f7"],
            [0.3, "#fbfbfe"],
            [0.8, "#ffffff"],
            [1, "#e3def3"],
          ],
          anisotropy,
        ),
        side: THREE.FrontSide,
      }),
    ),
  );
  innerWall.position.y = 3.1;
  scene.add(innerWall);

  const floor = track(
    new THREE.Mesh(
      new THREE.CircleGeometry(R, 160),
      new THREE.MeshBasicMaterial({ map: floorMap(anisotropy) }),
    ),
  );
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);

  const ceiling = track(
    new THREE.Mesh(
      new THREE.CircleGeometry(R, 160),
      new THREE.MeshBasicMaterial({ color: 0xf7f6fb, side: THREE.BackSide }),
    ),
  );
  ceiling.rotation.x = -Math.PI / 2;
  ceiling.position.y = 6.2;
  scene.add(ceiling);

  const coverTextures = pieces.map((piece, index) =>
    canvasTexture(paintCover(covers[index], piece.title), anisotropy),
  );
  const labelTextures = pieces.map((piece) =>
    canvasTexture(
      drawLabel(piece.title, piece.category, piece.count, photosWord, fonts.sans, fonts.mono),
      anisotropy,
    ),
  );
  coverTextures.forEach((texture) => textures.add(texture));
  labelTextures.forEach((texture) => textures.add(texture));

  const frameMaterial = new THREE.MeshBasicMaterial({ color: 0x2e0094 });
  materials.add(frameMaterial);
  const haloMaterial = new THREE.MeshBasicMaterial({
    map: radialMap("rgba(255,255,255,0.95)", 0.35, "rgba(255,255,255,0)", anisotropy),
    transparent: true,
    depthWrite: false,
  });
  materials.add(haloMaterial);
  if (haloMaterial.map) textures.add(haloMaterial.map);
  const shadowMaterial = new THREE.MeshBasicMaterial({
    map: radialMap("rgba(46,0,148,0.22)", 0.25, "rgba(46,0,148,0)", anisotropy),
    transparent: true,
    depthWrite: false,
  });
  materials.add(shadowMaterial);
  if (shadowMaterial.map) textures.add(shadowMaterial.map);

  const printGeo = new THREE.PlaneGeometry(PW, PH);
  const frameGeo = new THREE.BoxGeometry(PW + 0.07, PH + 0.07, 0.06);
  const haloGeo = new THREE.PlaneGeometry(PW * 2.1, PH * 1.75);
  const shadowGeo = new THREE.PlaneGeometry(PW * 1.25, PH * 1.18);
  const labelW = PW;
  const labelH = PW * (420 / 1280);
  const labelGeo = new THREE.PlaneGeometry(labelW, labelH);
  geometries.add(printGeo);
  geometries.add(frameGeo);
  geometries.add(haloGeo);
  geometries.add(shadowGeo);
  geometries.add(labelGeo);

  const pickables: THREE.Object3D[] = [];
  const prints = new Map<string, THREE.Object3D>();

  const hang = (slot: Slot, radius: number, rotation: number) => {
    const group = new THREE.Group();
    group.position.set(Math.cos(slot.angle) * radius, 0, Math.sin(slot.angle) * radius);
    group.rotation.y = rotation;

    const halo = new THREE.Mesh(haloGeo, haloMaterial);
    halo.position.set(0, PY + 0.05, 0.005);
    group.add(halo);

    const shadow = new THREE.Mesh(shadowGeo, shadowMaterial);
    shadow.position.set(0.05, PY - 0.06, 0.01);
    group.add(shadow);

    const frame = new THREE.Mesh(frameGeo, frameMaterial);
    frame.position.set(0, PY, 0.045);
    frame.userData = slot;
    group.add(frame);
    pickables.push(frame);

    const printMaterial = new THREE.MeshBasicMaterial({ map: coverTextures[slot.piece] });
    materials.add(printMaterial);
    const print = new THREE.Mesh(printGeo, printMaterial);
    print.position.set(0, PY, 0.077);
    print.userData = slot;
    group.add(print);
    pickables.push(print);
    prints.set(slotKey(slot), print);

    const labelMaterial = new THREE.MeshBasicMaterial({
      map: labelTextures[slot.piece],
      transparent: true,
      depthWrite: false,
    });
    materials.add(labelMaterial);
    const label = new THREE.Mesh(labelGeo, labelMaterial);
    label.position.set(0, PY - PH / 2 - 0.08 - labelH / 2, 0.02);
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
      projected.y -= PH * 0.05;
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
