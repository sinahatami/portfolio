import {
  BEAM_PERIOD,
  beamState,
  buildHarbor,
  buildStars,
  harborSvg,
  nameLight,
  seededRandom,
  windowPath,
} from "@/lib/harbor";

const input = {
  width: 1440,
  height: 900,
  light: { x: 1260, y: 330 },
  water: 729,
};

/** The time at which beam A points `angle` radians round from the start. */
const timeAt = (angle: number) =>
  ((((angle - 2.2) / (Math.PI * 2)) % 1) + 1) * BEAM_PERIOD;

describe("seededRandom", () => {
  it("repeats the same sequence for the same seed, within [0, 1)", () => {
    const a = seededRandom(7);
    const b = seededRandom(7);
    const values = Array.from({ length: 50 }, () => a());
    expect(values).toEqual(Array.from({ length: 50 }, () => b()));
    expect(values.every((value) => value >= 0 && value < 1)).toBe(true);
    expect(seededRandom(8)()).not.toBe(values[0]);
  });
});

describe("buildHarbor", () => {
  it("draws the same town for the same size", () => {
    expect(buildHarbor(input)).toEqual(buildHarbor(input));
  });

  it("seats the lantern room on the upper terrace", () => {
    // Short and tall towers: the gap used to open as the tower grew.
    for (const [water, lightY] of [
      [500, 260],
      [729, 330],
      [890, 250],
    ] as const) {
      const { lighthouse } = buildHarbor({
        ...input,
        water,
        light: { x: input.light.x, y: lightY },
      });
      // The terraces' merlons start at each terrace's top; the highest is
      // the upper terrace, which the lantern must stand on.
      const tops = [...lighthouse.crenels.matchAll(/M[\d.]+ ([\d.]+)/g)].map(
        (match) => Number(match[1])
      );
      const terrace = Math.min(...tops);
      const { y, height: tall } = lighthouse.lantern;
      expect(Math.abs(terrace - (y + tall))).toBeLessThanOrEqual(1);
    }
  });

  it("puts the lantern on the light point", () => {
    const { lantern } = buildHarbor(input).lighthouse;
    expect(lantern.x + lantern.width / 2).toBeCloseTo(input.light.x);
    expect(lantern.y + lantern.height / 2).toBeCloseTo(input.light.y);
  });

  it("keeps every lit window above the water", () => {
    const { windows, flickers } = buildHarbor(input);
    const all = [...windows.dim, ...windows.warm, ...windows.bright];
    expect(all.length).toBeGreaterThan(100);
    expect(all.every((point) => point.y < input.water)).toBe(true);
    expect(flickers.every((point) => windows.warm.includes(point))).toBe(true);
  });

  it("thins the port out on narrow screens", () => {
    const wide = buildHarbor(input);
    const narrow = buildHarbor({
      ...input,
      width: 390,
      light: { x: 345, y: 300 },
      compact: true,
    });
    expect(wide.cranes).toHaveLength(3);
    expect(wide.ferry).not.toBeNull();
    expect(narrow.cranes).toHaveLength(1);
    expect(narrow.ferry).toBeNull();
    expect(narrow.reflections.length).toBeLessThanOrEqual(34);
  });
});

describe("windowPath", () => {
  it("draws each window as a 2×3 rectangle", () => {
    expect(
      windowPath([
        { x: 1.04, y: 2 },
        { x: 10, y: 20.26 },
      ])
    ).toBe("M1 2h2v3h-2ZM10 20.3h2v3h-2Z");
  });
});

describe("beamState", () => {
  it("flashes when a beam faces the viewer", () => {
    const state = beamState(timeAt(Math.PI / 2));
    expect(state.flash).toBeCloseTo(1);
    expect(state.beams[0].length).toBeCloseTo(0);
    expect(state.beams[0].brightness).toBeCloseTo(1);
    expect(nameLight(state.across)).toBeLessThan(0.05);
  });

  it("runs the full length across the city side on", () => {
    const state = beamState(timeAt(Math.PI));
    expect(state.across).not.toBeNull();
    expect(state.across?.direction).toBe(-1);
    expect(state.across?.length).toBeCloseTo(1);
    expect(state.flash).toBeLessThan(0.01);
    expect(nameLight(state.across)).toBeCloseTo(state.across?.brightness ?? 0);
  });

  it("always sends the two beams opposite ways", () => {
    for (let t = 0; t < BEAM_PERIOD; t += 0.7) {
      const { beams } = beamState(t);
      if (beams[0].length > 1e-6) {
        expect(beams[0].direction).toBe(-beams[1].direction);
      }
      for (const beam of beams) {
        expect(beam.brightness).toBeGreaterThanOrEqual(0.4);
        expect(beam.brightness).toBeLessThanOrEqual(1);
        expect(beam.half).toBeGreaterThan(0);
        expect(beam.half).toBeLessThanOrEqual(0.6);
      }
    }
  });

  it("gives the name no light without a beam across", () => {
    expect(nameLight(null)).toBe(0);
  });
});

describe("buildStars", () => {
  it("scatters stars in the upper sky", () => {
    const stars = buildStars(1100, 700);
    expect(stars).toHaveLength(100);
    expect(stars.every((star) => star.y >= 0 && star.y <= 420)).toBe(true);
  });
});

describe("harborSvg", () => {
  it("renders a complete still of the scene", () => {
    const scene = buildHarbor({
      width: 1200,
      height: 630,
      light: { x: 1090, y: 178 },
      water: 516.6,
    });
    const svg = harborSvg(scene);
    expect(svg.startsWith("<svg")).toBe(true);
    expect(svg).toContain('viewBox="0 0 1200 630"');
    expect(svg).toContain('fill="url(#beam)"');
    expect(svg).not.toMatch(/NaN|undefined/);
  });
});
