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

export function loadArt() {
  const jobs = Object.entries(FILES).map(([key, src]) => new Promise((resolve) => {
    const img = new Image();
    img.onload = () => { images[key] = img; resolve(); };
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
  walk: { x: 0.64, y: 0.80, zoom: 1.58 },
  marsh: { x: 0.50, y: 0.74, zoom: 1.42 },
  archive: { x: 0.54, y: 0.84, zoom: 1.48 },
  veil: { x: 0.46, y: 0.82, zoom: 1.46 },
  sanctum: { x: 0.50, y: 0.70, zoom: 1.16 },
  hearth: { x: 0.50, y: 0.58, zoom: 1.28 },
};

function drawCombatBackdrop(ctx, img, w, h, areaId) {
  if (!img) {
    ctx.fillStyle = "#1a1024";
    ctx.fillRect(0, 0, w, h);
    return;
  }
  const focus = COMBAT_FOCUS[areaId] || { x: 0.5, y: 0.72, zoom: 1.4 };
  const s = Math.max(w / img.width, h / img.height) * focus.zoom;
  const dw = img.width * s;
  const dh = img.height * s;
  let x = w * 0.5 - focus.x * dw;
  let y = h * 0.50 - focus.y * dh;
  x = Math.min(0, Math.max(w - dw, x));
  y = Math.min(0, Math.max(h - dh, y));
  ctx.drawImage(img, x, y, dw, dh);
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

function atmosphere(ctx, w, h, mood, time) {
  const haze = {
    dusk: "rgba(240,140,90,.10)",
    twilight: "rgba(120,80,140,.10)",
    moon: "rgba(80,140,160,.12)",
    indigo: "rgba(80,60,140,.14)",
    crystal: "rgba(40,180,190,.10)",
    eclipse: "rgba(180,40,50,.14)",
  };
  ctx.fillStyle = haze[mood] || haze.dusk;
  ctx.fillRect(0, 0, w, h);
  const vg = ctx.createRadialGradient(w / 2, h * 0.42, h * 0.16, w / 2, h * 0.52, h * 0.78);
  vg.addColorStop(0, "rgba(0,0,0,0)");
  vg.addColorStop(1, "rgba(8,4,12,.40)");
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 26; i++) {
    const x = ((i * 97) % w + time * (8 + (i % 5))) % w;
    const y = ((i * 53) % h + Math.sin(time * 0.7 + i) * 12 + h) % h;
    ctx.fillStyle = `rgba(255,230,180,${0.10 + (i % 5) * 0.035})`;
    ctx.beginPath();
    ctx.arc(x, y, 1.2 + (i % 3) * 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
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
    ctx.fillStyle = "rgba(18,10,28,.16)";
    ctx.fillRect(0, 0, view.w, view.h);
  }
  atmosphere(ctx, view.w, view.h, area.mood, time);
  return map;
}

function spriteFor(kind) {
  return images[kind] || images.kaia;
}

export function drawActor(ctx, kind, x, y, height, time, face, flash) {
  const img = spriteFor(kind);
  const bob = Math.sin(time * 3.1 + x * 0.02) * Math.max(1.2, height * 0.012);
  const h = height;
  const w = img ? h * (img.width / img.height) : h * 0.55;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(face < 0 ? -1 : 1, 1);
  ctx.fillStyle = "rgba(0,0,0,.32)";
  ctx.beginPath();
  ctx.ellipse(0, 3, w * 0.28, Math.max(4, h * 0.045), 0, 0, Math.PI * 2);
  ctx.fill();
  if (kind === "kaia" || kind === "moth" || kind === "sprite" || kind === "thorn" || kind === "warden") {
    glow(ctx, 0, -h * 0.42, h * 0.48, "rgba(255,210,120,.55)", 0.28 + Math.sin(time * 3) * 0.06);
  }
  if (flash) ctx.globalAlpha = 0.55 + Math.sin(time * 28) * 0.3;
  if (img) {
    ctx.drawImage(img, -w / 2, -h, w, h);
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = 0.16;
    ctx.drawImage(img, -w / 2 + 1.5, -h - 1.2, w, h);
  }
  ctx.restore();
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
  glow(ctx, 0, -6, 22, "rgba(255,210,120,.7)", 0.45);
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

export function drawCombatScene(ctx, view, time, battle, areaMood, areaId) {
  const { w, h } = view;
  const img = images[areaId] || images.hearth;
  drawCombatBackdrop(ctx, img, w, h, areaId);
  ctx.fillStyle = "rgba(12,8,18,.28)";
  ctx.fillRect(0, 0, w, h);
  const ground = ctx.createLinearGradient(0, h * 0.34, 0, h * 0.70);
  ground.addColorStop(0, "rgba(8,6,14,0)");
  ground.addColorStop(1, "rgba(8,6,14,.28)");
  ctx.fillStyle = ground;
  ctx.fillRect(0, h * 0.34, w, h * 0.40);

  battle.enemies.forEach((e, i) => {
    if (e.hp <= 0) return;
    const x = w * (0.54 + (i - (battle.enemies.length - 1) / 2) * 0.22);
    const y = h * 0.40;
    drawActor(ctx, e.art, x, y, e.boss ? h * 0.24 : h * 0.18, time, -1, battle.flashEnemy === e.uid);
  });

  const kx = w * (battle.sable ? 0.36 : 0.38);
  if (battle.sable) drawActor(ctx, "sable", w * 0.18, h * 0.66, h * 0.21, time, 1, battle.flashHero === "sable");
  drawActor(ctx, "kaia", kx, h * 0.63, h * 0.24, time, 1, battle.flashHero === "kaia");

  if (battle.fx) glow(ctx, w * 0.52, h * 0.38, 110, battle.fx, 0.42);
  if (battle.pops) {
    ctx.save();
    ctx.font = "700 18px Palatino, serif";
    ctx.textAlign = "center";
    battle.pops.forEach((p) => {
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, p.x, p.y - (1 - p.life) * 28);
    });
    ctx.restore();
  }
  atmosphere(ctx, w, h, areaMood, time);
}

export function drawTitleArt(ctx, view, time) {
  cover(ctx, images.title, view.w, view.h);
  atmosphere(ctx, view.w, view.h, "dusk", time);
}

export function drawEndingArt(ctx, view, time) {
  cover(ctx, images.ending, view.w, view.h);
  ctx.fillStyle = "rgba(255, 196, 120, 0.07)";
  ctx.fillRect(0, 0, view.w, view.h);
  for (let i = 0; i < 18; i++) {
    const x = ((i * 97) % view.w + time * (6 + (i % 4))) % view.w;
    const y = ((i * 53) % view.h + Math.sin(time * 0.6 + i) * 10 + view.h) % view.h;
    ctx.fillStyle = `rgba(255, 236, 190, ${0.12 + (i % 4) * 0.04})`;
    ctx.beginPath();
    ctx.arc(x, y, 1.1 + (i % 3) * 0.35, 0, Math.PI * 2);
    ctx.fill();
  }
}
