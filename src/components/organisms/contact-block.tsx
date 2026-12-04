import { TextLink } from "@/components/atoms";
import { SocialLinks } from "@/components/molecules";
import type { Profile } from "@/domain/portfolio";
import { ContactForm } from "./contact-form";

interface ContactBlockProps {
  profile: Profile;
}

export function ContactBlock({ profile }: ContactBlockProps) {
  return (
    <div className="grid gap-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-24">
      <div>
        <p className="type-title text-[clamp(1.75rem,3vw,2.5rem)] leading-tight break-words">
          <TextLink href={`mailto:${profile.email}`}>{profile.email}</TextLink>
        </p>
        <p className="text-muted-foreground mt-6 max-w-[44ch] text-lg">
          Have a role or a project in mind? I&apos;m based in{" "}
          {profile.location.label} (CET), open to roles in Europe and remote,
          and I usually reply within a day.
        </p>
        <SocialLinks socials={profile.socials} className="mt-7" />
      </div>
      <ContactForm />
    </div>
  );
}
