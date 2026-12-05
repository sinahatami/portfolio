import { TextLink } from "@/components/atoms";
import { CopyButton, LocalTime, SocialLinks } from "@/components/molecules";
import type { Profile } from "@/domain/portfolio";
import { ContactForm } from "./contact-form";

interface ContactBlockProps {
  profile: Profile;
}

export function ContactBlock({ profile }: ContactBlockProps) {
  return (
    <div className="grid gap-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-24">
      <div>
        <p className="type-title flex flex-wrap items-center gap-x-4 gap-y-3 text-[clamp(1.75rem,3vw,2.5rem)] leading-tight">
          <TextLink
            href={`mailto:${profile.email}`}
            className="min-w-0 [overflow-wrap:anywhere]"
          >
            {profile.email}
          </TextLink>
          <CopyButton
            appearance="icon"
            value={profile.email}
            label="Copy email address"
            confirmation="Email address copied"
          />
        </p>
        <p className="text-muted-foreground mt-6 max-w-[44ch] text-lg">
          Have a role or a project in mind? I&apos;m based in{" "}
          {profile.location.label} (CET), open to roles in Europe and remote,
          and I usually reply within a day.
        </p>
        <LocalTime
          timeZone={profile.location.timeZone}
          place={profile.location.label.split(",")[0] ?? profile.location.label}
          className="text-dim mt-3 text-[0.9375rem]"
        />
        <SocialLinks socials={profile.socials} className="mt-7" />
      </div>
      <ContactForm />
    </div>
  );
}
