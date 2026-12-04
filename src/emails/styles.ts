import type { CSSProperties } from "react";

/**
 * Email clients need inline styles. These follow the site: a night band with
 * the heading in moonlight and a lamp-coloured line under it, like the beam
 * on the horizon, then plain ink on white with 1px rules. No cards or tinted
 * boxes in the text. Web fonts are unreliable in mail, so the heading asks
 * for the Bodonis and Didots many systems carry and falls back to Georgia;
 * the text uses the system face.
 */
const palette = {
  paper: "#ffffff",
  ink: "#16203d",
  muted: "#525d7c",
  rule: "#d7dcea",
  night: "#0a1430",
  moon: "#e8ecf6",
  mist: "#a3aecb",
  lamp: "#ffb547",
};

const font =
  '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
const display =
  '"Bodoni 72", "Bodoni MT", Didot, "Didot LT STD", Georgia, serif';

export const styles = {
  body: {
    backgroundColor: palette.paper,
    color: palette.ink,
    fontFamily: font,
    margin: 0,
    padding: "40px 0",
  },
  container: {
    margin: "0 auto",
    maxWidth: "560px",
    padding: "0 24px",
  },
  /** The night: the heading and its meta line on navy. */
  band: {
    backgroundColor: palette.night,
    padding: "30px 28px 26px",
  },
  heading: {
    color: palette.moon,
    fontFamily: display,
    fontSize: "34px",
    fontWeight: 400,
    letterSpacing: "-0.01em",
    lineHeight: "38px",
    margin: 0,
  },
  meta: {
    color: palette.mist,
    fontSize: "15px",
    lineHeight: "24px",
    margin: "8px 0 0",
  },
  metaLink: { color: palette.moon, textDecoration: "underline" },
  /** The beam on the horizon: one lamp-coloured line under the band. */
  horizon: {
    backgroundColor: palette.lamp,
    fontSize: 0,
    height: "3px",
    lineHeight: "3px",
    margin: "0 0 28px",
  },
  /** The visitor's message, as they wrote it. */
  message: {
    color: palette.ink,
    fontSize: "17px",
    lineHeight: "28px",
    margin: 0,
    whiteSpace: "pre-wrap",
  },
  rule: {
    border: "none",
    borderTop: `1px solid ${palette.rule}`,
    margin: "28px 0 16px",
  },
  footer: {
    color: palette.muted,
    fontSize: "13px",
    lineHeight: "20px",
    margin: 0,
  },
  mutedLink: { color: palette.muted, textDecoration: "underline" },
} satisfies Record<string, CSSProperties>;
