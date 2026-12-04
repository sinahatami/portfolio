"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Container, Icon } from "@/components/atoms";
import {
  beamState,
  buildHarbor,
  buildStars,
  HARBOR_COLORS,
  nameLight,
  windowPath,
  type HarborScene as Scene,
} from "@/lib/harbor";
import { cn } from "@/lib/utils";

interface HarborSceneProps {
  name: string;
  /** Id of the heading, for `aria-labelledby` on the section. */
  titleId: string;
  /** One line under the name. */
  line: string;
  /** The link at the foot of the scene, to what comes next. */
  next: { href: string; label: string };
}

/** The beam is drawn at a third of the size, then scaled up, to stay soft. */
const BEAM_SCALE = 1 / 3;
/** A frame where the beam lights most of the name, for reduced motion. */
const STILL_TIME = 1.15;
/** The beam turns slowly; 30 frames a second is plenty and halves the work. */
const FRAME_MS = 1000 / 30;

/**
 * Genoa at night from the sea, with the name in the sky. The Lanterna's beam
 * turns all the time: it lights the name as it crosses the city, flashes as
 * it faces you, and its light lies on the water with the town's windows.
 * The heading is real text laid out by CSS; a lit copy of it shows only
 * inside the beam. Without scripts it is the name on a night gradient.
 *
 * Layers, back to front: the sky (painted once), the beams (a small canvas
 * the browser scales up), the town (SVG), the water (a canvas over the sea
 * only), the lantern's halo and the flash (plain elements moved by the
 * compositor). Each frame redraws only the beams and the water.
 */
export function HarborScene({ name, titleId, line, next }: HarborSceneProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const skyRef = useRef<HTMLCanvasElement>(null);
  const beamRef = useRef<HTMLCanvasElement>(null);
  const waterRef = useRef<HTMLCanvasElement>(null);
  const haloRef = useRef<HTMLDivElement>(null);
  const flashRef = useRef<HTMLDivElement>(null);
  const townRef = useRef<SVGSVGElement>(null);
  const nameRef = useRef<HTMLHeadingElement>(null);
  const litRef = useRef<HTMLParagraphElement>(null);
  const [scene, setScene] = useState<Scene | null>(null);

  useEffect(() => {
    const frame = frameRef.current;
    const skyCanvas = skyRef.current;
    const beamCanvas = beamRef.current;
    const waterCanvas = waterRef.current;
    const halo = haloRef.current;
    const flashLayer = flashRef.current;
    const title = nameRef.current;
    const lit = litRef.current;
    const sky = skyCanvas?.getContext("2d");
    const beamCtx = beamCanvas?.getContext("2d");
    const waterCtx = waterCanvas?.getContext("2d");
    if (
      !frame ||
      !skyCanvas ||
      !beamCanvas ||
      !waterCanvas ||
      !halo ||
      !flashLayer ||
      !title ||
      !lit ||
      !sky ||
      !beamCtx ||
      !waterCtx
    )
      return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    let current: Scene | null = null;
    let width = 0;
    let height = 0;
    let visible = true;
    let raf = 0;
    let size = "";
    let disposed = false;
    // What the lit copy was last set to; it repaints only when this changes.
    let shown = { len: -1, half: -1, lit: -1 };

    const layout = () => {
      const box = frame.getBoundingClientRect();
      width = box.width;
      height = box.height;
      if (!width || !height) return;
      const compact = width < 760;
      // The sky and the light are soft; a little under device resolution
      // keeps them sharp enough and saves a third of the pixels.
      const dpr = Math.min(1.25, window.devicePixelRatio || 1);
      const named = title.getBoundingClientRect();
      const water = Math.round(height * (compact ? 0.84 : 0.81));
      const lightX = Math.min(
        width - (compact ? 28 : 60),
        Math.max(
          width * (compact ? 0.885 : 0.88),
          named.right - box.left + (compact ? 0 : 120)
        )
      );
      const light = {
        x: lightX,
        y: named.top - box.top + named.height / 2,
      };
      current = buildHarbor({ width, height, light, water, compact });

      skyCanvas.width = Math.round(width * dpr);
      skyCanvas.height = Math.round(height * dpr);
      paintSky(sky, width, height, water, dpr, buildStars(width, water));

      beamCanvas.width = Math.ceil(width * BEAM_SCALE);
      beamCanvas.height = Math.ceil(height * BEAM_SCALE);

      waterCanvas.style.top = `${water}px`;
      waterCanvas.style.height = `${height - water}px`;
      waterCanvas.width = Math.round(width * dpr);
      waterCanvas.height = Math.round((height - water) * dpr);
      waterCtx.setTransform(dpr, 0, 0, dpr, 0, -water * dpr);

      halo.style.left = `${light.x - HALO / 2}px`;
      halo.style.top = `${light.y - HALO / 2}px`;

      // The lit copy's beam starts at the lantern, in the copy's own box.
      const litBox = lit.getBoundingClientRect();
      lit.style.setProperty("--px", `${light.x - (litBox.left - box.left)}px`);
      lit.style.setProperty("--py", `${light.y - (litBox.top - box.top)}px`);
      shown = { len: -1, half: -1, lit: -1 };
      setScene(current);
    };

    const draw = (seconds: number) => {
      if (!current) return;
      const { light, water, reflections } = current;
      const { beams, flash, across } = beamState(seconds);
      const reach = width * 1.25;

      // Both beams as layered wedges, each fainter and wider than the last.
      beamCtx.setTransform(1, 0, 0, 1, 0, 0);
      beamCtx.clearRect(0, 0, beamCanvas.width, beamCanvas.height);
      beamCtx.setTransform(BEAM_SCALE, 0, 0, BEAM_SCALE, 0, 0);
      beamCtx.globalCompositeOperation = "lighter";
      for (const beam of beams) {
        const length = beam.length * reach;
        if (length < 4) continue;
        const end = light.x + beam.direction * length;
        for (const [k, alpha] of WEDGES) {
          const spread = Math.tan(beam.half * k) * length;
          const fill = beamCtx.createLinearGradient(
            light.x,
            light.y,
            end,
            light.y
          );
          fill.addColorStop(0, `rgba(255,230,180,${alpha * beam.brightness})`);
          fill.addColorStop(
            0.5,
            `rgba(255,214,150,${alpha * beam.brightness * 0.5})`
          );
          fill.addColorStop(1, "rgba(255,214,150,0)");
          beamCtx.fillStyle = fill;
          beamCtx.beginPath();
          beamCtx.moveTo(light.x, light.y - 3);
          beamCtx.lineTo(end, light.y - spread);
          beamCtx.lineTo(end, light.y + spread);
          beamCtx.lineTo(light.x, light.y + 3);
          beamCtx.closePath();
          beamCtx.fill();
        }
      }

      // The lit copy of the name follows the beam that crosses the city.
      const next = {
        len: (across?.length ?? 0) * reach,
        half: ((across?.half ?? 0) * 180) / Math.PI,
        lit: nameLight(across),
      };
      if (
        Math.abs(next.len - shown.len) > 2 ||
        Math.abs(next.half - shown.half) > 0.15 ||
        Math.abs(next.lit - shown.lit) > 0.01
      ) {
        lit.style.setProperty("--len", `${next.len.toFixed(1)}px`);
        lit.style.setProperty("--half", `${next.half.toFixed(2)}deg`);
        lit.style.setProperty("--lit", next.lit.toFixed(3));
        shown = next;
      }

      // The lantern's halo swells into the flash; the whole sky brightens a
      // little with it. Both are compositor-only changes.
      halo.style.transform = `scale(${((24 + 280 * flash) / (HALO / 2)).toFixed(3)})`;
      halo.style.opacity = (0.75 + 0.25 * flash).toFixed(3);
      flashLayer.style.opacity = (0.07 * flash).toFixed(3);

      // The lights on the water.
      waterCtx.clearRect(0, water, width, height - water);
      for (const spot of reflections) {
        for (let k = 1; k <= spot.count; k++) {
          const x =
            spot.x +
            Math.sin(seconds * 1.6 + k * 0.9 + spot.phase) * (0.6 + k * 0.35);
          const shimmer =
            0.65 + 0.35 * Math.sin(seconds * 2.2 + k + spot.phase);
          waterCtx.fillStyle = `rgba(255,190,100,${spot.alpha * (1 - k / (spot.count + 1)) * shimmer})`;
          waterCtx.fillRect(x, water + 3 + k * 4.2, 2 + k * 0.3, 1.4);
        }
      }
      for (let k = 1; k < 30; k++) {
        const y = water + 4 + k * 4.4;
        if (y > height) break;
        const x = light.x + Math.sin(seconds * 1.3 + k * 0.8) * (1 + k * 0.4);
        waterCtx.fillStyle = `rgba(255,214,150,${(0.5 + 0.5 * flash) * (1 - k / 30) * 0.6})`;
        waterCtx.fillRect(x - (3 + k * 0.5), y, 6 + k, 1.6);
      }
    };

    let last = 0;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (now - last < FRAME_MS - 2) return;
      last = now;
      draw(now / 1000);
    };
    // Until the page has loaded and gone quiet, the scene holds still, so the
    // animation never competes with loading and hydration.
    let settled = document.readyState === "complete";
    const run = () => {
      cancelAnimationFrame(raf);
      if (disposed || !current) return;
      if (reduceMotion.matches) {
        draw(STILL_TIME);
        return;
      }
      if (!settled) {
        draw(performance.now() / 1000);
        return;
      }
      if (visible && !document.hidden) raf = requestAnimationFrame(loop);
    };
    const settle = () => {
      const start = () => {
        settled = true;
        run();
      };
      if (typeof window.requestIdleCallback === "function") {
        window.requestIdleCallback(start, { timeout: 1500 });
      } else {
        globalThis.setTimeout(start, 300);
      }
    };
    if (settled) settle();
    else window.addEventListener("load", settle, { once: true });

    const relayout = () => {
      layout();
      run();
    };

    // Lay out once the name's font is in, and again whenever the frame resizes.
    const resize = new ResizeObserver(([entry]) => {
      const box = entry?.contentRect;
      const next = box
        ? `${Math.round(box.width)}x${Math.round(box.height)}`
        : "";
      if (next === size) return;
      size = next;
      requestAnimationFrame(relayout);
    });
    const style = getComputedStyle(title);
    const fontLoaded =
      "fonts" in document
        ? document.fonts
            .load(`${style.fontWeight} ${style.fontSize} ${style.fontFamily}`)
            .catch(() => [])
        : Promise.resolve([]);
    void fontLoaded.then(() => {
      if (!disposed) resize.observe(frame);
    });

    // Only animate while the scene is on screen and the tab is visible.
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? true;
      run();
    });
    seen.observe(frame);
    const onVisibility = () => run();
    document.addEventListener("visibilitychange", onVisibility);
    reduceMotion.addEventListener("change", run);

    // The town shifts a little under a mouse, nearer layers more.
    const onMove = (event: PointerEvent) => {
      if (!finePointer.matches || reduceMotion.matches) return;
      const k = (event.clientX / window.innerWidth - 0.5) * 2;
      for (const layer of townRef.current?.querySelectorAll<SVGGElement>(
        "[data-depth]"
      ) ?? []) {
        layer.style.transform = `translateX(${(-k * Number(layer.dataset["depth"])).toFixed(1)}px)`;
      }
    };
    frame.addEventListener("pointermove", onMove);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      resize.disconnect();
      seen.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      reduceMotion.removeEventListener("change", run);
      frame.removeEventListener("pointermove", onMove);
      window.removeEventListener("load", settle);
    };
  }, [name]);

  const ready = scene !== null;
  const shown = cn(
    "transition-opacity duration-700",
    ready ? "opacity-100" : "opacity-0"
  );
  const layer = cn("absolute inset-0 size-full", shown);
  const nameSize = "text-[clamp(4.75rem,12.8vw,14.5rem)] leading-[0.92]";

  return (
    <div
      ref={frameRef}
      className="relative -mt-16 h-svh max-h-[1100px] min-h-[620px] overflow-hidden bg-[linear-gradient(180deg,#02050f_0%,#061031_42%,#13215a_70%,#0a1430_100%)]"
    >
      <canvas ref={skyRef} data-scene aria-hidden className={layer} />
      <canvas
        ref={beamRef}
        data-scene
        aria-hidden
        className={cn(layer, "mix-blend-screen")}
      />
      <svg
        ref={townRef}
        data-scene
        aria-hidden
        className={layer}
        {...(scene ? { viewBox: `0 0 ${scene.width} ${scene.height}` } : {})}
        preserveAspectRatio="none"
      >
        {scene ? <Town scene={scene} /> : null}
      </svg>
      <canvas
        ref={waterRef}
        data-scene
        aria-hidden
        className={cn("absolute inset-x-0 w-full mix-blend-screen", shown)}
      />
      <div
        ref={haloRef}
        data-scene
        aria-hidden
        className={cn(
          "pointer-events-none absolute size-[640px] rounded-full bg-[radial-gradient(closest-side,rgb(255_244_214/0.9),rgb(255_206_130/0.45)_22%,rgb(255_190_110/0)_100%)] mix-blend-screen will-change-transform",
          shown
        )}
        style={{ transform: "scale(0.075)" }}
      />
      <div
        ref={flashRef}
        data-scene
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[#ffd6a0] opacity-0 mix-blend-screen"
      />

      <div className="absolute inset-x-0 top-[26%] z-[3]">
        <Container>
          <div className="relative">
            <h1
              id={titleId}
              ref={nameRef}
              className={cn("type-name w-fit text-[#6a7bb0]", nameSize)}
            >
              {name}
            </h1>
            <p
              ref={litRef}
              aria-hidden
              className={cn(
                "name-lit type-name absolute inset-x-0 top-0",
                nameSize
              )}
            >
              {name}
            </p>
          </div>
          <p className="text-muted-foreground mt-5 max-w-[40ch] text-[clamp(1.0625rem,1.6vw,1.375rem)] leading-snug tracking-[0.01em] sm:mt-7">
            {line}
          </p>
        </Container>
      </div>

      <div
        className="absolute inset-x-0 bottom-[clamp(1.25rem,5vh,3rem)] z-[3]"
        data-print="hide"
      >
        <Container>
          <a
            href={next.href}
            className="text-muted-foreground hover:text-foreground inline-flex items-center gap-3 text-[0.9375rem] transition-colors"
          >
            {next.label}
            <Icon
              name="arrow-down"
              className="size-[1.125rem] motion-safe:animate-[bob_2.6s_ease-in-out_infinite]"
            />
          </a>
        </Container>
      </div>
    </div>
  );
}

/** Layered beam wedges: [share of the half-width, opacity]. */
const WEDGES = [
  [1, 0.07],
  [0.7, 0.09],
  [0.45, 0.13],
  [0.22, 0.2],
  [0.08, 0.3],
] as const;

/** The halo element's size; the frame scales it between glow and flash. */
const HALO = 640;

/** The sky with the city's glow on the horizon, the stars and the sea. */
function paintSky(
  g: CanvasRenderingContext2D,
  width: number,
  height: number,
  water: number,
  dpr: number,
  stars: ReturnType<typeof buildStars>
) {
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const skyFill = g.createLinearGradient(0, 0, 0, water);
  skyFill.addColorStop(0, "#02050f");
  skyFill.addColorStop(0.42, "#061031");
  skyFill.addColorStop(0.78, "#13215a");
  skyFill.addColorStop(1, "#2a3a78");
  g.fillStyle = skyFill;
  g.fillRect(0, 0, width, water);
  g.save();
  g.translate(width * 0.3, water);
  g.scale(1, 0.38);
  const cityGlow = g.createRadialGradient(0, 0, 0, 0, 0, width * 0.62);
  cityGlow.addColorStop(0, "rgba(255,150,82,.30)");
  cityGlow.addColorStop(0.45, "rgba(255,128,72,.08)");
  cityGlow.addColorStop(1, "rgba(255,128,72,0)");
  g.fillStyle = cityGlow;
  g.fillRect(-width, -water / 0.38, width * 2, water / 0.38);
  g.restore();
  for (const star of stars) {
    g.fillStyle = `rgba(220,228,255,${(0.35 + 0.3 * Math.sin(star.phase)).toFixed(2)})`;
    g.fillRect(star.x, star.y, star.size, star.size);
  }
  const seaFill = g.createLinearGradient(0, water, 0, height);
  seaFill.addColorStop(0, "#14204b");
  seaFill.addColorStop(0.35, "#0d1838");
  seaFill.addColorStop(1, "#0a1430");
  g.fillStyle = seaFill;
  g.fillRect(0, water, width, height - water);
}

/** A timing that varies with the index, so lights don't blink in step. */
const timing = (index: number, base: number, spread: number) =>
  ({
    "--d": `${(base + ((index * 37) % 100) / (100 / spread)).toFixed(2)}s`,
    "--delay": `-${(((index * 53) % 100) / 10).toFixed(1)}s`,
  }) as CSSProperties;

/** The town as SVG: hills, the upper and lower town, the port, the Lanterna. */
function Town({ scene }: { scene: Scene }) {
  const { lighthouse: tower } = scene;
  const C = HARBOR_COLORS;
  const layer =
    "transition-transform duration-[900ms] ease-[cubic-bezier(0.2,0.7,0.2,1)]";
  return (
    <>
      <defs>
        <linearGradient id="harbor-tower" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#f1e2c2" stopOpacity="0.96" />
          <stop offset="0.5" stopColor="#c2bfc8" stopOpacity="0.85" />
          <stop offset="1" stopColor="#7d88ad" stopOpacity="0.8" />
        </linearGradient>
        <linearGradient id="harbor-haze" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a3a78" stopOpacity="0" />
          <stop offset="1" stopColor="#3a4580" stopOpacity="0.5" />
        </linearGradient>
      </defs>
      <g data-depth="6" className={layer}>
        <path d={scene.hills} fill={C.hills} />
        <rect
          x={0}
          y={scene.water - scene.height * 0.2}
          width={scene.width}
          height={scene.height * 0.2}
          fill="url(#harbor-haze)"
        />
      </g>
      <g data-depth="11" className={layer}>
        <path d={scene.town} fill={C.town} />
        <path d={scene.basilica} fill={C.town} />
      </g>
      <g data-depth="18" className={layer}>
        <path d={scene.quay} fill={C.quay} />
        {scene.cranes.map((crane, index) => (
          <g key={index}>
            <path d={crane.path} stroke={C.crane} strokeWidth={2} fill="none" />
            <circle
              cx={crane.beacon.x}
              cy={crane.beacon.y}
              r={1.9}
              fill={C.beacon}
              className="town-blink"
              style={timing(index, 2, 1.5)}
            />
          </g>
        ))}
        <path d={scene.pencil} fill={C.pencil} />
        {scene.ferry ? <path d={scene.ferry} fill={C.boat} /> : null}
        <path d={scene.breakwaters} fill={C.boat} />
        <circle
          cx={scene.harbourLights.green.x}
          cy={scene.harbourLights.green.y}
          r={2.6}
          fill={C.harbourGreen}
          className="town-blink"
          style={{ "--d": "3s" } as CSSProperties}
        />
        <circle
          cx={scene.harbourLights.red.x}
          cy={scene.harbourLights.red.y}
          r={2.6}
          fill={C.beacon}
          className="town-blink"
          style={{ "--d": "3s", "--delay": "-1.5s" } as CSSProperties}
        />
        <path
          d={windowPath(scene.windows.dim)}
          fill={C.windowDim}
          fillOpacity={0.5}
        />
        <path
          d={windowPath(scene.windows.warm)}
          fill={C.windowWarm}
          fillOpacity={0.85}
        />
        <path
          d={windowPath(scene.windows.bright)}
          fill={C.windowBright}
          fillOpacity={0.95}
        />
        {scene.flickers.map((spot, index) => (
          <rect
            key={index}
            x={spot.x}
            y={spot.y}
            width={2}
            height={3}
            fill={C.quay}
            className="town-flicker"
            style={timing(index, 6, 10)}
          />
        ))}
      </g>
      <g>
        <path d={tower.rock} fill={C.rock} />
        <path d={tower.body} fill="url(#harbor-tower)" />
        <path d={tower.crenels} fill={C.crenel} fillOpacity={0.85} />
        <path d={tower.shade} fill={C.rock} fillOpacity={0.18} />
        <path d={tower.slits} fill={C.slit} />
        <path d={tower.shield} fill={C.shield} />
        <path d={tower.cross} fill={C.cross} />
        <rect
          x={tower.lantern.x}
          y={tower.lantern.y}
          width={tower.lantern.width}
          height={tower.lantern.height}
          fill={C.lantern}
        />
        <path d={tower.cupola} fill={C.cupola} />
      </g>
    </>
  );
}
