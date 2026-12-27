const images = {};
let ready = false;

const FILES = {
  title: "assets/title.jpg",
  ending: "assets/ending.jpg",
  hearth: "assets/hearth.jpg",
  walk: "assets/walk.jpg",
  marsh: "assets/marsh.jpg",
  archive: "assets/archive.jpg",
  veil: "assets/veil.jpg",
  sanctum: "assets/sanctum.jpg",
  "p-kaia": "assets/kaia.jpg",
  "p-mira": "assets/mira.jpg",
  "p-rowan": "assets/rowan.jpg",
  "p-sable": "assets/sable.jpg",
  "p-pell": "assets/pell.jpg",
  "p-nia": "assets/nia.jpg",
  "p-vesper": "assets/vesper.jpg",
  kaia: "assets/kaia-body.png",
  mira: "assets/mira-body.png",
  rowan: "assets/rowan-body.png",
  sable: "assets/sable-body.png",
  pell: "assets/pell-body.png",
  child: "assets/nia-body.png",
  nia: "assets/nia-body.png",
  vesper: "assets/vesper-body.png",
  warden: "assets/vesper-body.png",
  moth: "assets/moth.png",
  sprite: "assets/sprite.png",
  reed: "assets/reed.png",
  briar: "assets/briar.png",
  thorn: "assets/thorn.png",
  ink: "assets/ink.png",
  archivist: "assets/archivist.png",
  mite: "assets/mite.png",
  knight: "assets/knight.png",
};

const LIGHT = {
  dusk: {
    tint: [255, 196, 142], tintAmt: 0.24,
    shade: [58, 28, 24], rim: [255, 220, 164],
    shadow: "rgba(28, 12, 10, 0.82)", bounce: "rgba(255, 176, 104, 0.22)",
    keyX: 0.55, haze: "rgba(255, 176, 112, 0.12)", shaft: "rgba(255, 206, 140, 0.16)",
    fill: [255, 196, 118],
  },
  twilight: {
    tint: [188, 158, 214], tintAmt: 0.11,
    shade: [28, 16, 40], rim: [226, 198, 255],
    shadow: "rgba(12, 6, 22, 0.74)", bounce: "rgba(255, 176, 110, 0.14)",
    keyX: -0.35, haze: "rgba(150, 110, 180, 0.08)", shaft: "rgba(255, 196, 140, 0.10)",
    fill: [255, 196, 128],
  },
  moon: {
    tint: [156, 196, 210], tintAmt: 0.18,
    shade: [10, 26, 34], rim: [196, 232, 240],
    shadow: "rgba(4, 12, 18, 0.84)", bounce: "rgba(120, 190, 190, 0.18)",
    keyX: -0.2, haze: "rgba(90, 150, 168, 0.12)", shaft: "rgba(190, 220, 230, 0.14)",
    fill: [186, 230, 214],
  },
  indigo: {
    tint: [148, 138, 206], tintAmt: 0.11,
    shade: [14, 10, 34], rim: [210, 198, 255],
    shadow: "rgba(6, 4, 18, 0.76)", bounce: "rgba(160, 140, 230, 0.14)",
    keyX: 0.28, haze: "rgba(90, 70, 150, 0.09)", shaft: "rgba(180, 170, 255, 0.09)",
    fill: [198, 180, 255],
  },
  crystal: {
    tint: [126, 206, 214], tintAmt: 0.11,
    shade: [6, 26, 32], rim: [170, 242, 232],
    shadow: "rgba(2, 12, 16, 0.76)", bounce: "rgba(80, 210, 200, 0.14)",
    keyX: 0.12, haze: "rgba(50, 170, 180, 0.08)", shaft: "rgba(140, 240, 230, 0.10)",
    fill: [120, 234, 220],
  },
  eclipse: {
    tint: [214, 118, 104], tintAmt: 0.18,
    shade: [34, 6, 12], rim: [255, 154, 118],
    shadow: "rgba(14, 2, 6, 0.86)", bounce: "rgba(220, 70, 60, 0.20)",
    keyX: 0.42, haze: "rgba(160, 36, 48, 0.14)", shaft: "rgba(255, 90, 70, 0.16)",
    fill: [255, 128, 92],
  },
};

const LANTERNS = {
  hearth: [
    [92, 428], [168, 462], [248, 448], [286, 488],
    [322, 456], [508, 542], [574, 612], [612, 688],
    [118, 808], [214, 888], [268, 1088], [392, 1018],
    [536, 1174], [608, 986], [86, 742],
  ],
  walk: [
    [168, 878], [352, 832], [508, 858], [598, 748],
    [622, 996], [540, 1046],
  ],
  marsh: [
    [232, 150], [318, 796], [304, 1068],
  ],
  archive: [
    [210, 1040], [520, 1020], [360, 900],
  ],
  veil: [
    [180, 980], [500, 960], [340, 820],
  ],
  sanctum: [
    [180, 760], [540, 760], [360, 700],
  ],
};

const AIRBORNE = new Set(["moth", "sprite", "reed", "ink"]);

const scratch = typeof document !== "undefined" ? document.createElement("canvas") : null;
const sctx = scratch ? scratch.getContext("2d", { willReadFrequently: true }) : null;
const softScratch = typeof document !== "undefined" ? document.createElement("canvas") : null;
const softCtx = softScratch ? softScratch.getContext("2d") : null;
const sceneScratch = typeof document !== "undefined" ? document.createElement("canvas") : null;
const sceneCtx = sceneScratch ? sceneScratch.getContext("2d") : null;
const maskScratch = typeof document !== "undefined" ? document.createElement("canvas") : null;
const maskCtx = maskScratch ? maskScratch.getContext("2d") : null;
let frameCopy = null;
let grainTile = null;
let viewDpr = 1;
const paintCache = new Map();
const shadowCache = new Map();
let litScratch = null;
let litCtx = null;
let bloomTick = 0;
let bloomReady = false;
let combatShot = null;
let fgScratch = null;
let fgCtx = null;

function cleanSprite(img) {
  const c = document.createElement("canvas");
  c.width = img.naturalWidth || img.width;
  c.height = img.naturalHeight || img.height;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(img, 0, 0);
  const pic = ctx.getImageData(0, 0, c.width, c.height);
  const d = pic.data;
  const src = new Uint8ClampedArray(d);
  const w = c.width;
  const h = c.height;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const a = src[i + 3];
      if (a === 0) continue;
      if (a < 18) {
        d[i + 3] = 0;
        continue;
      }
      if (a < 248) {
        let r = 0;
        let g = 0;
        let b = 0;
        let n = 0;
        for (let oy = -2; oy <= 2; oy++) {
          for (let ox = -2; ox <= 2; ox++) {
            const nx = x + ox;
            const ny = y + oy;
            if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
            const j = (ny * w + nx) * 4;
            if (src[j + 3] > 240) {
              r += src[j];
              g += src[j + 1];
              b += src[j + 2];
              n++;
            }
          }
        }
        if (n) {
          d[i] = r / n;
          d[i + 1] = g / n;
          d[i + 2] = b / n;
        }
      }
    }
  }
  ctx.putImageData(pic, 0, 0);
  return c;
}

export function loadArt() {
  const jobs = Object.entries(FILES).map(([key, src]) => new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      images[key] = src.endsWith(".png") ? cleanSprite(img) : img;
      resolve();
    };
    img.onerror = () => resolve();
    img.src = src;
  }));
  return Promise.all(jobs).then(() => { ready = true; });
}

export function artReady() { return ready; }

export function resizeCanvas(canvas, dprCap = 2) {
  const dpr = Math.min(window.devicePixelRatio || 1, dprCap);
  const w = canvas.clientWidth || canvas.parentElement.clientWidth;
  const h = canvas.clientHeight || canvas.parentElement.clientHeight;
  canvas.width = Math.max(1, Math.floor(w * dpr));
  canvas.height = Math.max(1, Math.floor(h * dpr));
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  viewDpr = dpr;
  return { ctx, w, h, dpr };
}

export function sceneMap(view, area) {
  const s = Math.max(view.w / area.w, view.h / area.h);
  return {
    s,
    ox: (view.w - area.w * s) / 2,
    oy: (view.h - area.h * s) / 2,
  };
}

export function toScreen(map, x, y) {
  return { x: map.ox + x * map.s, y: map.oy + y * map.s };
}

export function toWorld(map, x, y) {
  return { x: (x - map.ox) / map.s, y: (y - map.oy) / map.s };
}

function cover(ctx, img, w, h) {
  if (!img) {
    ctx.fillStyle = "#1a1024";
    ctx.fillRect(0, 0, w, h);
    return;
  }
  const s = Math.max(w / img.width, h / img.height);
  const dw = img.width * s;
  const dh = img.height * s;
  ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
}

const COMBAT_FOCUS = {
  walk: { x: 0.62, y: 0.78, zoom: 1.46 },
  marsh: { x: 0.50, y: 0.78, zoom: 1.38 },
  archive: { x: 0.52, y: 0.82, zoom: 1.42 },
  veil: { x: 0.48, y: 0.80, zoom: 1.40 },
  sanctum: { x: 0.50, y: 0.74, zoom: 1.22 },
  hearth: { x: 0.50, y: 0.62, zoom: 1.24 },
};

function drawCombatBackdrop(ctx, img, w, h, areaId) {
  if (!img) {
    ctx.fillStyle = "#1a1024";
    ctx.fillRect(0, 0, w, h);
    combatShot = null;
    return;
  }
  const focus = COMBAT_FOCUS[areaId] || { x: 0.5, y: 0.74, zoom: 1.36 };
  const s = Math.max(w / img.width, h / img.height) * focus.zoom;
  const dw = img.width * s;
  const dh = img.height * s;
  let x = w * 0.5 - focus.x * dw;
  let y = h * 0.52 - focus.y * dh;
  x = Math.min(0, Math.max(w - dw, x));
  y = Math.min(0, Math.max(h - dh, y));
  ctx.drawImage(img, x, y, dw, dh);
  combatShot = { img, x, y, dw, dh, w, h };
}

function drawCombatForeground(ctx, footY, areaId, time) {
  if (!combatShot) return;
  const { img, x, y, dw, dh, w, h } = combatShot;
  const dpr = viewDpr || 1;
  const pw = Math.max(1, Math.floor(w * dpr));
  const ph = Math.max(1, Math.floor(h * dpr));
  if (!fgScratch) {
    fgScratch = document.createElement("canvas");
    fgCtx = fgScratch.getContext("2d");
  }
  if (fgScratch.width !== pw) fgScratch.width = pw;
  if (fgScratch.height !== ph) fgScratch.height = ph;
  fgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  fgCtx.clearRect(0, 0, w, h);
  fgCtx.drawImage(img, x, y, dw, dh);
  fgCtx.globalCompositeOperation = "destination-in";
  const sole = footY || h * 0.66;
  const mask = fgCtx.createLinearGradient(0, sole + 10, 0, sole + 36);
  mask.addColorStop(0, "rgba(0,0,0,0)");
  mask.addColorStop(0.45, "rgba(0,0,0,0.28)");
  mask.addColorStop(1, "rgba(0,0,0,0.72)");
  fgCtx.fillStyle = mask;
  fgCtx.fillRect(0, 0, w, h);
  fgCtx.globalCompositeOperation = "source-over";
  ctx.drawImage(fgScratch, 0, 0, w, h);
  if (areaId === "marsh") drawMarshForeground(ctx, w, h, sole, time);
}

function drawMarshForeground(ctx, w, h, footY, time) {
  ctx.save();
  ctx.lineCap = "round";
  const reeds = [
    [0.04, 0.92, 0.18, -18],
    [0.10, 1.02, 0.28, 10],
    [0.16, 0.96, 0.16, -8],
    [0.86, 0.98, 0.24, 14],
    [0.93, 1.04, 0.30, -12],
    [0.98, 0.94, 0.18, 8],
  ];
  reeds.forEach(([nx, ny, tall, sway], i) => {
    const x = w * nx;
    const base = Math.max(footY + 18, h * ny);
    const tip = base - h * tall;
    const bend = Math.sin(time * 1.3 + i) * 7 + sway;
    ctx.strokeStyle = i % 2 ? "rgba(18, 42, 36, 0.78)" : "rgba(28, 58, 46, 0.70)";
    ctx.lineWidth = 2.2 + (i % 3);
    ctx.beginPath();
    ctx.moveTo(x, base);
    ctx.quadraticCurveTo(x + bend, (base + tip) * 0.5, x + bend * 1.4, tip);
    ctx.stroke();
  });
  ctx.restore();
}

function glow(ctx, x, y, r, color, a = 0.5) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.save();
  ctx.globalAlpha = a;
  ctx.globalCompositeOperation = "lighter";
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function moodOf(mood) {
  return LIGHT[mood] || LIGHT.dusk;
}

function lanternFlicker(time, i) {
  return 0.78 + Math.sin(time * 6.4 + i * 1.7) * 0.12 + Math.sin(time * 13.2 + i) * 0.05;
}

export function drawLanternField(ctx, map, areaId, time, mood, strength = 1) {
  const spots = LANTERNS[areaId] || [];
  const L = moodOf(mood);
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  spots.forEach(([x, y], i) => {
    const p = toScreen(map, x, y);
    const flick = lanternFlicker(time, i);
    const r = (areaId === "marsh" ? 64 : 104) * map.s * (0.94 + flick * 0.10);
    const g = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, r);
    g.addColorStop(0, `rgba(${L.fill[0]}, ${L.fill[1]}, ${L.fill[2]}, ${0.36 * flick * strength})`);
    g.addColorStop(0.40, `rgba(${L.fill[0]}, ${L.fill[1]}, ${L.fill[2]}, ${0.14 * flick * strength})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

export function drawLanternPool(ctx, x, y, time, mood, radius = 128) {
  const L = moodOf(mood);
  const flick = lanternFlicker(time, 3);
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  const reach = radius * 1.35;
  const g = ctx.createRadialGradient(x, y + 10, 18, x, y + 22, reach);
  g.addColorStop(0, `rgba(${L.fill[0]}, ${L.fill[1]}, ${L.fill[2]}, ${0.14 * flick})`);
  g.addColorStop(0.55, `rgba(${L.fill[0]}, ${L.fill[1]}, ${L.fill[2]}, ${0.06 * flick})`);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(x, y + 22, reach * 0.92, reach * 0.28, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawGroundLight(ctx, x, y, time, mood, radius = 92) {
  drawLanternPool(ctx, x, y, time, mood, radius);
}

export function drawHeldLantern(ctx, x, y, face, time, mood) {
  const L = moodOf(mood);
  const flick = lanternFlicker(time, 1);
  const lx = x + 18 * (face < 0 ? -1 : 1);
  const ly = y - 34;
  glow(ctx, lx, ly, 36 + flick * 5, `rgba(${L.fill[0]}, ${L.fill[1]}, ${L.fill[2]}, 0.9)`, 0.24 * flick);
  glow(ctx, lx, ly, 11, "rgba(255, 236, 196, 0.96)", 0.28 * flick);
}

function nearestLantern(map, areaId, x, y) {
  const spots = LANTERNS[areaId] || [];
  let best = null;
  let bestD = 1e9;
  for (const [lx, ly] of spots) {
    const p = toScreen(map, lx, ly);
    const d = Math.hypot(p.x - x, p.y - y);
    if (d < bestD) {
      bestD = d;
      best = p;
    }
  }
  return best ? { ...best, dist: bestD } : null;
}

function sampleScene(ctx, cx, cy, w, h) {
  const canvas = ctx.canvas;
  const dpr = viewDpr || 1;
  const pad = 12;
  const sw = w + pad * 2;
  const sh = h + pad * 2;
  const dw = Math.max(2, Math.ceil(sw));
  const dh = Math.max(2, Math.ceil(sh));
  if (sceneScratch.width !== dw) sceneScratch.width = dw;
  if (sceneScratch.height !== dh) sceneScratch.height = dh;
  sceneCtx.setTransform(1, 0, 0, 1, 0, 0);
  sceneCtx.clearRect(0, 0, dw, dh);
  const x0 = cx - w / 2 - pad;
  const y0 = cy - h - pad;
  sceneCtx.drawImage(canvas, x0 * dpr, y0 * dpr, sw * dpr, sh * dpr, 0, 0, dw, dh);
  return { pad, dw, dh };
}

function sceneWash(scene) {
  if (!scene) return null;
  if (maskScratch.width !== 8) maskScratch.width = 8;
  if (maskScratch.height !== 8) maskScratch.height = 8;
  maskCtx.setTransform(1, 0, 0, 1, 0, 0);
  maskCtx.clearRect(0, 0, 8, 8);
  maskCtx.drawImage(sceneScratch, 0, 0, scene.dw, scene.dh, 0, 0, 8, 8);
  const pix = maskCtx.getImageData(1, 5, 6, 2).data;
  let r = 0;
  let g = 0;
  let b = 0;
  let n = 0;
  for (let i = 0; i < pix.length; i += 4) {
    r += pix[i];
    g += pix[i + 1];
    b += pix[i + 2];
    n++;
  }
  return n ? [Math.round(r / n), Math.round(g / n), Math.round(b / n)] : null;
}

function alphaAt(alpha, cw, ch, x, y) {
  if (x < 0 || y < 0 || x >= cw || y >= ch) return 0;
  return alpha[y * cw + x];
}

function remember(cache, key, canvas) {
  if (cache.size > 96) cache.clear();
  cache.set(key, canvas);
  return canvas;
}

function sealFringe(canvas) {
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const pic = ctx.getImageData(0, 0, w, h);
  const d = pic.data;
  const src = new Uint8ClampedArray(d);
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = (y * w + x) * 4;
      const a = src[i + 3];
      if (a < 8) {
        d[i + 3] = 0;
        continue;
      }
      const fringe = a < 250
        || src[((y - 1) * w + x) * 4 + 3] < 24
        || src[((y + 1) * w + x) * 4 + 3] < 24
        || src[(y * w + x - 1) * 4 + 3] < 24
        || src[(y * w + x + 1) * 4 + 3] < 24;
      if (!fringe) continue;
      let r = 0;
      let g = 0;
      let b = 0;
      let n = 0;
      for (let oy = -2; oy <= 2; oy++) {
        for (let ox = -2; ox <= 2; ox++) {
          const nx = x + ox;
          const ny = y + oy;
          if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
          const j = (ny * w + nx) * 4;
          if (src[j + 3] < 230) continue;
          r += src[j];
          g += src[j + 1];
          b += src[j + 2];
          n++;
        }
      }
      if (!n) continue;
      const mix = a < 160 ? 0.72 : 0.28;
      d[i] = src[i] * (1 - mix) + (r / n) * mix;
      d[i + 1] = src[i + 1] * (1 - mix) + (g / n) * mix;
      d[i + 2] = src[i + 2] * (1 - mix) + (b / n) * mix;
      d[i + 3] = a;
    }
  }
  ctx.putImageData(pic, 0, 0);
}

function paintSprite(img, kind, w, h, mood, face, spirit) {
  const scale = Math.max(1, viewDpr || 1);
  const cssPad = 10;
  const pad = Math.round(cssPad * scale);
  const dw = Math.max(2, Math.round(w * scale));
  const dh = Math.max(2, Math.round(h * scale));
  const cw = dw + pad * 2;
  const ch = dh + pad * 2;
  const key = `${kind}|${cw}|${ch}|${mood}|${face < 0 ? -1 : 1}|${spirit ? 1 : 0}|${scale}`;
  const hit = paintCache.get(key);
  if (hit) return { pad: cssPad, cw, ch, canvas: hit, scale, drawW: cw / scale, drawH: ch / scale };

  const canvas = document.createElement("canvas");
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, pad, pad, dw, dh);

  const L = moodOf(mood);
  const keyX = face < 0 ? -L.keyX : L.keyX;
  const wash = L.tint;
  const pic = ctx.getImageData(0, 0, cw, ch);
  const d = pic.data;
  const srcA = new Uint8ClampedArray(cw * ch);
  for (let i = 0, p = 0; i < d.length; i += 4, p++) srcA[p] = d[i + 3];
  const grade = spirit ? (L.tintAmt || 0.16) * 0.62 : Math.min(0.32, (L.tintAmt || 0.16) * 1.22);

  const reach = Math.max(2, Math.round(2 * scale));
  const rimReach = Math.max(3, Math.round(3 * scale));
  for (let y = 0; y < ch; y++) {
    const ny = (y - pad) / Math.max(1, dh);
    for (let x = 0; x < cw; x++) {
      const i = (y * cw + x) * 4;
      const a = srcA[y * cw + x];
      if (a < 8) continue;
      let r = d[i];
      let g = d[i + 1];
      let b = d[i + 2];
      const nx = (x - pad) / Math.max(1, dw);
      const lit = keyX >= 0 ? nx : 1 - nx;
      const inner = a > 210
        && alphaAt(srcA, cw, ch, x - reach, y) > 80
        && alphaAt(srcA, cw, ch, x + reach, y) > 80
        && alphaAt(srcA, cw, ch, x, y - reach) > 80
        && alphaAt(srcA, cw, ch, x, y + reach) > 80;
      const rimEdge = inner && (
        alphaAt(srcA, cw, ch, x - rimReach, y) < 40
        || alphaAt(srcA, cw, ch, x + rimReach, y) < 40
        || alphaAt(srcA, cw, ch, x, y - rimReach) < 40
      );

      r *= (1 - grade) + (L.tint[0] / 255) * grade;
      g *= (1 - grade) + (L.tint[1] / 255) * grade;
      b *= (1 - grade) + (L.tint[2] / 255) * grade;

      const grey = r * 0.30 + g * 0.50 + b * 0.20;
      const sat = spirit ? 1.02 : 1.04;
      r = grey + (r - grey) * sat;
      g = grey + (g - grey) * sat;
      b = grey + (b - grey) * sat;

      const shadeAmt = (1 - lit) * (spirit ? 0.14 : 0.28) + Math.max(0, ny - 0.58) * (spirit ? 0.06 : 0.16);
      const shadeMix = grey < 48 ? 0.46 : 0.68;
      r = r * (1 - shadeAmt) + L.shade[0] * shadeAmt * shadeMix;
      g = g * (1 - shadeAmt) + L.shade[1] * shadeAmt * shadeMix;
      b = b * (1 - shadeAmt) + L.shade[2] * shadeAmt * shadeMix;

      const keyLift = Math.max(0, lit - 0.40) * (spirit ? 0.10 : 0.16);
      r += (L.rim[0] - r) * keyLift * 0.34;
      g += (L.rim[1] - g) * keyLift * 0.34;
      b += (L.rim[2] - b) * keyLift * 0.34;

      if (rimEdge && lit > 0.58 && ny < 0.78) {
        const rim = (lit - 0.54) * 0.28;
        r += (L.rim[0] - r) * rim * 0.22;
        g += (L.rim[1] - g) * rim * 0.22;
        b += (L.rim[2] - b) * rim * 0.22;
      } else if (!inner) {
        const edgeMix = a < 190 ? 0.38 : 0.18;
        r = r * (1 - edgeMix) + wash[0] * edgeMix * 0.42 + r * edgeMix * 0.58;
        g = g * (1 - edgeMix) + wash[1] * edgeMix * 0.42 + g * edgeMix * 0.58;
        b = b * (1 - edgeMix) + wash[2] * edgeMix * 0.42 + b * edgeMix * 0.58;
      }

      const bounce = 0.03 + Math.max(0, ny - 0.50) * 0.08;
      r += (wash[0] - r) * bounce;
      g += (wash[1] - g) * bounce;
      b += (wash[2] - b) * bounce;

      const tooth = ((x * 17 + y * 31) % 11) - 5;
      r += tooth * 0.10;
      g += tooth * 0.08;
      b += tooth * 0.07;

      if (grey < 36) {
        r += (L.rim[0] - r) * 0.10;
        g += (L.rim[1] - g) * 0.08;
        b += (L.rim[2] - b) * 0.06;
      }

      if (spirit) {
        r += (L.fill[0] - r) * 0.08;
        g += (L.fill[1] - g) * 0.06;
        b += (L.fill[2] - b) * 0.04;
      }

      if (ny > 0.90 && !spirit) {
        const plant = (ny - 0.90) / 0.10;
        r *= 1 - plant * 0.26;
        g *= 1 - plant * 0.24;
        b *= 1 - plant * 0.20;
      }

      d[i] = r < 0 ? 0 : r > 255 ? 255 : r;
      d[i + 1] = g < 0 ? 0 : g > 255 ? 255 : g;
      d[i + 2] = b < 0 ? 0 : b > 255 ? 255 : b;
      d[i + 3] = a;
    }
  }
  ctx.putImageData(pic, 0, 0);
  sealFringe(canvas);
  remember(paintCache, key, canvas);
  return { pad: cssPad, cw, ch, canvas, scale, drawW: cw / scale, drawH: ch / scale };
}

function litSprite(painted, light, flash, flashColor, mood, wash) {
  const flashAmt = Math.max(0, Math.min(0.22, flash || 0));
  if ((!light || light.strength < 0.03) && flashAmt < 0.02 && !wash) return painted.canvas;
  if (!litScratch) {
    litScratch = document.createElement("canvas");
    litCtx = litScratch.getContext("2d");
  }
  if (litScratch.width !== painted.cw) litScratch.width = painted.cw;
  if (litScratch.height !== painted.ch) litScratch.height = painted.ch;
  litCtx.setTransform(1, 0, 0, 1, 0, 0);
  litCtx.globalCompositeOperation = "source-over";
  litCtx.globalAlpha = 1;
  litCtx.clearRect(0, 0, painted.cw, painted.ch);
  litCtx.drawImage(painted.canvas, 0, 0);
  const L = moodOf(mood);
  if (wash) {
    const washFill = litCtx.createLinearGradient(0, 0, 0, painted.ch);
    washFill.addColorStop(0, `rgba(${wash[0]}, ${wash[1]}, ${wash[2]}, 0.03)`);
    washFill.addColorStop(0.55, `rgba(${wash[0]}, ${wash[1]}, ${wash[2]}, 0.05)`);
    washFill.addColorStop(1, `rgba(${wash[0]}, ${wash[1]}, ${wash[2]}, 0.09)`);
    litCtx.globalCompositeOperation = "source-atop";
    litCtx.fillStyle = washFill;
    litCtx.fillRect(0, 0, painted.cw, painted.ch);
  }
  if (light && light.strength > 0.03) {
    const scale = painted.scale || 1;
    const lx = (painted.pad + light.x) * scale;
    const ly = (painted.pad + light.y) * scale;
    const reach = Math.max(painted.cw, painted.ch) * 0.70;
    const glowFill = litCtx.createRadialGradient(lx, ly, 2, lx, ly, reach);
    glowFill.addColorStop(0, `rgba(${L.fill[0]}, ${L.fill[1]}, ${L.fill[2]}, ${0.34 * light.strength})`);
    glowFill.addColorStop(0.48, `rgba(${L.fill[0]}, ${L.fill[1]}, ${L.fill[2]}, ${0.14 * light.strength})`);
    glowFill.addColorStop(1, "rgba(0,0,0,0)");
    litCtx.globalCompositeOperation = "source-atop";
    litCtx.fillStyle = glowFill;
    litCtx.fillRect(0, 0, painted.cw, painted.ch);
  }
  if (flashAmt > 0.02) {
    const rgb = flashColor && String(flashColor).includes("255, 150") ? "255, 176, 158" : "255, 230, 184";
    const hx = painted.cw * 0.52;
    const hy = painted.ch * 0.38;
    const hit = litCtx.createRadialGradient(hx, hy, 4, hx, hy, painted.ch * 0.50);
    hit.addColorStop(0, `rgba(${rgb}, ${0.08 + flashAmt * 0.28})`);
    hit.addColorStop(0.55, `rgba(${rgb}, ${flashAmt * 0.16})`);
    hit.addColorStop(1, "rgba(0,0,0,0)");
    litCtx.globalCompositeOperation = "source-atop";
    litCtx.fillStyle = hit;
    litCtx.fillRect(0, 0, painted.cw, painted.ch);
  }
  litCtx.globalCompositeOperation = "source-over";
  return litScratch;
}

function silhouette(img, kind, w, h) {
  const pad = 2;
  const cw = Math.max(2, Math.ceil(w + pad * 2));
  const ch = Math.max(2, Math.ceil(h + pad * 2));
  const key = `${kind}|${cw}|${ch}`;
  const hit = shadowCache.get(key);
  if (hit) return { pad, cw, ch, canvas: hit };
  const canvas = document.createElement("canvas");
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(img, pad, pad, w, h);
  ctx.globalCompositeOperation = "source-in";
  ctx.fillStyle = "#1a0c0a";
  ctx.fillRect(0, 0, cw, ch);
  const soft = document.createElement("canvas");
  soft.width = cw;
  soft.height = ch;
  const sctxSoft = soft.getContext("2d");
  sctxSoft.filter = "blur(5px)";
  sctxSoft.drawImage(canvas, 0, 0);
  remember(shadowCache, key, soft);
  return { pad, cw, ch, canvas: soft };
}

function castShadow(ctx, img, kind, x, y, w, h, face, mood, wet) {
  if (!img) return;
  const L = moodOf(mood);
  const sil = silhouette(img, kind, w, h);
  ctx.save();
  ctx.translate(x, y + 1);
  ctx.scale(face < 0 ? -1 : 1, 1);
  ctx.globalCompositeOperation = "multiply";
  if (wet) {
    ctx.globalAlpha = 0.28;
    ctx.scale(1, -0.16);
    ctx.drawImage(sil.canvas, -w / 2 - sil.pad, -h - sil.pad, sil.cw, sil.ch);
  } else {
    ctx.globalAlpha = 0.46;
    ctx.transform(1, 0, -L.keyX * 0.62, 0.16, 0, 0);
    ctx.drawImage(sil.canvas, -w / 2 - sil.pad, -h - sil.pad + 1, sil.cw, sil.ch);
  }
  ctx.restore();
}

function softEllipse(ctx, x, y, rx, ry, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, Math.max(rx, ry));
  g.addColorStop(0, color);
  g.addColorStop(0.55, color);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, ry / Math.max(rx, 0.001));
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function contactShadow(ctx, w, h, mood, airborne, wet) {
  const L = moodOf(mood);
  const ox = -L.keyX * w * 0.06;
  ctx.save();
  ctx.globalCompositeOperation = "multiply";
  softEllipse(ctx, ox, wet ? 2.0 : 1.2, w * (airborne ? 0.22 : 0.38), Math.max(6.0, h * (airborne ? 0.022 : 0.038)), L.shadow, airborne ? 0.28 : 0.84);
  ctx.globalCompositeOperation = "source-over";
  softEllipse(ctx, ox * 0.08, 0.4, w * (airborne ? 0.10 : 0.18), Math.max(2.8, h * 0.016), "rgba(8, 4, 3, 0.96)", airborne ? 0.24 : 0.80);
  if (wet) softEllipse(ctx, 0, 5, w * 0.26, h * 0.026, "rgba(6, 18, 22, 0.9)", 0.28);
  ctx.restore();
}

export function drawWorld(ctx, area, view, time, flags) {
  const map = sceneMap(view, area);
  const img = images[area.id];
  if (img) ctx.drawImage(img, map.ox, map.oy, area.w * map.s, area.h * map.s);
  else {
    ctx.fillStyle = "#1a1024";
    ctx.fillRect(0, 0, view.w, view.h);
  }
  if (area.id === "hearth" && !flags.lanternLit) {
    ctx.fillStyle = "rgba(18,10,28,.18)";
    ctx.fillRect(0, 0, view.w, view.h);
  }
  drawLanternField(ctx, map, area.id, time, area.mood);
  return map;
}

function spriteFor(kind) {
  return images[kind] || images.kaia;
}

export function drawActor(ctx, kind, x, y, height, time, face, flash, opts = {}) {
  const img = spriteFor(kind);
  const mood = opts.mood || "dusk";
  const pose = opts.pose || {};
  const moving = !!opts.moving;
  const airborne = AIRBORNE.has(kind);
  const phase = (opts.phase || 0) + x * 0.01;
  const breath = Math.sin(time * 2.15 + phase);
  const step = moving ? Math.sin(time * 9.2 + phase) : 0;
  const bob = (pose.lift || 0)
    + breath * Math.max(2.4, height * 0.030)
    + (moving ? Math.abs(step) * height * 0.030 : 0)
    + (airborne ? Math.sin(time * 2.8 + phase) * height * 0.062 : 0);
  const lean = (pose.lean || 0) + breath * 0.028 + (moving ? step * 0.050 : 0);
  const squash = (pose.squash || 1) * (1 + breath * 0.026);
  const flap = kind === "moth" ? 1 + Math.sin(time * 7.4 + phase) * 0.07 : 1;
  const h = height;
  const w = img ? h * (img.width / img.height) : h * 0.55;
  const flashAmt = typeof flash === "number" ? flash : (flash ? 0.55 + Math.sin(time * 28) * 0.25 : (pose.flash || 0));

  const footX = x + (pose.shiftX || 0);
  const footY = y + (pose.shiftY || 0);
  if (opts.lantern) drawLanternPool(ctx, footX, footY, time, mood, Math.max(78, h * 0.42));
  if (!airborne) castShadow(ctx, img, kind, footX, footY, w, h, face, mood, !!opts.wet);
  ctx.save();
  ctx.translate(footX, footY);
  contactShadow(ctx, w, h, mood, airborne, !!opts.wet);
  ctx.restore();

  let light = null;
  if (opts.light) {
    const dx = opts.light.x - x;
    const dy = opts.light.y - (y - h * 0.45);
    const dist = Math.hypot(dx, dy);
    const reach = opts.light.radius || 160;
    const strength = Math.max(0, 1 - dist / reach) * (opts.light.strength ?? 1);
    if (strength > 0.03) {
      light = {
        x: w * 0.5 + dx * (face < 0 ? -1 : 1),
        y: h * 0.42 + dy,
        strength,
      };
    }
  }

  if (airborne) {
    const L = moodOf(mood);
    const halo = ctx.createRadialGradient(footX, footY - h * 0.52 - bob, 2, footX, footY - h * 0.48 - bob, w * 0.42);
    halo.addColorStop(0, `rgba(${L.fill[0]}, ${L.fill[1]}, ${L.fill[2]}, 0.16)`);
    halo.addColorStop(1, "rgba(0,0,0,0)");
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.ellipse(footX, footY - h * 0.48 - bob, w * 0.40, h * 0.34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const painted = img ? paintSprite(img, kind, w, h, mood, face, airborne) : null;
  let wash = null;
  if (painted && !airborne) {
    wash = sceneWash(sampleScene(ctx, footX, footY, w * 0.72, h * 0.28));
  }
  const spriteCanvas = painted ? litSprite(painted, light, flashAmt, pose.flashColor, mood, wash) : null;

  if (opts.wet && painted && spriteCanvas && !airborne) {
    ctx.save();
    ctx.translate(footX, footY + 2);
    ctx.scale(face < 0 ? -1 : 1, -0.28);
    ctx.globalAlpha = 0.12;
    ctx.drawImage(spriteCanvas, -w / 2 - painted.pad, -h - painted.pad, painted.drawW, painted.drawH);
    ctx.restore();
  }

  ctx.save();
  ctx.translate(x + (pose.shiftX || 0), y - bob + (pose.shiftY || 0));
  ctx.scale((face < 0 ? -1 : 1) * (pose.faceScale || 1) * flap, squash);
  ctx.rotate(lean * (face < 0 ? -1 : 1));
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  if (painted && spriteCanvas) {
    ctx.drawImage(spriteCanvas, -w / 2 - painted.pad, -h - painted.pad, painted.drawW, painted.drawH);
  }
  ctx.restore();
  if (opts.lantern) drawHeldLantern(ctx, footX, footY - bob, face, time, mood);
}

export const MARSH_PATHS = [
  [[360, 1240], [360, 1180], [348, 1120], [300, 1060], [250, 1000], [320, 940], [400, 880], [460, 800], [500, 720], [510, 650], [500, 620]],
  [[348, 1120], [220, 1120], [180, 1140]],
  [[300, 1060], [480, 1080]],
  [[320, 940], [300, 900]],
  [[500, 720], [460, 700], [560, 700]],
];

export function marshWalkable(x, y, radius = 46) {
  for (const path of MARSH_PATHS) {
    for (let i = 0; i < path.length - 1; i++) {
      const [x0, y0] = path[i];
      const [x1, y1] = path[i + 1];
      const dx = x1 - x0;
      const dy = y1 - y0;
      const len2 = dx * dx + dy * dy || 1;
      let t = ((x - x0) * dx + (y - y0) * dy) / len2;
      t = Math.max(0, Math.min(1, t));
      const px = x0 + dx * t;
      const py = y0 + dy * t;
      if (Math.hypot(x - px, y - py) <= radius) return true;
    }
  }
  return false;
}

export function drawMarshPath(ctx, map, time) {
  const stones = MARSH_PATHS.flat();
  ctx.save();
  stones.forEach(([x, y], i) => {
    const p = { x: map.ox + x * map.s, y: map.oy + y * map.s };
    const rw = 16 * map.s;
    const rh = 7 * map.s;
    ctx.fillStyle = "rgba(18, 28, 32, .28)";
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 3, rw * 1.15, rh * 1.1, 0, 0, Math.PI * 2);
    ctx.fill();
    const g = ctx.createRadialGradient(p.x - rw * 0.2, p.y - rh * 0.3, 1, p.x, p.y, rw);
    g.addColorStop(0, "rgba(214, 232, 214, .92)");
    g.addColorStop(1, "rgba(92, 122, 108, .88)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, rw, rh, (i % 5) * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = `rgba(186, 230, 210, ${0.28 + Math.sin(time * 2 + i) * 0.08})`;
    ctx.lineWidth = 1.2;
    ctx.stroke();
  });
  ctx.restore();
}

export function drawCache(ctx, x, y, time) {
  const pulse = 1 + Math.sin(time * 2.4) * 0.04;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = "rgba(20, 10, 8, .4)";
  ctx.beginPath();
  ctx.ellipse(0, 6, 16, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  glow(ctx, 0, -6, 22, "rgba(255,210,120,.7)", 0.38);
  ctx.fillStyle = "#6a3d22";
  ctx.beginPath();
  ctx.roundRect(-12, -10, 24, 16, 3);
  ctx.fill();
  ctx.fillStyle = "#c9843e";
  ctx.fillRect(-12, -4, 24, 3);
  ctx.fillStyle = "#ffe7b0";
  ctx.beginPath();
  ctx.arc(0, -2, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawPortrait(canvas, kind) {
  const ctx = canvas.getContext("2d");
  const w = canvas.width;
  const h = canvas.height;
  const key = kind === "child" ? "p-nia" : kind === "warden" ? "p-vesper" : `p-${kind}`;
  const img = images[key] || images["p-kaia"];
  ctx.clearRect(0, 0, w, h);
  if (img) {
    const s = Math.max(w / img.width, h / img.height);
    const dw = img.width * s;
    const dh = img.height * s;
    ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2 - 6, dw, dh);
  } else {
    ctx.fillStyle = "#2a1b38";
    ctx.fillRect(0, 0, w, h);
  }
}

function beatUnit(battle) {
  if (!battle?.beat) return -1;
  return Math.max(0, Math.min(1, battle.beat.t / battle.beat.dur));
}

function combatPose(battle, who, time, height, role) {
  const phase = who === "kaia" ? 0.2 : who === "sable" ? 1.4 : 2.2;
  const pose = {
    lift: Math.sin(time * 2.15 + phase) * height * 0.092,
    lean: Math.sin(time * 1.32 + phase) * 0.108 + (role === "hero" ? 0.052 : -0.050),
    squash: 1 + Math.sin(time * 2.15 + phase) * 0.060,
    shiftX: Math.sin(time * 1.12 + phase) * 9.4,
    shiftY: Math.sin(time * 1.62 + phase) * 4.2,
    warp: 0,
    flash: 0,
  };
  const u = beatUnit(battle);
  if (u < 0) return pose;
  const beat = battle.beat;
  const wind = u < 0.32 ? u / 0.32 : 1;
  const hit = u >= 0.28 && u <= 0.64 ? 1 - Math.abs(u - 0.46) / 0.18 : 0;
  const settle = u > 0.64 ? 1 - (u - 0.64) / 0.36 : (u < 0.28 ? 0 : 1);
  const acting = beat.who === who;
  const struck = beat.target === who;

  if (acting && (beat.kind === "strike" || beat.kind === "atk" || beat.kind === "atk2" || beat.kind === "sable")) {
    const dir = role === "hero" ? 1 : -1;
    const lunge = Math.sin(Math.min(1, u * 1.55) * Math.PI);
    pose.shiftX += dir * (26 + height * 0.05) * lunge;
    pose.shiftY -= 10 * wind;
    pose.lean += dir * 0.16 * wind;
    pose.warp = 0;
    pose.squash = 1 - 0.04 * wind + 0.05 * hit;
  } else if (acting && (beat.kind === "ward" || beat.kind === "heal" || beat.kind === "partyward")) {
    pose.lift += 10 * Math.sin(u * Math.PI);
    pose.squash = 1.04;
    pose.lean -= 0.04 * Math.sin(u * Math.PI);
  } else if (acting && beat.kind === "enemy") {
    const lunge = Math.sin(Math.min(1, u * 1.45) * Math.PI);
    pose.shiftX -= (18 + height * 0.04) * lunge;
    pose.lean -= 0.14 * wind;
    pose.warp = 0;
    pose.lift += 10 * wind;
  }

  if (struck) {
    const knock = role === "hero" ? -1 : 1;
    pose.shiftX += knock * (role === "foe" ? 36 + height * 0.08 : 28 + height * 0.05) * Math.max(hit, settle * 0.70);
    pose.shiftY += 22 * hit;
    pose.lean += knock * 0.42 * hit;
    pose.warp = 0;
    pose.squash = 1 - 0.24 * hit;
    pose.flash = 0.06 + 0.20 * hit;
    pose.flashColor = beat.kind === "enemy" ? "rgba(255, 150, 160, 1)" : "rgba(255, 230, 170, 1)";
  }
  return pose;
}

function stageFor(areaId, boss, sable) {
  if (areaId === "sanctum") {
    return {
      enemyX: 0.74, enemyY: boss ? 0.58 : 0.54,
      heroX: sable ? 0.34 : 0.30, heroY: 0.66, sableX: 0.15, sableY: 0.65,
      heroH: 0.30, sableH: 0.26, enemyH: boss ? 0.36 : 0.27,
    };
  }
  if (areaId === "marsh") {
    return {
      enemyX: 0.74, enemyY: boss ? 0.50 : 0.48,
      heroX: sable ? 0.34 : 0.30, heroY: 0.67, sableX: 0.14, sableY: 0.66,
      heroH: 0.32, sableH: 0.27, enemyH: boss ? 0.34 : 0.26,
    };
  }
  return {
      enemyX: 0.74, enemyY: boss ? 0.52 : 0.54,
      heroX: sable ? 0.34 : 0.30, heroY: 0.66, sableX: 0.15, sableY: 0.65,
      heroH: 0.30, sableH: 0.26, enemyH: boss ? 0.34 : 0.28,
  };
}

function drawSlash(ctx, x0, y0, x1, y1, u, color) {
  const t = Math.max(0, Math.min(1, (u - 0.05) / 0.52));
  if (t <= 0 || t >= 1) return;
  const fade = t < 0.64 ? 1 : (1 - t) / 0.36;
  const ang = Math.atan2(y1 - y0, x1 - x0);
  const dist = Math.hypot(x1 - x0, y1 - y0);
  const head = Math.min(1, 0.18 + t * 0.92);
  const hx = x0 + (x1 - x0) * head;
  const hy = y0 + (y1 - y0) * head;
  const radius = Math.min(86, 48 + dist * 0.16);
  const thick = 16 + t * 10;
  const sweep = 1.85;
  const start = -1.42;
  const end = start + sweep * Math.min(1, t * 1.25);
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  glow(ctx, x0, y0, 26, color, 0.22 * fade);
  glow(ctx, hx, hy, 34 + t * 16, color, 0.36 * fade);
  glow(ctx, hx, hy, 14, "rgba(255, 244, 214, 0.96)", 0.46 * fade);

  const trail = ctx.createLinearGradient(x0, y0, hx, hy);
  trail.addColorStop(0, "rgba(255, 196, 120, 0)");
  trail.addColorStop(0.55, color);
  trail.addColorStop(1, "rgba(255, 244, 214, 0.85)");
  ctx.strokeStyle = trail;
  ctx.lineWidth = 9 + t * 6;
  ctx.lineCap = "round";
  ctx.globalAlpha = 0.62 * fade;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo((x0 + hx) * 0.5, Math.min(y0, hy) - 28, hx, hy);
  ctx.stroke();

  ctx.translate(hx, hy);
  ctx.rotate(ang * 0.18);
  ctx.beginPath();
  ctx.arc(0, 0, radius + thick * 0.38, start, end);
  ctx.arc(0, 0, Math.max(10, radius - thick * 0.42), end, start, true);
  ctx.closePath();
  const wash = ctx.createRadialGradient(0, 0, 8, 0, 0, radius + thick);
  wash.addColorStop(0, "rgba(255, 248, 220, 0.88)");
  wash.addColorStop(0.48, color);
  wash.addColorStop(1, "rgba(255, 196, 120, 0)");
  ctx.fillStyle = wash;
  ctx.globalAlpha = 0.74 * fade;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(0, 0, radius, start + 0.06, end);
  ctx.strokeStyle = "rgba(255, 236, 186, 0.98)";
  ctx.lineWidth = 5.2;
  ctx.lineCap = "round";
  ctx.globalAlpha = 0.86 * fade;
  ctx.stroke();

  const tipX = Math.cos(end) * radius;
  const tipY = Math.sin(end) * radius;
  glow(ctx, tipX, tipY, 20, color, 0.40 * fade);
  ctx.restore();
}

function drawCastRing(ctx, x, y, u, color, radius) {
  if (u < 0.02 || u > 0.94) return;
  const r = radius * (0.30 + u * 0.72);
  const fade = 1 - u * 0.48;
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  glow(ctx, x, y - 10, r * 0.92, color, 0.42 * fade);
  glow(ctx, x, y - radius * 0.16, r * 0.36, "rgba(255, 236, 196, 0.94)", 0.28 * fade);
  const ring = ctx.createRadialGradient(x, y + 2, r * 0.42, x, y + 2, r * 1.05);
  ring.addColorStop(0, "rgba(255,255,255,0)");
  ring.addColorStop(0.62, color);
  ring.addColorStop(1, "rgba(255,255,255,0)");
  ctx.globalAlpha = 0.42 * fade;
  ctx.fillStyle = ring;
  ctx.beginPath();
  ctx.ellipse(x, y + 6, r, r * 0.28, 0, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 14; i++) {
    const a = u * 4.6 + i * 0.45;
    const d = r * (0.38 + (i % 3) * 0.14);
    const px = x + Math.cos(a) * d;
    const py = y - 8 + Math.sin(a) * d * 0.30;
    ctx.globalAlpha = (0.62 - u * 0.30) * fade;
    ctx.fillStyle = i % 2 ? "rgba(255, 226, 168, 0.90)" : color;
    ctx.beginPath();
    ctx.ellipse(px, py, 4.2, 1.8, a, 0, Math.PI * 2);
    ctx.fill();
    glow(ctx, px, py, 7, i % 2 ? "rgba(255, 226, 168, 0.8)" : color, 0.10 * fade);
  }
  ctx.restore();
}

function drawSparks(ctx, x, y, u, color, count) {
  if (u < 0.26 || u > 0.80) return;
  const p = (u - 0.26) / 0.54;
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + p;
    const d = 12 + p * (34 + (i % 4) * 10);
    ctx.globalAlpha = (1 - p) * 0.98;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.7, 2.4 + (i % 3) * 0.9, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawCombatFx(ctx, view, battle, time, stage) {
  const { w, h } = view;
  const u = beatUnit(battle);
  if (u < 0) return;
  const beat = battle.beat;
  const color = beat.color || "rgba(255, 214, 140, 0.95)";
  const actor = beat.who === "sable" ? "sable" : "kaia";
  const heroBaseX = w * (beat.who === "sable" ? stage.sableX : stage.heroX);
  const heroBaseY = h * (beat.who === "sable" ? stage.sableY : stage.heroY);
  const heroH = h * (beat.who === "sable" ? stage.sableH : stage.heroH);
  const heroPose = combatPose(battle, actor, time, heroH, "hero");
  const heroX = heroBaseX + (heroPose.shiftX || 0);
  const heroY = heroBaseY - heroH * 0.46 + (heroPose.shiftY || 0) - (heroPose.lift || 0);
  const foeH = h * stage.enemyH;
  const foePose = combatPose(battle, beat.target, time, foeH, "foe");
  const foeX = w * stage.enemyX + (foePose.shiftX || 0);
  const foeY = h * stage.enemyY - foeH * 0.50 + (foePose.shiftY || 0) - (foePose.lift || 0);

  if (beat.kind === "strike" || beat.kind === "atk" || beat.kind === "atk2" || beat.kind === "sable") {
    if (beat.art === "nova") {
      glow(ctx, heroX, heroY, 42 + u * 22, color, 0.28 * (1 - u * 0.28));
      drawCastRing(ctx, foeX, foeY, u, color, 108);
      drawSparks(ctx, foeX, foeY, u, color, 24);
      glow(ctx, foeX, foeY - 8, 36, color, 0.16 * Math.max(0, 1 - Math.abs(u - 0.46) / 0.30));
    } else {
      const fromX = heroX + 22;
      const fromY = heroBaseY - heroH * 0.38 + (heroPose.shiftY || 0) - (heroPose.lift || 0);
      drawSlash(ctx, fromX, fromY, foeX - 4, foeY, u, color);
      if (beat.kind === "atk2" && u > 0.34) drawSlash(ctx, fromX, fromY + 10, foeX + 8, foeY - 12, (u - 0.28) / 0.72, color);
      drawSparks(ctx, foeX, foeY, u, color, beat.kind === "atk2" ? 20 : 16);
      glow(ctx, foeX, foeY, 28 + u * 12, color, 0.14 * Math.max(0, 1 - Math.abs(u - 0.46) / 0.28));
    }
    glow(ctx, heroX + 18, heroY + 16, 28, color, 0.12 * (1 - u));
  } else if (beat.kind === "ward" || beat.kind === "partyward") {
    drawCastRing(ctx, w * stage.heroX, heroY, u, "rgba(170, 230, 220, 0.95)", 124);
    glow(ctx, w * stage.heroX, heroY, 110, "rgba(180, 240, 220, 0.90)", 0.56 * (1 - u));
  } else if (beat.kind === "heal") {
    drawCastRing(ctx, w * stage.heroX, heroY, u, "rgba(255, 214, 150, 0.95)", 116);
    glow(ctx, w * stage.heroX, heroY, 96, "rgba(255, 214, 150, 0.94)", 0.50 * (1 - u));
    for (let i = 0; i < 10; i++) {
      const py = h * stage.heroY - h * 0.12 - u * 58 - i * 5;
      ctx.fillStyle = `rgba(255, 220, 160, ${0.62 * (1 - u)})`;
      ctx.beginPath();
      ctx.arc(w * stage.heroX + Math.sin(time * 4 + i) * 18, py, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (beat.kind === "enemy") {
    const hitX = beat.target === "sable" ? w * stage.sableX : w * stage.heroX;
    const hitY = beat.target === "sable" ? h * stage.sableY - h * stage.sableH * 0.42 : heroY;
    drawSparks(ctx, hitX, hitY, u, "rgba(255, 160, 150, 0.95)", 20);
    glow(ctx, hitX, hitY, 58, "rgba(255, 140, 130, 0.95)", 0.20 + Math.max(0, 1 - Math.abs(u - 0.42) / 0.2) * 0.28);
  }

  if ((beat.art === "burst" || beat.art === "petal") && beat.kind !== "strike") {
    drawCastRing(ctx, foeX, foeY, u, color, 78);
  }
  if (beat.art === "petal" || beat.art === "burst" || beat.art === "nova") {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < 18; i++) {
      const a = u * 4.4 + i;
      const d = 18 + u * 78;
      ctx.fillStyle = i % 2 ? "rgba(255, 170, 190, 0.92)" : color;
      ctx.globalAlpha = 0.88 * (1 - u * 0.85);
      ctx.beginPath();
      ctx.ellipse(foeX + Math.cos(a) * d, foeY + Math.sin(a * 1.3) * d * 0.62, 7, 3.2, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  const pulse = Math.max(0, 1 - Math.abs(u - 0.44) / 0.24);
  if (pulse > 0) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const hitX = beat.kind === "enemy"
      ? (beat.target === "sable" ? w * stage.sableX : heroX)
      : foeX;
    const hitY = beat.kind === "enemy" ? heroY : foeY;
    glow(ctx, hitX, hitY, 48, color, 0.20 * pulse);
    glow(ctx, w * stage.heroX, heroY, 42, color, 0.14 * pulse);
    const wash = ctx.createRadialGradient(hitX, hitY, 14, hitX, hitY, Math.max(w, h) * 0.42);
    wash.addColorStop(0, color);
    wash.addColorStop(1, "rgba(0,0,0,0)");
    ctx.globalAlpha = 0.05 + pulse * 0.10;
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }
}

export function drawCombatScene(ctx, view, time, battle, areaMood, areaId) {
  const { w, h } = view;
  const img = images[areaId] || images.hearth;
  const shake = battle.shake || 0;
  ctx.save();
  if (shake > 0.2) {
    ctx.translate(Math.sin(time * 62) * shake, Math.cos(time * 54) * shake * 0.55);
  }
  drawCombatBackdrop(ctx, img, w, h, areaId);

  const boss = battle.enemies.some((e) => e.boss);
  const stage = stageFor(areaId, boss, battle.sable);
  const wet = areaId === "marsh";
  const floor = ctx.createLinearGradient(0, h * 0.30, 0, h * 0.74);
  floor.addColorStop(0, "rgba(8,6,14,0)");
  floor.addColorStop(1, areaMood === "eclipse" ? "rgba(28,4,8,.22)" : "rgba(8,6,14,.16)");
  ctx.fillStyle = floor;
  ctx.fillRect(0, h * 0.30, w, h * 0.46);

  const kx = w * stage.heroX;
  const ky = h * stage.heroY;
  const beatPulse = beatUnit(battle) > 0 ? Math.max(0, 1 - Math.abs(beatUnit(battle) - 0.42) / 0.28) : 0;
  if (beatPulse > 0) {
    const hitX = battle.beat?.kind === "enemy" ? kx : w * stage.enemyX;
    const hitY = battle.beat?.kind === "enemy" ? ky - h * stage.heroH * 0.4 : h * stage.enemyY - h * stage.enemyH * 0.42;
    glow(ctx, hitX, hitY, 58 + beatPulse * 22, battle.beat?.color || "rgba(255,214,140,.9)", 0.28 * beatPulse);
    glow(ctx, hitX, hitY, 20 + beatPulse * 8, "rgba(255, 236, 196, 0.95)", 0.18 * beatPulse);
  }

  const heroLight = {
    x: kx + 22,
    y: ky - h * stage.heroH * 0.38,
    radius: 210,
    strength: 0.95 + (battle.pulse || 0) * 0.7,
  };

  battle.enemies.forEach((e, i) => {
    if (e.hp <= 0) return;
    const x = w * (stage.enemyX + (i - (battle.enemies.length - 1) / 2) * 0.18);
    const y = h * stage.enemyY;
    const height = h * (e.boss ? stage.enemyH : stage.enemyH);
    const pose = combatPose(battle, e.uid, time, height, "foe");
    const hitFlash = (AIRBORNE.has(e.art) || e.boss) ? pose.flash * 0.62 : pose.flash;
    drawActor(ctx, e.art, x, y, height, time, -1, hitFlash, {
      mood: areaMood,
      pose,
      light: heroLight,
      wet,
      phase: i,
    });
  });

  if (battle.sable) {
    const pose = combatPose(battle, "sable", time, h * stage.sableH, "hero");
    drawActor(ctx, "sable", w * stage.sableX, h * stage.sableY, h * stage.sableH, time, 1, pose.flash, {
      mood: areaMood,
      pose,
      light: heroLight,
      wet,
      phase: 1,
    });
  }
  const kaiaPose = combatPose(battle, "kaia", time, h * stage.heroH, "hero");
  drawActor(ctx, "kaia", kx, ky, h * stage.heroH, time, 1, kaiaPose.flash, {
    mood: areaMood,
    pose: kaiaPose,
    light: { x: kx + 28, y: ky - 42, radius: 150, strength: 1 },
    wet,
    lantern: true,
    phase: 0,
  });

  drawCombatForeground(ctx, ky, areaId, time);
  drawCombatFx(ctx, view, battle, time, stage);

  if (battle.pops) {
    ctx.save();
    ctx.font = "700 28px Palatino, serif";
    ctx.textAlign = "center";
    ctx.lineWidth = 4;
    ctx.strokeStyle = "rgba(18, 8, 10, 0.72)";
    battle.pops.forEach((p) => {
      const py = p.y - (1 - p.life) * 32;
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 1.15));
      ctx.strokeText(p.text, p.x, py);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, p.x, py);
    });
    ctx.restore();
  }
  ctx.restore();

  const pulse = Math.max(battle.pulse || 0, beatUnit(battle) > 0 ? 0.55 : 0);
  presentLight(ctx, view, areaMood, time, pulse, 1);
}

function unifyGrade(ctx, w, h, mood, amount) {
  const L = moodOf(mood);
  ctx.save();
  ctx.globalCompositeOperation = "soft-light";
  ctx.globalAlpha = amount;
  ctx.fillStyle = `rgb(${L.tint[0]}, ${L.tint[1]}, ${L.tint[2]})`;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

function atmosphere(ctx, w, h, mood, time, strength = 1) {
  const L = moodOf(mood);
  ctx.save();
  ctx.globalAlpha = 0.10 * strength;
  ctx.fillStyle = L.haze;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();

  ctx.save();
  for (let i = 0; i < 3; i++) {
    const y = h * (0.28 + i * 0.14) + Math.sin(time * 0.22 + i * 1.4) * 14;
    const band = ctx.createLinearGradient(0, y - 28, 0, y + 32);
    band.addColorStop(0, "rgba(255,255,255,0)");
    band.addColorStop(0.5, L.haze);
    band.addColorStop(1, "rgba(255,255,255,0)");
    ctx.globalAlpha = 0.28 * strength;
    ctx.fillStyle = band;
    ctx.fillRect(0, y - 34, w, 72);
  }
  ctx.restore();

  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 3; i++) {
    const x = w * (0.22 + i * 0.24) + Math.sin(time * 0.18 + i) * 8;
    const shaft = ctx.createLinearGradient(x, 0, x + 30, h * 0.62);
    shaft.addColorStop(0, L.shaft);
    shaft.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = shaft;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 22, 0);
    ctx.lineTo(x + 54, h * 0.64);
    ctx.lineTo(x + 16, h * 0.64);
    ctx.closePath();
    ctx.globalAlpha = (0.28 + Math.sin(time * 0.4 + i) * 0.06) * strength;
    ctx.fill();
  }
  ctx.restore();

  const vg = ctx.createRadialGradient(w / 2, h * 0.42, h * 0.18, w / 2, h * 0.52, h * 0.8);
  vg.addColorStop(0, "rgba(0,0,0,0)");
  vg.addColorStop(1, `rgba(8,4,12,${0.28 * strength})`);
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, w, h);

  for (let i = 0; i < 28; i++) {
    const x = ((i * 97) % w + time * (8 + (i % 5))) % w;
    const y = ((i * 53) % h + Math.sin(time * 0.7 + i) * 12 + h) % h;
    ctx.fillStyle = `rgba(255,230,180,${0.12 + (i % 5) * 0.03})`;
    ctx.beginPath();
    ctx.arc(x, y, 1.2 + (i % 3) * 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
}

let bloomSmall = null;

function applyBloom(ctx, view, amount, refresh = true) {
  const src = ctx.canvas;
  const bw = Math.max(1, Math.floor(src.width / 8));
  const bh = Math.max(1, Math.floor(src.height / 8));
  if (!bloomSmall) bloomSmall = document.createElement("canvas");
  if (bloomSmall.width !== bw || bloomSmall.height !== bh) {
    bloomSmall.width = bw;
    bloomSmall.height = bh;
    bloomReady = false;
  }
  if (!frameCopy) frameCopy = document.createElement("canvas");
  if (frameCopy.width !== bw || frameCopy.height !== bh) {
    frameCopy.width = bw;
    frameCopy.height = bh;
    bloomReady = false;
  }
  if (refresh || !bloomReady) {
    const bctx = bloomSmall.getContext("2d", { willReadFrequently: true });
    bctx.setTransform(1, 0, 0, 1, 0, 0);
    bctx.clearRect(0, 0, bw, bh);
    bctx.drawImage(src, 0, 0, bw, bh);
    const pix = bctx.getImageData(0, 0, bw, bh);
    const data = pix.data;
    for (let i = 0; i < data.length; i += 4) {
      const lum = data[i] * 0.3 + data[i + 1] * 0.5 + data[i + 2] * 0.2;
      if (lum < 222) {
        data[i] = 0;
        data[i + 1] = 0;
        data[i + 2] = 0;
      } else {
        const lift = Math.min(1, (lum - 222) / 30);
        data[i] = Math.min(255, data[i] * lift);
        data[i + 1] = Math.min(255, data[i + 1] * lift);
        data[i + 2] = Math.min(255, data[i + 2] * lift);
      }
    }
    bctx.putImageData(pix, 0, 0);

    const fctx = frameCopy.getContext("2d");
    fctx.setTransform(1, 0, 0, 1, 0, 0);
    fctx.clearRect(0, 0, bw, bh);
    fctx.filter = "blur(2.4px)";
    fctx.drawImage(bloomSmall, 0, 0);
    fctx.filter = "none";
    bloomReady = true;
  }

  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.globalAlpha = amount;
  ctx.drawImage(frameCopy, 0, 0, view.w, view.h);
  ctx.restore();
}

function ensureGrain() {
  if (grainTile) return grainTile;
  grainTile = document.createElement("canvas");
  grainTile.width = 96;
  grainTile.height = 96;
  const g = grainTile.getContext("2d");
  const im = g.createImageData(96, 96);
  for (let i = 0; i < im.data.length; i += 4) {
    const v = 108 + Math.random() * 78;
    im.data[i] = v;
    im.data[i + 1] = v;
    im.data[i + 2] = v;
    im.data[i + 3] = 34;
  }
  g.putImageData(im, 0, 0);
  return grainTile;
}

function applyGrain(ctx, view, amount) {
  const tile = ensureGrain();
  ctx.save();
  ctx.globalAlpha = amount;
  ctx.globalCompositeOperation = "overlay";
  const pattern = ctx.createPattern(tile, "repeat");
  if (pattern) {
    ctx.fillStyle = pattern;
    ctx.fillRect(0, 0, view.w, view.h);
  }
  ctx.restore();
}

export function presentLight(ctx, view, mood, time, pulse = 0, strength = 1) {
  if (strength >= 0.9) unifyGrade(ctx, view.w, view.h, mood, 0.12);
  atmosphere(ctx, view.w, view.h, mood, time, strength);
  bloomTick += 1;
  const bloom = strength >= 0.9
    ? 0.16 + Math.min(0.07, pulse * 0.08)
    : (0.14 + Math.min(0.10, pulse * 0.12)) * strength;
  applyBloom(ctx, view, bloom, pulse > 0.18 || bloomTick % 2 === 0);
  applyGrain(ctx, view, (strength >= 0.9 ? 0.032 : 0.028) * strength);
}

export function drawTitleArt(ctx, view, time) {
  cover(ctx, images.title, view.w, view.h);
  presentLight(ctx, view, "dusk", time, 0.08 + Math.sin(time * 1.4) * 0.03, 0.45);
}

export function drawEndingArt(ctx, view, time) {
  cover(ctx, images.ending, view.w, view.h);
  ctx.fillStyle = "rgba(255, 196, 120, 0.07)";
  ctx.fillRect(0, 0, view.w, view.h);
  presentLight(ctx, view, "dusk", time, 0.08, 0.5);
}

export function lanternNear(map, areaId, x, y) {
  return nearestLantern(map, areaId, x, y);
}
