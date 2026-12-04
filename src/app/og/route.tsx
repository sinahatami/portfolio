import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { SITE } from "@/config/site";
import { PROFILE } from "@/content";
import { buildHarbor, harborSvg } from "@/lib/harbor";

/** Rendered once at build: nothing in the card depends on the request. */
export const dynamic = "force-static";

const { colors } = SITE;

const CARD = { width: 1200, height: 630 };
/** The name in the sky; the lantern sits level with its middle. */
const NAME = { size: 150, left: 72, top: 88 };

const fromRoot = (...parts: string[]) => join(process.cwd(), ...parts);

/**
 * Social card, the home page in miniature: Genoa at night with the Lanterna
 * on its rock, the beam crossing the city and lighting the name, the role
 * under it, and the availability and address along the water.
 */
export async function GET() {
  try {
    const [bodoni, jost] = await Promise.all([
      readFile(fromRoot("src/assets/fonts/bodoni-moda-500.ttf")),
      readFile(fromRoot("src/assets/fonts/jost-400.ttf")),
    ]);
    const scene = buildHarbor({
      width: CARD.width,
      height: CARD.height,
      light: { x: 1090, y: NAME.top + NAME.size * 0.6 },
      water: CARD.height * 0.82,
    });
    const art = `data:image/svg+xml;base64,${Buffer.from(harborSvg(scene)).toString("base64")}`;
    const host = new URL(PROFILE.website).host;

    return new ImageResponse(
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: colors.nightDeep,
          color: colors.moon,
          fontFamily: "Jost",
        }}
      >
        <img
          src={art}
          alt=""
          width={CARD.width}
          height={CARD.height}
          style={{ position: "absolute", left: 0, top: 0 }}
        />
        <div
          style={{
            position: "absolute",
            left: NAME.left,
            top: NAME.top,
            display: "flex",
            flexDirection: "column",
          }}
        >
          <div
            style={{
              fontFamily: "Bodoni Moda",
              fontSize: NAME.size,
              lineHeight: 1,
              letterSpacing: "-0.03em",
              color: "#ffe9bd",
              textShadow: "0 0 22px rgba(255, 175, 80, 0.6)",
            }}
          >
            {PROFILE.name}
          </div>
          <div
            style={{
              marginTop: 30,
              fontSize: 32,
              letterSpacing: "0.01em",
              color: colors.mist,
            }}
          >
            {`${PROFILE.role} in ${PROFILE.location.label}`}
          </div>
        </div>
        <div
          style={{
            position: "absolute",
            left: NAME.left,
            bottom: 40,
            display: "flex",
            alignItems: "center",
            fontSize: 24,
            color: colors.mist,
          }}
        >
          {PROFILE.availability.open ? (
            <div style={{ display: "flex", alignItems: "center" }}>
              <div
                style={{
                  width: 11,
                  height: 11,
                  borderRadius: 6,
                  background: colors.harbour,
                  boxShadow: "0 0 14px rgba(69, 224, 160, 0.75)",
                  marginRight: 14,
                }}
              />
              <span style={{ marginRight: 34 }}>
                {PROFILE.availability.label}
              </span>
            </div>
          ) : null}
          <span style={{ color: "#8590b4" }}>{host}</span>
        </div>
      </div>,
      {
        ...CARD,
        fonts: [
          { name: "Bodoni Moda", data: bodoni, weight: 500 },
          { name: "Jost", data: jost, weight: 400 },
        ],
      }
    );
  } catch (error) {
    console.error("Failed to render the social image", error);
    return new Response("Failed to render the social image", { status: 500 });
  }
}
