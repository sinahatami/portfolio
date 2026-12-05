/**
 * The night harbour behind the name: Genoa from the sea, with the old town
 * climbing the hill, the port's cranes, the Matitone tower and the Lanterna
 * on its rock. Pure geometry from a seed, so the town is the same on every
 * visit and at every size; the home page scene and the social image both
 * draw from it. Coordinates are CSS pixels with y pointing down.
 */

export interface Point {
  x: number;
  y: number;
}

export interface HarborInput {
  width: number;
  height: number;
  /** The lantern: level with the middle of the name, so the beam crosses it. */
  light: Point;
  /** The waterline. */
  water: number;
  /** Narrow screens: narrower buildings, one crane, no ferry. */
  compact?: boolean;
  seed?: number;
}

export interface Reflection {
  x: number;
  /** Dashes in the column of light under the window. */
  count: number;
  alpha: number;
  phase: number;
}

export interface Lighthouse {
  /** Both stages and their terraces, floodlit from below. */
  body: string;
  crenels: string;
  /** The side in shade. */
  shade: string;
  slits: string;
  /** Genoa's shield on the upper stage: white with a red cross. */
  shield: string;
  cross: string;
  lantern: { x: number; y: number; width: number; height: number };
  /** The lantern room's frame: sill, head and two glazing bars. */
  frame: string;
  cupola: string;
  rock: string;
}

export interface HarborScene {
  width: number;
  height: number;
  water: number;
  light: Point;
  hills: string;
  /** The upper town and its hillside as one mass. */
  town: string;
  basilica: string;
  /** The lower town along the quay. */
  quay: string;
  /** The Matitone, Genoa's pencil-shaped tower. */
  pencil: string;
  ferry: string | null;
  cranes: { path: string; beacon: Point }[];
  breakwaters: string;
  harbourLights: { green: Point; red: Point };
  windows: { dim: Point[]; warm: Point[]; bright: Point[] };
  /** Windows that go dark now and then. */
  flickers: Point[];
  lighthouse: Lighthouse;
  reflections: Reflection[];
}

/** Small, fast, seeded random numbers (mulberry32). */
export function seededRandom(seed: number): () => number {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const r1 = (n: number) => Math.round(n * 10) / 10;

/** Window lights as one path of 2×3 rectangles. */
export function windowPath(points: Point[]): string {
  return points.map(({ x, y }) => `M${r1(x)} ${r1(y)}h2v3h-2Z`).join("");
}

export function buildHarbor({
  width: W,
  height: H,
  light: P,
  water,
  compact = false,
  seed = 11,
}: HarborInput): HarborScene {
  const random = seededRandom(seed);
  const windows: HarborScene["windows"] = { dim: [], warm: [], bright: [] };
  const addWindows = (
    x: number,
    y: number,
    w: number,
    h: number,
    chance: number
  ) => {
    for (let wy = y + 4; wy < y + h - 4; wy += 6.5) {
      for (let wx = x + 3; wx < x + w - 3; wx += 4.6) {
        const roll = random();
        if (roll >= chance) continue;
        const tone =
          roll < chance * 0.22
            ? windows.bright
            : roll < chance * 0.62
              ? windows.warm
              : windows.dim;
        tone.push({ x: wx, y: wy });
      }
    }
  };
  // A building: flat, pitched, or with a small tower on the roof.
  const building = (x: number, base: number, w: number, h: number) => {
    const roll = random();
    let d = `M${r1(x)} ${r1(base)}V${r1(base - h)}`;
    if (roll < 0.34) d += `L${r1(x + w / 2)} ${r1(base - h - w * 0.32)}`;
    else if (roll < 0.4 && w > 14) {
      d += `H${r1(x + w * 0.35)}V${r1(base - h - 9)}H${r1(x + w * 0.65)}V${r1(base - h)}`;
    }
    return `${d}L${r1(x + w)} ${r1(base - h)}V${r1(base)}Z`;
  };

  // The Apennines behind the city.
  const hillY = (x: number) =>
    water -
    H *
      (0.25 +
        0.05 * Math.sin((x / W) * 2.4 + 0.8) +
        0.024 * Math.sin((x / W) * 6.1 + 2.1) +
        0.01 * Math.sin((x / W) * 17 + 1)) +
    (x / W) * H * 0.11;
  let hills = `M0 ${r1(water)}`;
  for (let x = 0; x <= W + 8; x += 8) hills += `L${x} ${r1(hillY(x))}`;
  hills += `L${r1(W)} ${r1(water)}Z`;
  for (let i = 0; i < W / 30; i++) {
    const x = random() * W * 0.82;
    const y = hillY(x) + 8 + random() * 50;
    if (y < water - 60) windows.dim.push({ x, y });
  }

  // The upper town climbing the hill, drawn with its hillside as one mass.
  const upY = (x: number) =>
    water -
    H * (0.115 + 0.045 * Math.sin((x / W) * 3.3 + 0.2)) +
    Math.max(0, x / W - 0.5) * H * 0.3;
  let town = `M-10 ${r1(water)}`;
  for (let x = -10; x <= W * 0.8; x += 10) town += `L${x} ${r1(upY(x) + 4)}`;
  town += `L${r1(W * 0.8)} ${r1(water)}Z`;
  for (let x = -10; x < W * 0.77; ) {
    const w = (compact ? 8 : 10) + random() * 16;
    const h = 10 + random() * 24;
    const base = upY(x) + 6;
    if (random() < 0.05) {
      // A bell tower.
      town += `M${r1(x)} ${r1(base)}V${r1(base - h - 34)}l3.5 -9l3.5 9V${r1(base)}Z`;
      x += 9;
      continue;
    }
    town += building(x, base, w, h);
    addWindows(x, base - h, w, h, 0.2);
    x += w * (0.62 + random() * 0.42);
  }

  // Carignano's dome and its two bell towers, on the hill.
  const cx = W * 0.27;
  const cb = upY(cx) - 10;
  const basilica =
    `M${r1(cx - 32)} ${r1(cb + 20)}h64v-28h-64Z` +
    `M${r1(cx - 15)} ${r1(cb - 8)}h30v-14h-30Z` +
    `M${r1(cx - 16)} ${r1(cb - 22)}a16 18 0 0 1 32 0Z` +
    `M${r1(cx - 2.5)} ${r1(cb - 40)}h5v-10h-5Z` +
    `M${r1(cx - 32)} ${r1(cb - 8)}h8v-30h-8Z` +
    `M${r1(cx + 24)} ${r1(cb - 8)}h8v-30h-8Z` +
    `M${r1(cx - 31)} ${r1(cb - 38)}l3 -7 3 7Z` +
    `M${r1(cx + 25)} ${r1(cb - 38)}l3 -7 3 7Z`;

  // The lower town along the quay.
  let quay = "";
  for (let x = -10; x < W * 0.6; ) {
    const w = 16 + random() * 28;
    const h = 24 + random() * (compact ? 30 : 52);
    quay += building(x, water - 2, w, h);
    addWindows(x, water - 2 - h, w, h, 0.3);
    x += w + random() * 1.5;
  }

  // Port cranes, each with a red warning light.
  const cranes = (compact ? [0.64] : [0.61, 0.655, 0.7]).map((k) => {
    const x = W * k;
    const top = water - 66 - random() * 18;
    const path =
      `M${r1(x - 11)} ${r1(water - 2)}L${r1(x - 4)} ${r1(top)}` +
      `M${r1(x + 11)} ${r1(water - 2)}L${r1(x + 4)} ${r1(top)}` +
      `M${r1(x - 7)} ${r1((water + top) / 2)}H${r1(x + 7)}` +
      `M${r1(x - 44)} ${r1(top + 2)}H${r1(x + 36)}` +
      `M${r1(x - 4)} ${r1(top)}l-8 -14M${r1(x + 4)} ${r1(top)}l8 -14` +
      `M${r1(x - 12)} ${r1(top - 14)}h24`;
    return { path, beacon: { x, y: top - 16 } };
  });

  // The Matitone, beside the lighthouse.
  const mx = W * 0.79;
  const mw = compact ? 16 : 24;
  const mh = (water - P.y) * 0.6;
  const pencil = `M${r1(mx - mw / 2)} ${r1(water - 2)}V${r1(water - mh)}L${r1(mx)} ${r1(water - mh - 32)}L${r1(mx + mw / 2)} ${r1(water - mh)}V${r1(water - 2)}Z`;
  for (let y = water - mh + 6; y < water - 8; y += 6) {
    if (random() < 0.5) {
      windows.warm.push({ x: mx - mw / 2 + 3 + random() * (mw - 8), y });
    }
  }

  // A ferry at the quay.
  let ferry: string | null = null;
  if (!compact) {
    const fx = W * 0.43;
    const fw = W * 0.12;
    ferry =
      `M${r1(fx)} ${r1(water - 1)}h${r1(fw)}l-10 -16h${r1(-fw + 18)}Z` +
      `M${r1(fx + 20)} ${r1(water - 17)}h${r1(fw * 0.62)}v-12h${r1(-fw * 0.62)}Z` +
      `M${r1(fx + fw * 0.5)} ${r1(water - 29)}h12v-10h-12Z`;
    for (let x = fx + 16; x < fx + fw - 14; x += 7) {
      windows.bright.push({ x, y: water - 10 });
    }
    for (let x = fx + 24; x < fx + fw * 0.62 + 14; x += 6) {
      if (random() < 0.7) windows.warm.push({ x, y: water - 24 });
    }
  }

  // The harbour entrance: a green light and a red one on the breakwaters.
  const gx = W * 0.34;
  const rx = W * 0.385;
  const breakwaters = `M${r1(gx - 50)} ${r1(water + 1)}h50v-5h-50Z M${r1(rx)} ${r1(water + 1)}h56v-5h-56Z`;
  const harbourLights = {
    green: { x: gx, y: water - 9 },
    red: { x: rx, y: water - 9 },
  };

  const flickers: Point[] = [];
  for (let i = 0; i < 22 && windows.warm.length > 0; i++) {
    const pick = windows.warm[Math.floor(random() * windows.warm.length)];
    if (pick) flickers.push(pick);
  }

  const lighthouse = buildLighthouse(W, P, water, compact);

  // Columns of light on the water under the windows nearest the sea.
  const shuffle = seededRandom(seed + 2);
  const reflections = [...windows.warm, ...windows.bright]
    .filter((p) => p.y > water - 80)
    .map((p) => ({ p, k: shuffle() }))
    .sort((a, b) => a.k - b.k)
    .slice(0, compact ? 24 : 56)
    .map(({ p }) => ({
      x: p.x,
      count: 5 + Math.floor(shuffle() * 10),
      alpha: 0.25 + shuffle() * 0.35,
      phase: shuffle() * Math.PI * 2,
    }));

  return {
    width: W,
    height: H,
    water,
    light: P,
    hills,
    town,
    basilica,
    quay,
    pencil,
    ferry,
    cranes,
    breakwaters,
    harbourLights,
    windows,
    flickers,
    lighthouse,
    reflections,
  };
}

/**
 * The Lanterna: two square stages with crenellated terraces, the lantern
 * room on top, on a low rock. Sized so the lantern sits on the light point.
 */
function buildLighthouse(
  W: number,
  P: Point,
  water: number,
  compact: boolean
): Lighthouse {
  const reach = water - P.y;
  const bw = Math.max(compact ? 20 : 28, reach * 0.12);
  const lh = Math.max(12, Math.min(24, reach * 0.068));
  const rockTop = water - 14;
  const T = rockTop - (P.y + lh / 2);
  // The two stages and their 5px terraces fill the height exactly, so the
  // lantern room sits on the upper terrace with no sky between.
  const s1 = (T - 10) * 0.54;
  const s2 = (T - 10) * 0.46;
  const y1 = rockTop - s1;
  const y2 = y1 - 5 - s2;
  const w1 = bw;
  const w2 = bw * 0.84;
  const w3 = bw * 0.52;
  const x = P.x;

  const body =
    `M${r1(x - w1 / 2)} ${r1(rockTop)}V${r1(y1)}h${r1(w1)}V${r1(rockTop)}Z` +
    `M${r1(x - w1 / 2 - 4)} ${r1(y1)}h${r1(w1 + 8)}v-5h${r1(-w1 - 8)}Z` +
    `M${r1(x - w2 / 2)} ${r1(y1 - 5)}V${r1(y2)}h${r1(w2)}V${r1(y1 - 5)}Z` +
    `M${r1(x - w2 / 2 - 4)} ${r1(y2)}h${r1(w2 + 8)}v-5h${r1(-w2 - 8)}Z`;
  let crenels = "";
  for (const [top, span] of [
    [y1 - 5, w1 + 8],
    [y2 - 5, w2 + 8],
  ] as const) {
    for (let cx = x - span / 2; cx < x + span / 2 - 2; cx += 5) {
      crenels += `M${r1(cx)} ${r1(top)}h3v-3h-3Z`;
    }
  }
  const shade =
    `M${r1(x - w1 / 2)} ${r1(rockTop)}V${r1(y1)}h${r1(w1 * 0.18)}V${r1(rockTop)}Z` +
    `M${r1(x - w2 / 2)} ${r1(y1 - 5)}V${r1(y2)}h${r1(w2 * 0.18)}V${r1(y1 - 5)}Z`;
  const slits = `M${r1(x - 1)} ${r1(y1 + s1 * 0.3)}h2v7h-2Z M${r1(x - 1)} ${r1(y1 + s1 * 0.62)}h2v7h-2Z`;
  const shield = `M${r1(x - 5)} ${r1(y2 + 12)}h10v12h-10Z`;
  const cross = `M${r1(x - 0.9)} ${r1(y2 + 12)}h1.8v12h-1.8Z M${r1(x - 5)} ${r1(y2 + 17.1)}h10v1.8h-10Z`;
  const lx = x - w3 / 2;
  const ly = P.y - lh / 2;
  const frame =
    `M${r1(lx - 1)} ${r1(ly + lh - 2)}h${r1(w3 + 2)}v2h${r1(-w3 - 2)}Z` +
    `M${r1(lx)} ${r1(ly)}h${r1(w3)}v1.5h${r1(-w3)}Z` +
    `M${r1(lx + w3 / 3 - 0.6)} ${r1(ly)}h1.2v${r1(lh)}h-1.2Z` +
    `M${r1(lx + (w3 * 2) / 3 - 0.6)} ${r1(ly)}h1.2v${r1(lh)}h-1.2Z`;
  const cupola =
    `M${r1(x - w3 / 2 - 2)} ${r1(P.y - lh / 2)}a${r1(w3 / 2 + 2)} ${r1(lh * 0.6)} 0 0 1 ${r1(w3 + 4)} 0Z` +
    `M${r1(x - 0.8)} ${r1(P.y - lh / 2 - lh * 0.6 - 7)}h1.6v8h-1.6Z`;
  const rock = `M${r1(x - W * 0.09)} ${r1(water + 1)}C${r1(x - 60)} ${r1(water - 3)} ${r1(x - 40)} ${r1(rockTop)} ${r1(x - bw)} ${r1(rockTop)}H${r1(x + bw)}C${r1(x + 46)} ${r1(rockTop)} ${r1(x + 70)} ${r1(water - 3)} ${r1(x + W * 0.08)} ${r1(water + 1)}Z`;

  return {
    body,
    crenels,
    shade,
    slits,
    shield,
    cross,
    lantern: { x: lx, y: ly, width: w3, height: lh },
    frame,
    cupola,
    rock,
  };
}

/* ------------------------------------------------------------------------ */
/* The beam                                                                 */
/* ------------------------------------------------------------------------ */

/** Seconds for one turn of the optic. */
export const BEAM_PERIOD = 18;
/** The beam's half-width when it runs straight along the coast. */
const BEAM_HALF = (11 * Math.PI) / 180;
/** Where the turn starts, so the first frame already lights the name. */
const BEAM_PHASE = 2.2;

export interface Beam {
  /** -1: across the city (left); 1: out to sea (right). */
  direction: -1 | 1;
  /** Apparent length, 0 (pointing at or away from you) to 1 (side on). */
  length: number;
  /** Apparent half-width in radians: a beam turned toward you looks wider. */
  half: number;
  /** 0.4 seen from behind to 1 head on. */
  brightness: number;
}

export interface BeamState {
  beams: [Beam, Beam];
  /** 1 at the instant a beam faces you, falling off fast either side. */
  flash: number;
  /** The beam crossing the city, which lights the name; null at the turn. */
  across: Beam | null;
}

/**
 * The optic carries two beams back to back. Seen side on from the sea, a
 * beam sweeping in the horizontal plane looks longest when it runs along the
 * coast, shrinks to a flash as it turns toward you, and dims as it turns away.
 */
export function beamState(seconds: number): BeamState {
  const phi = (seconds / BEAM_PERIOD) * Math.PI * 2 + BEAM_PHASE;
  let flash = 0;
  const make = (angle: number): Beam => {
    const along = Math.cos(angle);
    const toward = Math.sin(angle);
    flash = Math.max(flash, Math.max(0, toward) ** 60);
    return {
      direction: along < 0 ? -1 : 1,
      length: Math.abs(along),
      half: Math.min(
        0.6,
        BEAM_HALF / Math.sqrt(Math.max(0.05, Math.abs(along)))
      ),
      brightness: 0.4 + 0.6 * Math.max(0, toward) ** 1.5,
    };
  };
  const beams: [Beam, Beam] = [make(phi), make(phi + Math.PI)];
  const across = beams.find((beam) => beam.direction < 0 && beam.length > 0);
  return { beams, flash, across: across ?? null };
}

/** How strongly the beam lights the name: fades out near the turn. */
export function nameLight(beam: Beam | null): number {
  if (!beam) return 0;
  return beam.brightness * Math.min(1, beam.length * 4);
}

/** Stars in the upper sky, thinning toward the horizon. */
export function buildStars(
  width: number,
  water: number,
  seed = 3
): { x: number; y: number; size: number; phase: number; speed: number }[] {
  const random = seededRandom(seed);
  return Array.from({ length: Math.round(width / 11) }, () => ({
    x: random() * width,
    y: Math.pow(random(), 1.7) * water * 0.6,
    size: 0.5 + random() * 1.1,
    phase: random() * Math.PI * 2,
    speed: 0.5 + random() * 1.6,
  }));
}

/* ------------------------------------------------------------------------ */
/* A still of the scene, as SVG                                             */
/* ------------------------------------------------------------------------ */

/** The town's colours, shared by the live scene and the still. */
export const HARBOR_COLORS = {
  hills: "#16245a",
  town: "#0f1a44",
  quay: "#0a1331",
  crane: "#1c2a5c",
  beacon: "#ff5b4f",
  pencil: "#0c1638",
  boat: "#0b1535",
  harbourGreen: "#45e0a0",
  windowDim: "#e0913a",
  windowWarm: "#ffb547",
  windowBright: "#ffe2a8",
  rock: "#060d24",
  crenel: "#d4cbb6",
  slit: "#3b4262",
  shield: "#f4efe4",
  cross: "#d2373c",
  lantern: "#ffe7b0",
  lanternFrame: "rgba(122,98,60,0.45)",
  cupola: "#9aa0b8",
} as const;

/**
 * The whole scene as one SVG document: sky, stars, town, the Lanterna, its
 * beam crossing the city and the lights on the water, frozen at one moment.
 * For places that can't run the live scene, such as the social image.
 */
export function harborSvg(scene: HarborScene, seed = 3): string {
  const { width: W, height: H, water, light: P, lighthouse: tower } = scene;
  const c = HARBOR_COLORS;
  const stars = buildStars(W, water, seed)
    .map(
      (s) =>
        `<rect x="${r1(s.x)}" y="${r1(s.y)}" width="${r1(s.size)}" height="${r1(s.size)}" fill="#dce4ff" fill-opacity="${r1(0.35 + 0.3 * Math.sin(s.phase))}"/>`
    )
    .join("");
  const reach = P.x + 40;
  const wedges = [
    [0.34, 0.05],
    [0.26, 0.06],
    [0.19, 0.08],
    [0.13, 0.1],
    [0.08, 0.13],
    [0.04, 0.18],
  ]
    .map(
      ([spread = 0, alpha = 0]) =>
        `<path d="M${r1(P.x)} ${r1(P.y - 3)}L${r1(P.x - reach)} ${r1(P.y - reach * spread)}L${r1(P.x - reach)} ${r1(P.y + reach * spread)}L${r1(P.x)} ${r1(P.y + 3)}Z" fill="url(#beam)" fill-opacity="${r1(alpha * 3)}"/>`
    )
    .join("");
  const reflections = scene.reflections
    .map((spot) => {
      let d = "";
      for (let k = 1; k <= spot.count; k++) {
        const x = spot.x + Math.sin(k * 0.9 + spot.phase) * (0.6 + k * 0.35);
        d += `<rect x="${r1(x)}" y="${r1(water + 3 + k * 4.2)}" width="${r1(2 + k * 0.3)}" height="1.4" fill="${c.windowWarm}" fill-opacity="${r1(spot.alpha * (1 - k / (spot.count + 1)) * 0.8)}"/>`;
      }
      return d;
    })
    .join("");
  let column = "";
  for (let k = 1; k < 30; k++) {
    const y = water + 4 + k * 4.4;
    if (y > H) break;
    const x = P.x + Math.sin(k * 0.8) * (1 + k * 0.4);
    column += `<rect x="${r1(x - (3 + k * 0.5))}" y="${r1(y)}" width="${r1(6 + k)}" height="1.6" fill="#ffd696" fill-opacity="${r1(0.6 * (1 - k / 30))}"/>`;
  }
  const cranes = scene.cranes
    .map(
      (crane) =>
        `<path d="${crane.path}" stroke="${c.crane}" stroke-width="2" fill="none"/><circle cx="${r1(crane.beacon.x)}" cy="${r1(crane.beacon.y)}" r="1.9" fill="${c.beacon}"/>`
    )
    .join("");
  const { green, red } = scene.harbourLights;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="${r1(water)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#02050f"/><stop offset="0.42" stop-color="#061031"/><stop offset="0.78" stop-color="#13215a"/><stop offset="1" stop-color="#2a3a78"/></linearGradient>
<linearGradient id="sea" x1="0" y1="${r1(water)}" x2="0" y2="${H}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#14204b"/><stop offset="0.35" stop-color="#0d1838"/><stop offset="1" stop-color="#0a1430"/></linearGradient>
<radialGradient id="city" cx="${r1(W * 0.3)}" cy="${r1(water)}" r="${r1(W * 0.62)}" gradientUnits="userSpaceOnUse" gradientTransform="translate(0 ${r1(water * 0.62)}) scale(1 0.38)"><stop offset="0" stop-color="#ff9652" stop-opacity="0.3"/><stop offset="0.45" stop-color="#ff8048" stop-opacity="0.08"/><stop offset="1" stop-color="#ff8048" stop-opacity="0"/></radialGradient>
<linearGradient id="beam" x1="${r1(P.x)}" y1="0" x2="${r1(P.x - reach)}" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffe6b4" stop-opacity="0.9"/><stop offset="0.5" stop-color="#ffd696" stop-opacity="0.35"/><stop offset="1" stop-color="#ffd696" stop-opacity="0"/></linearGradient>
<radialGradient id="halo" cx="${r1(P.x)}" cy="${r1(P.y)}" r="70" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff4d6" stop-opacity="0.95"/><stop offset="0.25" stop-color="#ffce82" stop-opacity="0.5"/><stop offset="1" stop-color="#ffbe6e" stop-opacity="0"/></radialGradient>
<linearGradient id="haze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a3a78" stop-opacity="0"/><stop offset="1" stop-color="#3a4580" stop-opacity="0.5"/></linearGradient>
<linearGradient id="tower" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#f1e2c2" stop-opacity="0.96"/><stop offset="0.5" stop-color="#c2bfc8" stop-opacity="0.85"/><stop offset="1" stop-color="#7d88ad" stop-opacity="0.8"/></linearGradient>
</defs>
<rect width="${W}" height="${r1(water)}" fill="url(#sky)"/>
<rect width="${W}" height="${r1(water)}" fill="url(#city)"/>
<rect y="${r1(water)}" width="${W}" height="${r1(H - water)}" fill="url(#sea)"/>
${stars}
${wedges}
<path d="${scene.hills}" fill="${c.hills}"/>
<rect y="${r1(water - H * 0.2)}" width="${W}" height="${r1(H * 0.2)}" fill="url(#haze)"/>
<path d="${scene.town}" fill="${c.town}"/>
<path d="${scene.basilica}" fill="${c.town}"/>
<path d="${scene.quay}" fill="${c.quay}"/>
${cranes}
<path d="${scene.pencil}" fill="${c.pencil}"/>
${scene.ferry ? `<path d="${scene.ferry}" fill="${c.boat}"/>` : ""}
<path d="${scene.breakwaters}" fill="${c.boat}"/>
<circle cx="${r1(green.x)}" cy="${r1(green.y)}" r="2.6" fill="${c.harbourGreen}"/>
<circle cx="${r1(red.x)}" cy="${r1(red.y)}" r="2.6" fill="${c.beacon}"/>
<path d="${windowPath(scene.windows.dim)}" fill="${c.windowDim}" fill-opacity="0.5"/>
<path d="${windowPath(scene.windows.warm)}" fill="${c.windowWarm}" fill-opacity="0.85"/>
<path d="${windowPath(scene.windows.bright)}" fill="${c.windowBright}" fill-opacity="0.95"/>
${reflections}
${column}
<path d="${tower.rock}" fill="${c.rock}"/>
<path d="${tower.body}" fill="url(#tower)"/>
<path d="${tower.crenels}" fill="${c.crenel}" fill-opacity="0.85"/>
<path d="${tower.shade}" fill="${c.rock}" fill-opacity="0.18"/>
<path d="${tower.slits}" fill="${c.slit}"/>
<path d="${tower.shield}" fill="${c.shield}"/>
<path d="${tower.cross}" fill="${c.cross}"/>
<rect x="${r1(tower.lantern.x)}" y="${r1(tower.lantern.y)}" width="${r1(tower.lantern.width)}" height="${r1(tower.lantern.height)}" fill="${c.lantern}"/>
<path d="${tower.frame}" fill="${c.lanternFrame}"/>
<path d="${tower.cupola}" fill="${c.cupola}"/>
<circle cx="${r1(P.x)}" cy="${r1(P.y)}" r="70" fill="url(#halo)"/>
</svg>`;
}
