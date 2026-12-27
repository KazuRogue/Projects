export const SAVE_KEY = "asterbloom-save-v1";

export const ITEMS = {
  honey: { id: "honey", name: "Honey Drop", kind: "heal", power: 42, price: 18, desc: "A warm drop of cliff-honey. Restores 42 HP." },
  oil: { id: "oil", name: "Lantern Oil", kind: "focus", power: 18, price: 16, desc: "Clear oil for a tired wick. Restores 18 Focus." },
  tonic: { id: "tonic", name: "Bloom Tonic", kind: "full", power: 1, price: 48, desc: "Petal-steeped tonic. Fully restores HP and Focus." },
  petal: { id: "petal", name: "Soot Petal", kind: "cleanse", power: 1, price: 14, desc: "Wipes ash-hex and dimming from a warden." },
  wick: { id: "wick", name: "Warden Wick", kind: "weapon", atk: 4, price: 0, desc: "Kaia’s first lantern-rod. Simple, honest light." },
  reedblade: { id: "reedblade", name: "Reedblade", kind: "weapon", atk: 9, price: 70, desc: "Marsh-silver edge. Cuts mist as well as vine." },
  needle: { id: "needle", name: "Archive Needle", kind: "weapon", atk: 14, price: 120, desc: "A star-chart stylus that strikes like a rapier." },
  starbrand: { id: "starbrand", name: "Starbrand", kind: "weapon", atk: 20, price: 0, desc: "Forged from a restored bloom. Sings at dusk." },
  cloak: { id: "cloak", name: "Travel Cloak", kind: "cloak", def: 3, price: 0, desc: "Teal wool, patched at the hem." },
  marshcloak: { id: "marshcloak", name: "Marshweave", kind: "cloak", def: 7, price: 64, desc: "Reed-thread that sheds hex-mist." },
  mantle: { id: "mantle", name: "Archive Mantle", kind: "cloak", def: 11, price: 110, desc: "Indigo cloth lined with quiet gold." },
  wardcloak: { id: "wardcloak", name: "Dawn Mantle", kind: "cloak", def: 16, price: 0, desc: "Woven after the eclipse broke." },
  charm: { id: "charm", name: "Pollen Charm", kind: "charm", spd: 2, price: 40, desc: "Keeps the feet light on wet stone." },
  moon: { id: "moon", name: "Moon Thread", kind: "charm", def: 3, spd: 2, price: 80, desc: "A silver knot from Mira’s loom." },
  quiet: { id: "quiet", name: "Quiet Star", kind: "charm", atk: 3, focus: 8, price: 100, desc: "Holds a hush of archive-light." },
};

export const ARTS = {
  strike: { id: "strike", name: "Lantern Strike", cost: 0, power: 1, kind: "atk", desc: "A sure cut of wick-light." },
  burst: { id: "burst", name: "Bloom Burst", cost: 6, power: 1.55, kind: "atk", unlock: 2, desc: "Petals detonate in a warm ring." },
  ward: { id: "ward", name: "Ward Light", cost: 5, power: 0, kind: "ward", unlock: 1, desc: "Raise a lantern-veil. Softens the next blow." },
  petal: { id: "petal", name: "Petal Dance", cost: 8, power: 0.85, kind: "atk2", unlock: 3, desc: "Two quick arcs of living bloom." },
  mend: { id: "mend", name: "Hearth Mend", cost: 7, power: 36, kind: "heal", unlock: 2, desc: "Kindle warmth back into the body." },
  nova: { id: "nova", name: "Aster Nova", cost: 14, power: 2.3, kind: "atk", unlock: 5, desc: "The valley’s name, spoken as light." },
  sablecut: { id: "sablecut", name: "Nightthread", cost: 5, power: 1.4, kind: "atk", desc: "Sable’s quiet cut." },
  sableward: { id: "sableward", name: "Hush Veil", cost: 6, power: 0, kind: "partyward", desc: "Sable folds shadow into shelter." },
};

export const ENEMIES = {
  moth: { id: "moth", name: "Glimmer Moth", hp: 28, atk: 8, def: 2, spd: 9, xp: 12, petals: 8, art: "moth" },
  sprite: { id: "sprite", name: "Wick Sprite", hp: 24, atk: 9, def: 1, spd: 12, xp: 11, petals: 7, art: "sprite" },
  reed: { id: "reed", name: "Reed Wisp", hp: 40, atk: 12, def: 4, spd: 8, xp: 18, petals: 12, art: "reed", hex: true },
  briar: { id: "briar", name: "Briarling", hp: 48, atk: 13, def: 6, spd: 6, xp: 20, petals: 13, art: "briar" },
  ink: { id: "ink", name: "Inkshade", hp: 56, atk: 16, def: 7, spd: 10, xp: 26, petals: 16, art: "ink", hex: true },
  mite: { id: "mite", name: "Crystal Mite", hp: 62, atk: 17, def: 9, spd: 7, xp: 28, petals: 18, art: "mite" },
  knight: { id: "knight", name: "Eclipse Knight", hp: 78, atk: 20, def: 11, spd: 9, xp: 36, petals: 22, art: "knight" },
  thorn: { id: "thorn", name: "Thorn Matron", hp: 210, atk: 18, def: 8, spd: 8, xp: 90, petals: 60, art: "thorn", boss: true, hex: true },
  archivist: { id: "archivist", name: "Archivist Null", hp: 260, atk: 22, def: 10, spd: 11, xp: 120, petals: 80, art: "archivist", boss: true },
  warden: { id: "warden", name: "Eclipse Warden", hp: 360, atk: 26, def: 12, spd: 12, xp: 200, petals: 120, art: "warden", boss: true },
};

export const AREAS = {
  hearth: {
    id: "hearth",
    name: "Hearthmere",
    sub: "Cliff sanctuary of lanterns",
    w: 720,
    h: 1280,
    mood: "dusk",
    town: true,
    spawn: { x: 360, y: 830 },
  },
  walk: {
    id: "walk",
    name: "Lantern Walk",
    sub: "Gardens above the cloud sea",
    w: 720,
    h: 1280,
    mood: "twilight",
    spawn: { x: 348, y: 1236 },
  },
  marsh: {
    id: "marsh",
    name: "Reedmarsh",
    sub: "Where wild blooms whisper",
    w: 720,
    h: 1280,
    mood: "moon",
    spawn: { x: 360, y: 1180 },
  },
  archive: {
    id: "archive",
    name: "Sky Archive",
    sub: "Ruined halls of quiet stars",
    w: 720,
    h: 1280,
    mood: "indigo",
    spawn: { x: 360, y: 1180 },
  },
  veil: {
    id: "veil",
    name: "The Veil Below",
    sub: "Crystal caverns under the cliff",
    w: 720,
    h: 1280,
    mood: "crystal",
    spawn: { x: 360, y: 1180 },
  },
  sanctum: {
    id: "sanctum",
    name: "Eclipse Sanctum",
    sub: "The wound in the sky",
    w: 720,
    h: 1280,
    mood: "eclipse",
    spawn: { x: 360, y: 1060 },
  },
};

export function xpFor(level) {
  return Math.round(28 + level * 22 + level * level * 6);
}

export function baseStats(level) {
  return {
    maxHp: 70 + level * 14,
    maxFo: 18 + level * 3,
    atk: 10 + level * 2,
    def: 5 + level,
    spd: 8 + Math.floor(level / 2),
  };
}
