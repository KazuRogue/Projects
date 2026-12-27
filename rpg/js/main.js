import { SAVE_KEY, ITEMS, ARTS, ENEMIES, AREAS, xpFor, baseStats } from "./data.js";
import { AudioBus } from "./audio.js";
import { resizeCanvas, drawWorld, drawActor, drawPortrait, drawCombatScene, drawTitleArt, drawEndingArt, loadArt, drawCache, drawMarshPath, marshWalkable, sceneMap, toScreen, toWorld, presentLight, lanternNear } from "./art.js";

const canvas = document.getElementById("view");
const audio = new AudioBus();

const ui = {
  hud: document.getElementById("hud"),
  title: document.getElementById("title"),
  dialogue: document.getElementById("dialogue"),
  combat: document.getElementById("combat"),
  menu: document.getElementById("menu"),
  shop: document.getElementById("shop"),
  toast: document.getElementById("toast"),
  levelup: document.getElementById("levelup"),
  ending: document.getElementById("ending"),
  gameover: document.getElementById("gameover"),
  place: document.getElementById("place-name"),
  sub: document.getElementById("place-sub"),
  dlgName: document.getElementById("dlg-name"),
  dlgText: document.getElementById("dlg-text"),
  dlgChoices: document.getElementById("dlg-choices"),
  dlgNext: document.getElementById("dlg-next"),
  portrait: document.getElementById("dlg-portrait"),
  enemyPlate: document.getElementById("enemy-plate"),
  partyPlate: document.getElementById("party-plate"),
  cmds: document.getElementById("combat-commands"),
  subcmds: document.getElementById("combat-sub"),
  banner: document.getElementById("combat-banner"),
  menuBody: document.getElementById("menu-body"),
  shopBody: document.getElementById("shop-body"),
  shopGold: document.getElementById("shop-gold"),
};

const keys = { stickX: 0, stickY: 0, left: false, right: false, up: false, down: false };
let view = { w: 390, h: 844, dpr: 1, ctx: null };
let last = performance.now();
let time = 0;
let toastTimer = 0;

const state = freshState();

function freshState() {
  const s = baseStats(1);
  return {
    scene: "title",
    area: "hearth",
    px: 360,
    py: 830,
    face: 1,
    cam: { x: 0, y: 0 },
    level: 1,
    xp: 0,
    petals: 24,
    hp: s.maxHp,
    fo: s.maxFo,
    weapon: "wick",
    cloak: "cloak",
    charm: null,
    bag: { honey: 3, oil: 2, petal: 1 },
    flags: {
      intro: false,
      lanternLit: false,
      walkClear: false,
      marshOpen: false,
      thornDown: false,
      archiveOpen: false,
      archivistDown: false,
      veilOpen: false,
      wardenDown: false,
      sableJoined: false,
      starbrand: false,
      pellGift: false,
    },
    journal: ["Mira asked you to wake the first lantern."],
    defeated: {},
    talk: null,
    battle: null,
    menuTab: "status",
    moveTarget: null,
    pendingUse: null,
    stepAcc: 0,
  };
}

function stats() {
  const b = baseStats(state.level);
  const w = ITEMS[state.weapon] || ITEMS.wick;
  const c = ITEMS[state.cloak] || ITEMS.cloak;
  const ch = state.charm ? ITEMS[state.charm] : { atk: 0, def: 0, spd: 0, focus: 0 };
  return {
    maxHp: b.maxHp,
    maxFo: b.maxFo + (ch.focus || 0),
    atk: b.atk + (w.atk || 0) + (ch.atk || 0),
    def: b.def + (c.def || 0) + (ch.def || 0),
    spd: b.spd + (ch.spd || 0),
  };
}

function area() { return AREAS[state.area]; }

function worldNpcs() {
  const f = state.flags;
  const a = state.area;
  if (a === "hearth") {
    return [
      { id: "mira", kind: "mira", x: 300, y: 690, name: "Mira" },
      { id: "rowan", kind: "rowan", x: 520, y: 690, name: "Rowan" },
      { id: "pell", kind: "pell", x: 175, y: 760, name: "Pell" },
      { id: "child", kind: "child", x: 250, y: 870, name: "Nia" },
    ];
  }
  if (a === "walk") {
    return [{ id: "walkmira", kind: "mira", x: 292, y: 1128, name: "Mira" }];
  }
  if (a === "archive" && f.archivistDown && !f.sableJoined) {
    return [{ id: "sable", kind: "sable", x: 420, y: 1080, name: "Sable" }];
  }
  if (a === "sanctum" && !f.wardenDown) {
    return [{ id: "vesper", kind: "warden", x: 360, y: 880, name: "Vesper" }];
  }
  return [];
}

function worldFoes() {
  const a = state.area;
  const d = state.defeated;
  const pack = {
    walk: [
      { id: "w1", kind: "moth", x: 430, y: 1188 },
      { id: "w2", kind: "sprite", x: 470, y: 920 },
      { id: "w3", kind: "moth", x: 540, y: 700 },
    ],
    marsh: [
      { id: "m1", kind: "reed", x: 220, y: 1120 },
      { id: "m2", kind: "briar", x: 480, y: 1080 },
      { id: "m3", kind: "reed", x: 300, y: 900 },
      { id: "m4", kind: "briar", x: 460, y: 700 },
      { id: "mboss", kind: "thorn", x: 500, y: 620, boss: true },
    ],
    archive: [
      { id: "a1", kind: "ink", x: 200, y: 1140 },
      { id: "a2", kind: "ink", x: 510, y: 1120 },
      { id: "a3", kind: "ink", x: 340, y: 1040 },
      { id: "aboss", kind: "archivist", x: 380, y: 930, boss: true },
    ],
    veil: [
      { id: "v1", kind: "mite", x: 220, y: 1160 },
      { id: "v2", kind: "knight", x: 500, y: 1140 },
      { id: "v3", kind: "mite", x: 340, y: 860 },
      { id: "v4", kind: "knight", x: 460, y: 800 },
    ],
  };
  return (pack[a] || []).filter((e) => !d[e.id] && (!e.boss || canBoss(e.id)));
}

function canBoss(id) {
  if (id === "mboss") return state.flags.marshOpen && !state.flags.thornDown;
  if (id === "aboss") return state.flags.archiveOpen && !state.flags.archivistDown;
  return true;
}

function exits() {
  const f = state.flags;
  if (state.area === "hearth") {
    const list = [{ x: 330, y: 540, to: "walk", tx: 348, ty: 1236, label: "Lantern Walk" }];
    if (f.marshOpen) list.push({ x: 600, y: 780, to: "marsh", tx: 360, ty: 1180, label: "Reedmarsh" });
    if (f.archiveOpen) list.push({ x: 130, y: 760, to: "archive", tx: 360, ty: 1180, label: "Sky Archive" });
    if (f.archivistDown) list.push({ x: 120, y: 1080, to: "veil", tx: 360, ty: 1180, label: "The Veil Below" });
    return list;
  }
  const back = {
    walk: { x: 268, y: 1248, to: "hearth", tx: 330, ty: 580 },
    marsh: { x: 360, y: 1220, to: "hearth", tx: 560, ty: 800 },
    archive: { x: 360, y: 1225, to: "hearth", tx: 170, ty: 780 },
    veil: { x: 360, y: 1225, to: "hearth", tx: 150, ty: 1040 },
    sanctum: { x: 360, y: 1160, to: "veil", tx: 400, ty: 780 },
  };
  const list = back[state.area] ? [back[state.area]] : [];
  if (state.area === "veil" && f.veilOpen) list.push({ x: 400, y: 770, to: "sanctum", tx: 360, ty: 1060, label: "Sanctum" });
  return list;
}

function chests() {
  const a = state.area;
  const taken = state.defeated;
  const all = {
    walk: [{ id: "cwalk", x: 500, y: 860, item: "honey" }],
    marsh: [{ id: "cmarsh", x: 140, y: 1140, item: "oil" }, { id: "cmarsh2", x: 560, y: 700, item: "charm" }],
    archive: [{ id: "carch", x: 560, y: 1160, item: "quiet" }],
    veil: [{ id: "cveil", x: 180, y: 1140, item: "tonic" }],
  };
  return (all[a] || []).filter((c) => !taken[c.id]);
}

function blocked(x, y) {
  const A = area();
  if (x < 24 || y < 40 || x > A.w - 24 || y > A.h - 24) return true;
  const walks = {
    hearth: [[70, 600, 640, 920], [40, 880, 220, 1140], [220, 500, 430, 640]],
    walk: [[180, 1080, 440, 1260], [260, 960, 500, 1100], [360, 840, 580, 980], [420, 680, 620, 860], [450, 500, 640, 700]],
    marsh: null,
    archive: [[60, 980, 660, 1250], [240, 880, 520, 1000]],
    veil: [[120, 1060, 600, 1250], [240, 740, 560, 900], [280, 880, 500, 1080]],
    sanctum: [[70, 790, 650, 1140]],
  };
  if (state.area === "marsh") return !marshWalkable(x, y);
  const ok = (walks[state.area] || []).some(([x0, y0, x1, y1]) => x >= x0 && x <= x1 && y >= y0 && y <= y1);
  return !ok;
}

function hideToast() {
  toastTimer = 0;
  ui.toast.classList.add("hidden");
}

function showToast(msg) {
  ui.toast.textContent = msg;
  ui.toast.classList.remove("hidden");
  toastTimer = 2.2;
}

function setScene(name) {
  state.scene = name;
  ui.title.classList.toggle("hidden", name !== "title");
  ui.hud.classList.toggle("hidden", name !== "explore");
  ui.dialogue.classList.toggle("hidden", name !== "dialogue");
  ui.combat.classList.toggle("hidden", name !== "combat");
  ui.menu.classList.toggle("hidden", name !== "menu");
  ui.shop.classList.toggle("hidden", name !== "shop");
  ui.levelup.classList.toggle("hidden", name !== "levelup");
  ui.ending.classList.toggle("hidden", name !== "ending");
  ui.gameover.classList.toggle("hidden", name !== "gameover");
  if (name !== "explore") hideToast();
  if (name === "title") audio.startMusic("title");
  if (name === "explore") {
    ui.place.textContent = area().name;
    ui.sub.textContent = area().sub;
    audio.startMusic(area().town ? "town" : state.area === "marsh" ? "marsh" : state.area === "archive" ? "archive" : state.area === "veil" || state.area === "sanctum" ? "veil" : "wild");
  }
}

function saveGame(announce = false) {
  const data = {
    area: state.area, px: state.px, py: state.py, face: state.face,
    level: state.level, xp: state.xp, petals: state.petals, hp: state.hp, fo: state.fo,
    weapon: state.weapon, cloak: state.cloak, charm: state.charm, bag: state.bag,
    flags: state.flags, journal: state.journal, defeated: state.defeated,
  };
  localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  if (announce) {
    audio.sfx("save");
    showToast("The lantern remembers this hour.");
  }
}

function restLantern() {
  const st = stats();
  state.hp = st.maxHp;
  state.fo = st.maxFo;
}

function loadGame() {
  const raw = localStorage.getItem(SAVE_KEY);
  if (!raw) return false;
  try {
    const data = JSON.parse(raw);
    Object.assign(state, freshState(), data);
    state.scene = "explore";
    return true;
  } catch {
    return false;
  }
}

function hasSave() {
  return !!localStorage.getItem(SAVE_KEY);
}

function addItem(id, n = 1) {
  state.bag[id] = (state.bag[id] || 0) + n;
}

function useItem(id, inCombat) {
  const it = ITEMS[id];
  if (!it || !state.bag[id]) return false;
  const st = stats();
  if (it.kind === "heal") state.hp = Math.min(st.maxHp, state.hp + it.power);
  else if (it.kind === "focus") state.fo = Math.min(st.maxFo, state.fo + it.power);
  else if (it.kind === "full") { state.hp = st.maxHp; state.fo = st.maxFo; }
  else if (it.kind === "cleanse") { if (state.battle) state.battle.heroHex = 0; }
  else return false;
  state.bag[id]--;
  audio.sfx("heal");
  if (!inCombat) showToast(`${it.name} used.`);
  return true;
}

function startDialogue(script) {
  state.talk = { script, i: 0 };
  setScene("dialogue");
  renderDialogue();
}

function renderDialogue() {
  const line = state.talk.script[state.talk.i];
  ui.dlgName.textContent = line.name;
  ui.dlgText.textContent = line.text;
  drawPortrait(ui.portrait, line.art || "kaia");
  ui.dlgChoices.innerHTML = "";
  if (line.choices) {
    ui.dlgNext.classList.add("hidden");
    line.choices.forEach((c) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "list-btn";
      b.textContent = c.label;
      b.onclick = () => { audio.sfx("ui"); c.go(); };
      ui.dlgChoices.appendChild(b);
    });
  } else {
    ui.dlgNext.classList.remove("hidden");
  }
}

function advanceDialogue() {
  if (!state.talk) return;
  const line = state.talk.script[state.talk.i];
  if (line.choices) return;
  if (line.after) line.after();
  if (!state.talk || state.scene !== "dialogue") {
    state.talk = null;
    return;
  }
  state.talk.i++;
  if (state.talk.i >= state.talk.script.length) {
    state.talk = null;
    if (state.scene === "dialogue") setScene("explore");
    saveGame();
  } else renderDialogue();
}

function talkTo(npc) {
  const f = state.flags;
  if (npc.id === "mira" || npc.id === "walkmira") {
    if (!f.intro) {
      startDialogue([
        { name: "Mira", art: "mira", text: "Kaia. The first lantern would not catch. Hearthmere has never gone dark on a warden’s first dusk." },
        { name: "Kaia", art: "kaia", text: "Then I’ll walk the gardens and wake the blooms myself." },
        { name: "Mira", art: "mira", text: "Take the Lantern Walk. Clear the glimmer-moths. When the path-lanterns answer, come home.", after: () => { f.intro = true; note("Walk the Lantern Walk and wake the path blooms."); } },
      ]);
    } else if (!f.walkClear) {
      startDialogue([{ name: "Mira", art: "mira", text: "The Walk is waiting. Listen for the lanterns — they answer courage." }]);
    } else if (!f.marshOpen) {
      startDialogue([
        { name: "Mira", art: "mira", text: "You brought the Walk back. But the Reedmarsh bloom is screaming. Something is drinking the valley’s light." },
        { name: "Mira", art: "mira", text: "Go east of the lower stair. If the Thorn Matron still guards the wild bloom, free it.", after: () => { f.marshOpen = true; note("Enter the Reedmarsh and free the wild bloom."); } },
      ]);
    } else if (!f.thornDown) {
      startDialogue([{ name: "Mira", art: "mira", text: "The marsh mist is thick tonight. Keep a soot petal close." }]);
    } else if (!f.archiveOpen) {
      startDialogue([
        { name: "Mira", art: "mira", text: "The wild bloom named a thief: Vesper, once a warden. The Sky Archive still holds the seal we wrote against the eclipse." },
        { name: "Mira", art: "mira", text: "The west stair is open. Read what we forgot.", after: () => { f.archiveOpen = true; note("Search the Sky Archive for the eclipse seal."); } },
      ]);
    } else if (!f.archivistDown) {
      startDialogue([{ name: "Mira", art: "mira", text: "The Archive keeps its own silence. Do not let it keep you." }]);
    } else if (!f.veilOpen) {
      startDialogue([
        { name: "Mira", art: "mira", text: "Sable spoke true. Vesper opened the old wound beneath the cliff. The Veil Below is the last road." },
        { name: "Mira", art: "mira", text: "Rowan left a starbrand on my table. Take it. Bring the dawn home.", after: () => {
          f.veilOpen = true;
          if (!f.starbrand) { state.weapon = "starbrand"; f.starbrand = true; addItem("starbrand"); }
          note("Descend the Veil Below and confront the Eclipse Warden.");
        } },
      ]);
    } else if (!f.wardenDown) {
      startDialogue([{ name: "Mira", art: "mira", text: "I will keep the town lanterns. You keep your heart bright." }]);
    } else {
      startDialogue([{ name: "Mira", art: "mira", text: "Look. Morning. You did that." }]);
    }
    restLantern();
    return;
  }
  if (npc.id === "rowan") {
    openShop("rowan");
    return;
  }
  if (npc.id === "pell") {
    startDialogue([
      { name: "Pell", art: "pell", text: "Honey’s still warm. If the night gets long, come back — I’ll keep a drop aside." },
      { name: "Pell", art: "pell", text: state.flags.pellGift ? "Come back if the night gets long." : "Here. On the house, this once.", after: () => { if (!state.flags.pellGift) { state.flags.pellGift = true; addItem("honey"); showToast("Pell gives you a Honey Drop."); } } },
    ]);
    return;
  }
  if (npc.id === "child") {
    startDialogue([{ name: "Nia", art: "child", text: "When the lanterns sing, the clouds look like spilled milk. Will you make them sing again?" }]);
    return;
  }
  if (npc.id === "sable") {
    startDialogue([
      { name: "Sable", art: "sable", text: "You broke Null’s hush. I followed the stolen light here. Vesper was my teacher, once." },
      { name: "Sable", art: "sable", text: "I will walk the Veil with you. Not for her. For the valley.", after: () => { f.sableJoined = true; note("Sable joined the lantern road."); showToast("Sable walks with you."); } },
    ]);
    return;
  }
  if (npc.id === "vesper") {
    startDialogue([
      { name: "Vesper", art: "warden", text: "Little wick. You lit every lantern I dimmed. Do you know why the valley sleeps?" },
      { name: "Kaia", art: "kaia", text: "Because someone decided the night should belong to them." },
      { name: "Vesper", art: "warden", text: "Then come closer. Let the eclipse finish its sentence.", after: () => { state.pendingFoe = "vesper"; startBattle([{ ...ENEMIES.warden, uid: "vesper", boss: true }], true); } },
    ]);
  }
}

function beginEnding() {
  setScene("ending");
  audio.startMusic("dawn");
  document.getElementById("ending-text").textContent = "Kaia returns the stolen light to every bloom. Vesper’s eclipse folds into morning. Hearthmere keeps its lanterns, and a warden keeps her promise.";
  saveGame();
}

function note(t) {
  if (!state.journal.includes(t)) state.journal.push(t);
}

function openShop() {
  const f = state.flags;
  const stock = ["honey", "oil", "petal"];
  if (f.walkClear) stock.push("tonic", "reedblade", "marshcloak", "charm");
  if (f.thornDown) stock.push("needle", "mantle", "moon");
  ui.shopGold.textContent = String(state.petals);
  ui.shopBody.innerHTML = stock.map((id) => {
    const it = ITEMS[id];
    return `<button type="button" class="list-btn" data-buy="${id}"><strong>${it.name}</strong> · ${it.price} petals<small>${it.desc}</small></button>`;
  }).join("");
  ui.shopBody.querySelectorAll("[data-buy]").forEach((b) => {
    b.onclick = () => buy(b.getAttribute("data-buy"));
  });
  setScene("shop");
}

function buy(id) {
  const it = ITEMS[id];
  if (state.petals < it.price) { showToast("Not enough petals."); return; }
  state.petals -= it.price;
  if (it.kind === "weapon" || it.kind === "cloak" || it.kind === "charm") {
    addItem(id);
    showToast(`${it.name} bought. Equip it from Gear.`);
  } else addItem(id);
  ui.shopGold.textContent = String(state.petals);
  audio.sfx("ok");
}

function startBattle(list, boss) {
  const enemies = list.map((e, i) => ({ ...e, uid: e.uid || `e${i}`, maxHp: e.hp, hp: e.hp }));
  state.battle = {
    enemies,
    boss: !!boss,
    turn: "hero",
    ward: 0,
    partyWard: 0,
    heroHex: 0,
    flashEnemy: null,
    flashHero: null,
    fx: null,
    beat: null,
    pulse: 0,
    shake: 0,
    sable: state.flags.sableJoined,
    sableHp: 90 + state.level * 8,
    sableMax: 90 + state.level * 8,
    log: "A lantern-flare splits the dusk.",
  };
  setScene("combat");
  audio.startMusic(boss ? "boss" : "combat");
  renderCombat();
}

function livingEnemies() {
  return state.battle.enemies.filter((e) => e.hp > 0);
}

function renderCombat() {
  const b = state.battle;
  if (!b || state.scene !== "combat") return;
  const st = stats();
  ui.enemyPlate.innerHTML = b.enemies.map((e) => `
    <div class="row"><span>${e.name}</span><span>${Math.max(0, e.hp)}/${e.maxHp}</span></div>
    <div class="bar hp"><span style="width:${Math.max(0, e.hp / e.maxHp) * 100}%"></span></div>
  `).join("");
  ui.partyPlate.innerHTML = `
    <div class="row"><span>Kaia · Lv ${state.level}</span><span>${state.hp}/${st.maxHp}</span></div>
    <div class="bar hp"><span style="width:${(state.hp / st.maxHp) * 100}%"></span></div>
    <div class="row"><span>Focus</span><span>${state.fo}/${st.maxFo}</span></div>
    <div class="bar fo"><span style="width:${(state.fo / st.maxFo) * 100}%"></span></div>
    ${b.sable ? `<div class="row"><span>Sable</span><span>${b.sableHp}/${b.sableMax}</span></div><div class="bar hp"><span style="width:${(b.sableHp / b.sableMax) * 100}%"></span></div>` : ""}
    <div class="row"><span>${b.log}</span></div>
  `;
  ui.subcmds.classList.add("hidden");
  ui.cmds.innerHTML = "";
  if (b.turn !== "hero") {
    ui.cmds.innerHTML = `<button class="cmd" disabled>Waiting…</button>`;
    return;
  }
  const acts = [
    ["Strike", () => heroArt("strike")],
    ["Arts", openArts],
    ["Items", openBattleItems],
    ["Guard", () => heroArt("ward")],
  ];
  if (!b.boss) acts.push(["Flee", tryFlee]);
  acts.forEach(([label, fn]) => {
    const btn = document.createElement("button");
    btn.className = label === "Flee" ? "cmd span" : "cmd";
    btn.textContent = label;
    btn.onclick = fn;
    ui.cmds.appendChild(btn);
  });
}

function openArts() {
  const known = Object.values(ARTS).filter((a) => a.id !== "strike" && a.id !== "sablecut" && a.id !== "sableward" && (!a.unlock || state.level >= a.unlock));
  ui.subcmds.classList.remove("hidden");
  ui.subcmds.innerHTML = known.map((a) => `<button type="button" class="list-btn" data-art="${a.id}"><strong>${a.name}</strong> · ${a.cost} Focus<small>${a.desc}</small></button>`).join("") +
    `<button type="button" class="tiny-btn" id="sub-back">Back</button>`;
  ui.subcmds.querySelectorAll("[data-art]").forEach((b) => b.onclick = () => heroArt(b.getAttribute("data-art")));
  document.getElementById("sub-back").onclick = renderCombat;
}

function openBattleItems() {
  const ids = Object.keys(state.bag).filter((id) => state.bag[id] > 0 && ["heal", "focus", "full", "cleanse"].includes(ITEMS[id].kind));
  ui.subcmds.classList.remove("hidden");
  ui.subcmds.innerHTML = (ids.length ? ids.map((id) => `<button type="button" class="list-btn" data-item="${id}">${ITEMS[id].name} ×${state.bag[id]}<small>${ITEMS[id].desc}</small></button>`).join("") : "<p>No battle items.</p>") +
    `<button type="button" class="tiny-btn" id="sub-back">Back</button>`;
  ui.subcmds.querySelectorAll("[data-item]").forEach((b) => b.onclick = () => {
    if (useItem(b.getAttribute("data-item"), true)) {
      state.battle.log = "Kaia drinks a bright draught.";
      afterHero();
    }
  });
  document.getElementById("sub-back").onclick = renderCombat;
}

function dmg(atk, def, power) {
  return Math.max(1, Math.round((atk * power - def * 0.45) * (0.9 + Math.random() * 0.2)));
}

function cueBattle(b, spec) {
  b.beat = { t: 0, dur: spec.dur || 0.92, ...spec };
  b.pulse = 1;
  b.shake = spec.shake || 0;
  b.fx = spec.color || null;
}

function heroArt(id) {
  const art = ARTS[id];
  const b = state.battle;
  if (art.cost > state.fo) { showToast("Not enough Focus."); return; }
  state.fo -= art.cost;
  const st = stats();
  if (art.kind === "ward") {
    b.ward = 1;
    b.log = "Ward Light folds around Kaia.";
    cueBattle(b, { who: "kaia", target: "kaia", kind: "ward", art: id, color: "rgba(170,230,220,.9)", shake: 1.2 });
    audio.sfx("ward");
  } else if (art.kind === "heal") {
    state.hp = Math.min(st.maxHp, state.hp + art.power + state.level * 2);
    b.log = "Hearth Mend steadies her breath.";
    cueBattle(b, { who: "kaia", target: "kaia", kind: "heal", art: id, color: "rgba(255,214,150,.9)", shake: 0.8 });
    audio.sfx("heal");
  } else {
    const target = livingEnemies()[0];
    const hits = art.kind === "atk2" ? 2 : 1;
    let total = 0;
    for (let i = 0; i < hits; i++) {
      const d = dmg(st.atk, target.def, art.power);
      target.hp -= d;
      total += d;
    }
    b.flashEnemy = target.uid;
    const color = id === "nova" ? "rgba(255, 214, 140, .95)" : id === "burst" || id === "petal" ? "rgba(255, 176, 196, .95)" : "rgba(255,210,120,.92)";
    cueBattle(b, {
      who: "kaia",
      target: target.uid,
      kind: art.kind,
      art: id,
      color,
      shake: id === "nova" ? 7 : id === "strike" ? 3.4 : 4.6,
      dur: id === "nova" ? 0.96 : 0.86,
    });
    b.pops = [{ text: String(total), x: view.w * 0.72, y: view.h * 0.30, life: 1, color: "#ffe7b0" }];
    b.log = `${art.name} hits ${target.name} for ${total}.`;
    audio.sfx("hit");
  }
  afterHero();
}

function afterHero() {
  const b = state.battle;
  b.turn = "wait";
  renderCombat();
  setTimeout(() => {
    if (!state.battle || state.battle !== b) return;
    if (checkBattleEnd()) return;
    if (b.sable && b.sableHp > 0) sableTurn();
    else enemyTurn();
  }, 940);
}

function sableTurn() {
  const b = state.battle;
  if (!b) return;
  const target = livingEnemies()[0];
  if (!target) { checkBattleEnd(); return; }
  if (state.hp < stats().maxHp * 0.45) {
    b.partyWard = 1;
    b.log = "Sable draws a hush veil over you both.";
    cueBattle(b, { who: "sable", target: "sable", kind: "partyward", art: "sableward", color: "rgba(170,230,220,.9)", shake: 1 });
  } else {
    const d = dmg(12 + state.level * 2, target.def, 1.35);
    target.hp -= d;
    b.flashEnemy = target.uid;
    cueBattle(b, { who: "sable", target: target.uid, kind: "sable", art: "sablecut", color: "rgba(170, 236, 226, .95)", shake: 3.2 });
    b.pops = [{ text: String(d), x: view.w * 0.72, y: view.h * 0.30, life: 1, color: "#c9f3ee" }];
    b.log = `Sable’s Nightthread hits for ${d}.`;
    audio.sfx("hit");
  }
  renderCombat();
  setTimeout(() => {
    if (!state.battle || state.battle !== b) return;
    if (checkBattleEnd()) return;
    enemyTurn();
  }, 940);
}

function enemyTurn() {
  const b = state.battle;
  if (!b) return;
  const st = stats();
  for (const e of livingEnemies()) {
    const hitSable = b.sable && b.sableHp > 0 && Math.random() < 0.35;
    let d = dmg(e.atk, hitSable ? 8 : st.def, e.boss && Math.random() < 0.3 ? 1.45 : 1);
    if (!hitSable && b.ward) d = Math.round(d * 0.45);
    if (b.partyWard) d = Math.round(d * 0.6);
    if (hitSable) {
      b.sableHp -= d;
      b.flashHero = "sable";
      b.log = `${e.name} strikes Sable for ${d}.`;
      cueBattle(b, { who: e.uid, target: "sable", kind: "enemy", art: "enemy", color: "rgba(255,130,130,.92)", shake: e.boss ? 6 : 3.6 });
    } else {
      state.hp -= d;
      b.flashHero = "kaia";
      b.pops = [{ text: String(d), x: view.w * 0.32, y: view.h * 0.42, life: 1, color: "#f0a0b0" }];
      b.log = `${e.name} strikes Kaia for ${d}.`;
      cueBattle(b, { who: e.uid, target: "kaia", kind: "enemy", art: "enemy", color: "rgba(255,130,130,.92)", shake: e.boss ? 6.4 : 3.8 });
      if (e.hex && Math.random() < 0.35) b.heroHex = 2;
    }
    audio.sfx("hit");
  }
  b.ward = 0;
  b.partyWard = 0;
  if (b.heroHex) {
    state.hp -= 4;
    b.heroHex--;
    b.log += " Ash-hex smolders.";
  }
  renderCombat();
  if (state.hp <= 0) {
    audio.sfx("lose");
    setTimeout(() => setScene("gameover"), 500);
    return;
  }
  b.turn = "hero";
  b.flashEnemy = null;
  b.flashHero = null;
  setTimeout(() => {
    if (state.battle === b && state.scene === "combat") renderCombat();
  }, 940);
}

function checkBattleEnd() {
  if (livingEnemies().length) return false;
  winBattle();
  return true;
}

function tryFlee() {
  if (Math.random() < 0.65) {
    state.battle = null;
    setScene("explore");
    showToast("Kaia slips back into the lantern light.");
  } else {
    state.battle.log = "The path closes.";
    afterHero();
  }
}

function winBattle() {
  const b = state.battle;
  let xp = 0, petals = 0;
  b.enemies.forEach((e) => { xp += e.xp; petals += e.petals; });
  state.xp += xp;
  state.petals += petals;
  audio.sfx("win");
  const foeId = state.pendingFoe;
  if (foeId) state.defeated[foeId] = true;
  if (b.enemies.some((e) => e.id === "thorn")) {
    state.flags.thornDown = true;
    note("The Thorn Matron fell. The wild bloom named Vesper.");
  }
  if (b.enemies.some((e) => e.id === "archivist")) {
    state.flags.archivistDown = true;
    note("Archivist Null is silent. The eclipse seal is broken — and Sable waits.");
  }
  if (b.enemies.some((e) => e.id === "warden")) {
    state.flags.wardenDown = true;
    state.cloak = "wardcloak";
    note("The Eclipse Warden’s night is over.");
  }
  state.battle = null;
  const leveled = tryLevel();
  state.fo = stats().maxFo;
  state.hp = Math.min(stats().maxHp, state.hp + 12);
  if (state.flags.wardenDown && foeId === "vesper") {
    startDialogue([
      { name: "Vesper", art: "warden", text: "The night was only afraid of morning. Take the light back to the valley." },
      { name: "Kaia", art: "kaia", text: "Then let the lanterns sing. Hearthmere is waiting.", after: beginEnding },
    ]);
    saveGame();
    return;
  }
  if (state.area === "walk" && worldFoes().length === 0 && !state.flags.walkClear) {
    state.flags.walkClear = true;
    state.flags.lanternLit = true;
    note("The Lantern Walk sings again.");
    showToast("The path-lanterns catch.");
  }
  if (leveled) return;
  setScene("explore");
  showToast(`Victory · ${xp} XP · ${petals} petals`);
  saveGame();
}

function tryLevel() {
  let up = false;
  while (state.xp >= xpFor(state.level)) {
    state.xp -= xpFor(state.level);
    state.level++;
    const st = stats();
    state.hp = st.maxHp;
    state.fo = st.maxFo;
    up = true;
  }
  if (up) {
    document.getElementById("level-title").textContent = `Level ${state.level}`;
    document.getElementById("level-body").textContent = `HP ${stats().maxHp} · Focus ${stats().maxFo} · New arts may have opened.`;
    setScene("levelup");
    return true;
  }
  return false;
}

function nearTarget() {
  for (const n of worldNpcs()) {
    if (Math.hypot(n.x - state.px, n.y - state.py) < 72) return { kind: "talk", label: "Talk" };
  }
  for (const c of chests()) {
    if (Math.hypot(c.x - state.px, c.y - state.py) < 58) return { kind: "open", label: "Open" };
  }
  for (const ex of exits()) {
    if (Math.hypot(ex.x - state.px, ex.y - state.py) < 68) return { kind: "go", label: "Go" };
  }
  return { kind: "look", label: "Look" };
}

function interact() {
  const npcs = worldNpcs();
  for (const n of npcs) {
    if (Math.hypot(n.x - state.px, n.y - state.py) < 72) { talkTo(n); return; }
  }
  for (const c of chests()) {
    if (Math.hypot(c.x - state.px, c.y - state.py) < 58) {
      state.defeated[c.id] = true;
      const it = ITEMS[c.item];
      if (it.kind === "weapon" || it.kind === "cloak" || it.kind === "charm") addItem(c.item);
      else addItem(c.item);
      audio.sfx("ok");
      showToast(`Found ${it.name}.`);
      saveGame();
      return;
    }
  }
  for (const ex of exits()) {
    if (Math.hypot(ex.x - state.px, ex.y - state.py) < 68) {
      travel(ex);
      return;
    }
  }
  showToast("Nothing to wake here.");
}

function travel(ex) {
  hideToast();
  state.area = ex.to;
  state.px = ex.tx;
  state.py = ex.ty;
  state.moveTarget = null;
  state.pendingUse = null;
  if (ex.to === "hearth") restLantern();
  setScene("explore");
  showToast(ex.to === "hearth" ? "Hearthmere · the lantern is rested" : area().name);
  saveGame();
}

function updateExplore(dt) {
  const A = area();
  let vx = keys.stickX + (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
  let vy = keys.stickY + (keys.down ? 1 : 0) - (keys.up ? 1 : 0);
  const mag = Math.hypot(vx, vy);
  if (mag > 1) { vx /= mag; vy /= mag; }
  if (state.moveTarget && Math.hypot(vx, vy) < 0.15) {
    const dx = state.moveTarget.x - state.px;
    const dy = state.moveTarget.y - state.py;
    const d = Math.hypot(dx, dy);
    if (d < 8) {
      state.moveTarget = null;
      if (state.pendingUse) {
        const use = state.pendingUse;
        state.pendingUse = null;
        interact();
        return;
      }
    } else { vx = dx / d; vy = dy / d; }
  }
  const spd = 150;
  if (Math.hypot(vx, vy) > 0.12) {
    const nx = state.px + vx * spd * dt;
    const ny = state.py + vy * spd * dt;
    if (!blocked(nx, state.py)) state.px = nx;
    if (!blocked(state.px, ny)) state.py = ny;
    if (vx) state.face = vx < 0 ? -1 : 1;
    state.stepAcc += dt;
    if (state.stepAcc > 0.28) { audio.sfx("step"); state.stepAcc = 0; }
  }
  if (blocked(state.px, state.py)) {
    state.px = A.spawn.x;
    state.py = A.spawn.y;
  }
  state.cam.x = 0;
  state.cam.y = 0;

  for (const e of worldFoes()) {
    if (Math.hypot(e.x - state.px, e.y - state.py) < 34) {
      state.pendingFoe = e.id;
      const base = ENEMIES[e.kind];
      startBattle([{ ...base, uid: e.id }], !!base.boss);
      return;
    }
  }
}

function actorHeight(worldY, base) {
  const depth = 0.78 + (worldY / 1280) * 0.34;
  return base * depth * (sceneMap(view, area()).s / 0.72);
}

function heroMoving() {
  const stick = Math.hypot(keys.stickX, keys.stickY) > 0.12;
  return stick || keys.left || keys.right || keys.up || keys.down || !!state.moveTarget;
}

function actorLight(map, x, y, hero) {
  const near = lanternNear(map, state.area, x, y);
  const held = { x: hero.x + 18 * state.face, y: hero.y - 28, radius: 150, strength: 0.95 };
  if (!near || near.dist > 170) return held;
  const lantern = { x: near.x, y: near.y, radius: 150, strength: 0.7 };
  return near.dist < Math.hypot(held.x - x, held.y - y) ? lantern : held;
}

function drawExplore() {
  const ctx = view.ctx;
  const mood = area().mood;
  const map = drawWorld(ctx, area(), view, time, state.flags);
  const place = (x, y) => toScreen(map, x, y);
  for (const ex of exits()) {
    const p = place(ex.x, ex.y);
    glowExit(ctx, p.x, p.y);
  }
  for (const c of chests()) {
    const p = place(c.x, c.y);
    drawCache(ctx, p.x, p.y, time);
  }
  const hero = place(state.px, state.py);
  if (state.area === "marsh") drawMarshPath(ctx, map, time);

  const moving = heroMoving();
  const wet = state.area === "marsh";
  const drawList = [
    ...worldFoes().map((e) => ({ y: e.y, draw: () => {
      const p = place(e.x, e.y);
      drawActor(ctx, ENEMIES[e.kind].art, p.x, p.y, actorHeight(e.y, e.boss ? 190 : 124), time, -1, false, {
        mood, light: actorLight(map, p.x, p.y, hero), wet, phase: e.x,
      });
    } })),
    ...worldNpcs().map((n) => ({ y: n.y, draw: () => {
      const p = place(n.x, n.y);
      const tall = n.kind === "child" ? 118 : n.kind === "pell" ? 138 : 160;
      drawActor(ctx, n.kind, p.x, p.y, actorHeight(n.y, tall), time, 1, false, {
        mood, light: actorLight(map, p.x, p.y, hero), wet, phase: n.x,
      });
    } })),
    { y: state.py, draw: () => drawActor(ctx, "kaia", hero.x, hero.y, actorHeight(state.py, 172), time, state.face, false, {
      mood,
      light: { x: hero.x + 22 * state.face, y: hero.y - 34, radius: 140, strength: 1 },
      wet,
      moving,
      lantern: true,
      phase: 0.4,
    }) },
  ];
  if (state.flags.sableJoined && state.scene === "explore") {
    drawList.push({ y: state.py + 8, draw: () => {
      const p = place(state.px - 28 * state.face, state.py + 12);
      drawActor(ctx, "sable", p.x, p.y, actorHeight(state.py, 156), time, state.face, false, {
        mood, light: actorLight(map, p.x, p.y, hero), wet, moving, phase: 1.6,
      });
    } });
  }
  drawList.sort((a, b) => a.y - b.y).forEach((d) => d.draw());
  presentLight(ctx, view, mood, time, 0.36 + (moving ? 0.12 : 0), 1);
}

function glowExit(ctx, x, y) {
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  const g = ctx.createRadialGradient(x, y, 1, x, y, 22);
  g.addColorStop(0, "rgba(255,214,140,.42)");
  g.addColorStop(1, "rgba(255,214,140,0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(x, y, 20 + Math.sin(time * 3) * 2, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function renderMenu() {
  const tab = state.menuTab;
  const st = stats();
  if (tab === "status") {
    ui.menuBody.innerHTML = `
      <div class="stat-grid">
        <div class="stat">Level<br><strong>${state.level}</strong></div>
        <div class="stat">XP<br><strong>${state.xp} / ${xpFor(state.level)}</strong></div>
        <div class="stat">HP<br><strong>${state.hp} / ${st.maxHp}</strong></div>
        <div class="stat">Focus<br><strong>${state.fo} / ${st.maxFo}</strong></div>
        <div class="stat">Attack<br><strong>${st.atk}</strong></div>
        <div class="stat">Guard<br><strong>${st.def}</strong></div>
        <div class="stat">Speed<br><strong>${st.spd}</strong></div>
        <div class="stat">Petals<br><strong>${state.petals}</strong></div>
      </div>
      <p>Weapon: ${ITEMS[state.weapon].name}<br>Cloak: ${ITEMS[state.cloak].name}<br>Charm: ${state.charm ? ITEMS[state.charm].name : "None"}</p>
    `;
  } else if (tab === "gear") {
    const ids = Object.keys(state.bag).filter((id) => state.bag[id] > 0 && ["weapon", "cloak", "charm"].includes(ITEMS[id].kind));
    const equipped = [state.weapon, state.cloak, state.charm].filter(Boolean);
    const all = [...new Set([...equipped, ...ids])];
    ui.menuBody.innerHTML = all.map((id) => {
      const it = ITEMS[id];
      const on = state.weapon === id || state.cloak === id || state.charm === id;
      return `<button type="button" class="list-btn" data-eq="${id}"><strong>${it.name}</strong>${on ? " · worn" : ""}<small>${it.desc}</small></button>`;
    }).join("") || "<p>No spare gear.</p>";
    ui.menuBody.querySelectorAll("[data-eq]").forEach((b) => b.onclick = () => equip(b.getAttribute("data-eq")));
  } else if (tab === "items") {
    const ids = Object.keys(state.bag).filter((id) => state.bag[id] > 0 && ["heal", "focus", "full", "cleanse"].includes(ITEMS[id].kind));
    ui.menuBody.innerHTML = ids.map((id) => `<button type="button" class="list-btn" data-use="${id}">${ITEMS[id].name} ×${state.bag[id]}<small>${ITEMS[id].desc}</small></button>`).join("") || "<p>The satchel is quiet.</p>";
    ui.menuBody.querySelectorAll("[data-use]").forEach((b) => b.onclick = () => { useItem(b.getAttribute("data-use")); renderMenu(); });
  } else if (tab === "arts") {
    ui.menuBody.innerHTML = Object.values(ARTS).filter((a) => !a.id.startsWith("sable") && (!a.unlock || state.level >= a.unlock)).map((a) => `<div class="stat"><strong>${a.name}</strong><br>${a.desc} · ${a.cost} Focus</div>`).join("");
  } else if (tab === "journal") {
    ui.menuBody.innerHTML = state.journal.map((j) => `<p>• ${j}</p>`).join("");
  } else {
    ui.menuBody.innerHTML = `
      <p>Save the lantern’s memory on this phone. Continue from the title whenever you return.</p>
      <button type="button" class="gold-btn" id="do-save">Save Journey</button>
      <button type="button" class="ghost-btn" id="to-title" style="margin-top:8px;width:100%">Title Screen</button>
    `;
    document.getElementById("do-save").onclick = () => saveGame(true);
    document.getElementById("to-title").onclick = () => { saveGame(true); setScene("title"); refreshContinue(); };
  }
}

function equip(id) {
  const it = ITEMS[id];
  if (it.kind === "weapon") state.weapon = id;
  if (it.kind === "cloak") state.cloak = id;
  if (it.kind === "charm") state.charm = id;
  audio.sfx("ok");
  renderMenu();
}

function refreshContinue() {
  document.getElementById("btn-continue").disabled = !hasSave();
}

function loop(now) {
  const dt = Math.min(0.033, (now - last) / 1000);
  last = now;
  time += dt;
  if (toastTimer > 0) {
    toastTimer -= dt;
    if (toastTimer <= 0) ui.toast.classList.add("hidden");
  }
  if (state.scene === "explore") updateExplore(dt);
  if (state.battle?.pops) {
    state.battle.pops.forEach((p) => { p.life -= dt * 1.6; });
    state.battle.pops = state.battle.pops.filter((p) => p.life > 0);
  }
  if (state.battle) {
    const b = state.battle;
    if (b.beat) {
      b.beat.t += dt;
      if (b.beat.t >= b.beat.dur) b.beat = null;
    }
    if (b.pulse > 0) b.pulse = Math.max(0, b.pulse - dt * 1.8);
    if (b.shake > 0) b.shake = Math.max(0, b.shake - dt * 14);
  }
  if (state.scene === "explore") {
    const st = stats();
    const hp = document.getElementById("hud-hp");
    const fo = document.getElementById("hud-fo");
    if (hp) hp.style.width = `${Math.max(0, state.hp / st.maxHp) * 100}%`;
    if (fo) fo.style.width = `${Math.max(0, state.fo / st.maxFo) * 100}%`;
    const act = document.getElementById("btn-interact");
    if (act) act.textContent = nearTarget().label;
  }

  const ctx = view.ctx;
  ctx.clearRect(0, 0, view.w, view.h);
  if (state.scene === "title") drawTitleArt(ctx, view, time);
  else if (state.scene === "ending") drawEndingArt(ctx, view, time);
  else if (state.scene === "combat" && state.battle) drawCombatScene(ctx, view, time, state.battle, area().mood, state.area);
  else drawExplore();
  requestAnimationFrame(loop);
}

function layout() {
  const stage = document.getElementById("stage");
  canvas.style.width = "100%";
  canvas.style.height = "100%";
  view = resizeCanvas(canvas);
  view.ctx = canvas.getContext("2d");
}

function bindStick() {
  const zone = document.getElementById("stick-zone");
  const knob = document.getElementById("stick-knob");
  const base = document.getElementById("stick-base");
  let pid = null;
  const setKnob = (x, y) => {
    knob.style.left = `${33 + x * 28}px`;
    knob.style.top = `${33 + y * 28}px`;
  };
  const point = (e) => {
    if (typeof e.clientX === "number") return e;
    const list = [...(e.touches || []), ...(e.changedTouches || [])];
    return list.find((p) => p.identifier === pid) || list[0] || e;
  };
  const onMove = (e) => {
    if (pid === null) return;
    if (e.pointerId != null && e.pointerId !== pid) return;
    const t = point(e);
    if (typeof t.clientX !== "number") return;
    const r = base.getBoundingClientRect();
    let x = (t.clientX - (r.left + r.width / 2)) / (r.width / 2);
    let y = (t.clientY - (r.top + r.height / 2)) / (r.height / 2);
    const m = Math.hypot(x, y) || 1;
    if (m > 1) { x /= m; y /= m; }
    keys.stickX = x; keys.stickY = y;
    setKnob(x, y);
    state.moveTarget = null;
  };
  const end = () => { pid = null; keys.stickX = 0; keys.stickY = 0; setKnob(0, 0); };
  zone.addEventListener("pointerdown", (e) => { pid = e.pointerId; zone.setPointerCapture(pid); onMove(e); });
  zone.addEventListener("pointermove", onMove);
  zone.addEventListener("pointerup", end);
  zone.addEventListener("pointercancel", end);
}

function bindCanvasTap() {
  canvas.addEventListener("pointerdown", (e) => {
    if (state.scene !== "explore") return;
    const r = canvas.getBoundingClientRect();
    const world = toWorld(sceneMap(view, area()), e.clientX - r.left, e.clientY - r.top);
    const x = world.x;
    const y = world.y;
    const npc = worldNpcs().find((n) => Math.hypot(n.x - x, n.y - y) < 48);
    if (npc) {
      if (Math.hypot(npc.x - state.px, npc.y - state.py) < 72) { talkTo(npc); return; }
      state.moveTarget = { x: npc.x, y: npc.y + 16 };
      state.pendingUse = { kind: "npc", id: npc.id };
      return;
    }
    const chest = chests().find((n) => Math.hypot(n.x - x, n.y - y) < 36);
    if (chest) {
      if (Math.hypot(chest.x - state.px, chest.y - state.py) < 58) { interact(); return; }
      state.moveTarget = { x: chest.x, y: chest.y };
      state.pendingUse = { kind: "chest", id: chest.id };
      return;
    }
    const ex = exits().find((n) => Math.hypot(n.x - x, n.y - y) < 44);
    if (ex) {
      if (Math.hypot(ex.x - state.px, ex.y - state.py) < 68) { travel(ex); return; }
      state.moveTarget = { x: ex.x, y: ex.y };
      state.pendingUse = { kind: "exit" };
      return;
    }
    state.pendingUse = null;
    state.moveTarget = { x, y };
  });
}

function bindUi() {
  document.getElementById("btn-new").onclick = async () => {
    await audio.unlock();
    Object.assign(state, freshState());
    state.flags.intro = false;
    setScene("explore");
    startDialogue([
      { name: "Mira", art: "mira", text: "The cliff wind is kind tonight. Your lantern is not." },
      { name: "Mira", art: "mira", text: "Kaia. The first lantern would not catch. Hearthmere has never gone dark on a warden’s first dusk." },
      { name: "Kaia", art: "kaia", text: "Then I’ll walk the gardens and wake the blooms myself." },
      { name: "Mira", art: "mira", text: "Take the Lantern Walk. Clear the glimmer-moths. When the path-lanterns answer, come home.", after: () => { state.flags.intro = true; note("Walk the Lantern Walk and wake the path blooms."); } },
    ]);
  };
  document.getElementById("btn-continue").onclick = async () => {
    await audio.unlock();
    if (loadGame()) setScene("explore");
  };
  document.getElementById("btn-menu").onclick = () => { state.menuTab = "status"; renderMenu(); setScene("menu"); };
  document.getElementById("btn-close-menu").onclick = () => setScene("explore");
  document.getElementById("btn-close-shop").onclick = () => setScene("explore");
  document.getElementById("btn-interact").onclick = interact;
  ui.dlgNext.onclick = advanceDialogue;
  document.getElementById("level-ok").onclick = () => { setScene("explore"); saveGame(); };
  document.getElementById("ending-title").onclick = () => { setScene("title"); refreshContinue(); };
  document.getElementById("retry-btn").onclick = () => {
    const st = stats();
    state.hp = st.maxHp;
    state.fo = st.maxFo;
    state.battle = null;
    state.area = "hearth";
    state.px = 360;
    state.py = 830;
    setScene("explore");
    showToast("Mira rekindles your lantern in Hearthmere.");
  };
  document.getElementById("giveup-btn").onclick = () => { setScene("title"); refreshContinue(); };
  document.getElementById("menu-tabs").onclick = (e) => {
    const tab = e.target.getAttribute("data-tab");
    if (!tab) return;
    state.menuTab = tab;
    [...document.querySelectorAll(".tab")].forEach((t) => t.classList.toggle("on", t.getAttribute("data-tab") === tab));
    renderMenu();
  };
  window.addEventListener("resize", layout);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) audio.unlock(); });
  const unlockOnce = () => { audio.unlock(); };
  document.addEventListener("pointerdown", unlockOnce, { once: true });
  document.querySelector(".dlg-card").addEventListener("pointerdown", (e) => {
    if (e.target.closest("button")) return;
    advanceDialogue();
  });
  const setKey = (e, down) => {
    const k = e.key.toLowerCase();
    if (k === "arrowleft" || k === "a") keys.left = down;
    else if (k === "arrowright" || k === "d") keys.right = down;
    else if (k === "arrowup" || k === "w") keys.up = down;
    else if (k === "arrowdown" || k === "s") keys.down = down;
    else if (down && (k === "e" || k === " ")) {
      if (state.scene === "explore") interact();
      else if (state.scene === "dialogue") advanceDialogue();
    } else return;
    if (down) state.moveTarget = null;
    e.preventDefault();
  };
  window.addEventListener("keydown", (e) => setKey(e, true));
  window.addEventListener("keyup", (e) => setKey(e, false));
}

layout();
bindStick();
bindCanvasTap();
bindUi();
refreshContinue();
setScene("title");
loadArt().then(() => requestAnimationFrame(loop));

window.Asterbloom = {
  state,
  startBattle,
  saveGame,
  loadGame,
  travelTo(id, x, y) {
    hideToast();
    state.area = id;
    state.px = x ?? AREAS[id].spawn.x;
    state.py = y ?? AREAS[id].spawn.y;
    setScene("explore");
  },
  grantProgress() {
    state.flags.intro = true;
    state.flags.walkClear = true;
    state.flags.lanternLit = true;
    state.flags.marshOpen = true;
    state.flags.thornDown = true;
    state.flags.archiveOpen = true;
    state.flags.archivistDown = true;
    state.flags.sableJoined = true;
    state.flags.veilOpen = true;
    state.level = 6;
    const st = stats();
    state.hp = st.maxHp;
    state.fo = st.maxFo;
    state.weapon = "starbrand";
  },
};
