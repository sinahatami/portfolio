import { Container, TextLink } from "@/components/atoms";
import { SocialLinks } from "@/components/molecules";
import type { Profile } from "@/domain/portfolio";

interface SiteFooterProps {
  profile: Profile;
  version: string;
  year: number;
}

/**
 * The horizon at the end of the page, with the lantern far off on it, then
 * the name, links, and one line on where the light comes from.
 */
export function SiteFooter({ profile, version, year }: SiteFooterProps) {
  return (
    <footer
      className="relative mt-28 bg-gradient-to-b from-transparent to-[#060c22] to-70% md:mt-40"
      data-print="hide"
    >
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,rgb(255_196_110/0.35)_70%,rgb(255_220_160/0.8)_88%,transparent)]"
      />
      <span
        aria-hidden
        className="horizon-lamp absolute top-[-5px] right-[12%] size-2.5 rounded-full bg-[#ffe7b0] shadow-[0_0_18px_6px_rgb(255_190_100/0.55)]"
      />
      <Container className="grid gap-8 pt-16 pb-12 text-sm sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start">
        <div>
          <p className="type-title text-[1.75rem] leading-tight">
            {profile.name}
          </p>
          <p className="text-muted-foreground mt-1 text-[0.9375rem]">
            {profile.role}, {profile.location.label}
          </p>
        </div>
        <div className="grid gap-2 sm:justify-items-end">
          <SocialLinks socials={profile.socials} />
          <p className="text-dim flex flex-wrap gap-x-4 gap-y-1">
            <span>
              © {year} {profile.name}
            </span>
            <span>Version {version}</span>
            <TextLink
              href={profile.sourceCode}
              showExternalIcon={false}
              className="text-dim"
            >
              Source code
            </TextLink>
          </p>
        </div>
        <p className="text-dim border-border border-t pt-5 sm:col-span-2">
          <span className="block max-w-[70ch]">
            Set in Bodoni Moda and Jost. The lighthouse is the Lanterna, which
            has guided ships into Genoa since the twelfth century; on the home
            page its beam lights the name as it sweeps across the city.
          </span>
        </p>
      </Container>
    </footer>
  );
}
