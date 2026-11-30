import type { ReactNode } from "react";
import { SiteFrame } from "./site-frame";

/** Every page of the site: header, footer, command palette and overlays. */
export default function SiteLayout({ children }: { children: ReactNode }) {
  return <SiteFrame>{children}</SiteFrame>;
}
