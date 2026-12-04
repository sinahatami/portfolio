import { PROFILE } from "@/content/profile";
import { siteEnv } from "./env";

export const SITE = {
  name: PROFILE.name,
  title: `${PROFILE.name} | Software Engineer & Data Scientist`,
  description: PROFILE.description,
  get baseUrl() {
    return siteEnv.baseUrl();
  },
  githubUsername:
    PROFILE.socials.find((social) => social.id === "github")?.handle ??
    "sinahatami",
  /** Brand colours shared by metadata, the manifest and the OG image. */
  colors: {
    night: "#0a1430",
    nightDeep: "#040917",
    nightHigh: "#18275a",
    moon: "#e8ecf6",
    mist: "#a3aecb",
    rule: "#1f2d5c",
    lamp: "#ffb547",
    lampSoft: "#ffdc9c",
    harbour: "#45e0a0",
  },
} as const;
