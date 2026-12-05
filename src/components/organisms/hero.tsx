import Image from "next/image";
import { Button, Container, TextLink } from "@/components/atoms";
import { Availability, SocialLinks, Tooltip } from "@/components/molecules";
import type { Profile } from "@/domain/portfolio";
import { annotateHeadline, type ResolvedProofNote } from "@/lib/proof";
import { cn } from "@/lib/utils";
import { HarborScene } from "./harbor-scene";

interface HeroProps {
  profile: Profile;
  /** `profile.intro` filled in with the career facts. */
  intro: string;
  notes: ResolvedProofNote[];
}

/**
 * The name in the night sky over Genoa, lit by the lighthouse beam; then the
 * photo beside the headline, with a numbered marker after each claim, and
 * the sources for those claims in a row underneath.
 */
export function Hero({ profile, intro, notes }: HeroProps) {
  const segments = annotateHeadline(profile.headline, profile.proof);
  // What each marker points to, for its tooltip: the role or projects, or
  // the letter a quote comes from.
  const sources = new Map(
    notes.map((note) => [note.number, note.quote ? note.cite : note.title])
  );

  return (
    <section id="about" aria-labelledby="about-title">
      <HarborScene
        name={profile.name}
        titleId="about-title"
        line={`${profile.role} in ${profile.location.label}`}
        next={{ href: "#introduction", label: "About me" }}
      />

      <Container id="introduction" className="pt-20 md:pt-32">
        {/* Photo first on wide screens, beside the claim; on phones it sits
            above, smaller, and the text runs full width. */}
        <div className="grid items-center gap-x-16 gap-y-10 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-x-24">
          <figure className="relative w-full max-w-[18rem] md:max-w-[27rem] md:justify-self-center">
            <div
              aria-hidden
              className="absolute -inset-[18%] -z-10 bg-[radial-gradient(closest-side,rgb(255_170_70/0.2),transparent)]"
            />
            <div className="relative aspect-[4/5] overflow-hidden rounded-[2px] shadow-[0_0_0_1px_rgb(255_220_160/0.3),0_0_0_10px_var(--color-mat),0_0_0_11px_rgb(255_196_110/0.18),0_40px_90px_-20px_var(--color-shadow)]">
              <Image
                src={profile.photo.src}
                alt={profile.photo.alt}
                fill
                sizes="(min-width: 768px) 27rem, 18rem"
                className="object-cover object-[50%_30%] brightness-[0.94] contrast-[1.03] saturate-[0.85]"
              />
              <div
                aria-hidden
                className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_35%,transparent_55%,var(--color-vignette))]"
              />
            </div>
          </figure>

          <div>
            <p className="type-display max-w-[18ch] text-[clamp(2.125rem,4.2vw,3.875rem)] leading-[1.08] tracking-[-0.015em]">
              {segments.map((segment) => (
                <span key={segment.text}>
                  {segment.text}
                  {segment.note ? (
                    <NoteMarker
                      number={segment.note}
                      source={sources.get(segment.note)}
                    />
                  ) : null}
                </span>
              ))}
            </p>
            <p className="text-muted-foreground mt-7 max-w-[52ch] text-[1.1875rem] leading-relaxed">
              {intro}
            </p>
            <Availability
              availability={profile.availability}
              className="mt-6 lg:hidden"
            />
            <div
              className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4"
              data-print="hide"
            >
              <Button asChild size="lg">
                <a href="#contact">Get in touch</a>
              </Button>
              <SocialLinks socials={profile.socials} />
            </div>
          </div>
        </div>

        {notes.length > 0 ? <ProofNotes notes={notes} /> : null}
      </Container>
    </section>
  );
}

/** A claim's note number, lit like the lamp; pointing at it names the source. */
function NoteMarker({
  number,
  source,
}: {
  number: number;
  source: string | undefined;
}) {
  const link = (
    <a
      href={`#note-${number}`}
      aria-label={`Note ${number}`}
      className="text-marker hover:text-lamp-soft rounded-sm px-[0.12em] [text-shadow:var(--marker-glow)]"
    >
      {number}
    </a>
  );
  return (
    <sup className="top-0 ml-[0.05em] align-[1.1em] font-sans text-[0.36em] leading-none font-medium">
      {source ? (
        <Tooltip content={`Source: ${source}`} describe>
          {link}
        </Tooltip>
      ) : (
        link
      )}
    </sup>
  );
}

function ProofNotes({ notes }: { notes: ResolvedProofNote[] }) {
  return (
    <div className="mt-16 md:mt-24">
      <ol
        aria-label="Sources"
        className="border-border grid gap-x-10 gap-y-7 border-t pt-7 md:grid-cols-3"
      >
        {notes.map((note) => (
          <li
            key={note.number}
            id={`note-${note.number}`}
            className="target:animate-mark -mx-3 grid grid-cols-[1.75rem_minmax(0,1fr)] rounded-md px-3 py-2 text-[0.96875rem] leading-normal"
          >
            <span
              aria-hidden
              className="text-marker tabular font-medium [text-shadow:var(--marker-glow)]"
            >
              {note.number}
            </span>
            <div>
              <p
                className={cn(
                  "text-foreground",
                  note.quote
                    ? "type-quote text-[1.1875rem] leading-snug text-balance"
                    : "font-medium"
                )}
              >
                {note.quote ? `“${note.title}”` : note.title}
              </p>
              {note.body ? (
                <p className="text-muted-foreground mt-1.5">{note.body}</p>
              ) : null}
              <p className="mt-2" data-print="hide">
                <TextLink href={note.link.href}>{note.link.label}</TextLink>
              </p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
