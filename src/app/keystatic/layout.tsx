import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cmsEnv } from "@/config/env";
import KeystaticApp from "./keystatic";

/** Named only when open, so a closed editor reads like any missing page. */
export function generateMetadata(): Metadata {
  const robots = { index: false, follow: false };
  return cmsEnv.enabled() ? { title: "Content editor", robots } : { robots };
}

/**
 * The content editor. It renders outside the (site) layout, so the site's
 * header and footer stay out of its way. Closed unless `cmsEnv` allows it.
 */
export default function KeystaticLayout() {
  if (!cmsEnv.enabled()) notFound();
  return <KeystaticApp />;
}
