import type { ReactNode } from "react";
import { BackToTop } from "@/components/organisms/back-to-top";
import { CommandPalette } from "@/components/organisms/command-palette";
import { LanternCursor } from "@/components/organisms/lantern-cursor";
import { SiteFooter } from "@/components/organisms/site-footer";
import { SiteHeader } from "@/components/organisms/site-header";
import { Toaster } from "@/components/organisms/toaster";
import { VoiceStatus } from "@/components/organisms/voice-status";
import { CommandCenterProvider } from "@/components/providers/command-center-provider";
import type { Profile } from "@/domain/portfolio";

interface SiteShellProps {
  profile: Profile;
  version: string;
  year: number;
  children: ReactNode;
}

/**
 * Page frame shared by every route: providers, header, footer, overlays.
 * The column sits one layer up, so the lantern's light can pool behind it.
 */
export function SiteShell({
  profile,
  version,
  year,
  children,
}: SiteShellProps) {
  return (
    <CommandCenterProvider
      profile={{ email: profile.email, socials: profile.socials }}
    >
      <a
        id="skip-link"
        href="#main"
        className="bg-primary text-primary-foreground sr-only z-50 rounded-md px-4 py-2 font-semibold focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <LanternCursor />
      {/* Full-height column: short pages keep the footer at the bottom. */}
      <div className="relative z-[1] flex min-h-dvh flex-col">
        <SiteHeader profile={profile} />
        <main id="main" tabIndex={-1} className="flex-1 outline-none">
          {children}
        </main>
        <SiteFooter profile={profile} version={version} year={year} />
      </div>
      <BackToTop />
      <CommandPalette />
      <VoiceStatus />
      <Toaster />
    </CommandCenterProvider>
  );
}
