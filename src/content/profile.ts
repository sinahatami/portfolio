import { z } from "zod";
import type { Profile, ProofNote } from "@/domain/portfolio";
import data from "./data/profile.json";
import { parseContent, publicFile, slug, text, timeZone } from "./fields";

/** The editor stores a choice as `{ discriminant, value }`. */
const proofNote = z
  .discriminatedUnion("discriminant", [
    z.strictObject({
      discriminant: z.literal("fact"),
      value: z.strictObject({
        after: text,
        cite: text,
        title: text,
        body: text,
        link: z.strictObject({ label: text, href: text }),
      }),
    }),
    z.strictObject({
      discriminant: z.literal("reference"),
      value: z.strictObject({ after: text, recommendationId: slug }),
    }),
  ])
  .transform(
    (note): ProofNote =>
      note.discriminant === "fact"
        ? { kind: "fact", ...note.value }
        : { kind: "reference", ...note.value }
  );

const profile = z.strictObject({
  name: text,
  initials: text,
  role: text,
  headline: text,
  proof: z.array(proofNote),
  intro: text,
  description: text,
  location: z.strictObject({ label: text, mapUrl: z.url(), timeZone }),
  availability: z.strictObject({ open: z.boolean(), label: text }),
  photo: z.strictObject({ src: publicFile, alt: text }),
  website: z.url(),
  sourceCode: z.url(),
  email: z.email(),
  socials: z.array(
    z.strictObject({
      id: z.enum(["github", "linkedin"]),
      label: text,
      handle: text,
      url: z.url(),
    })
  ),
});

export const PROFILE: Profile = parseContent(profile, data, "profile.json");
