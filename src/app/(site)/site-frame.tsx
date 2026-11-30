import type { ReactNode } from "react";
import { SiteShell } from "@/components/templates/site-shell";
import { siteEnv } from "@/config/env";
import { PROFILE } from "@/content";

/**
 * The site's frame with its data. The (site) layout uses it, and so does the
 * root 404 page, which renders outside that layout.
 */
export function SiteFrame({ children }: { children: ReactNode }) {
  return (
    <SiteShell
      profile={PROFILE}
      version={siteEnv.appVersion()}
      year={new Date().getFullYear()}
    >
      {children}
    </SiteShell>
  );
}
