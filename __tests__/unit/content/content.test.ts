import { HOME_SECTIONS } from "@/config/navigation";
import {
  EDUCATION,
  EXPERIENCE,
  PROFILE,
  PROJECTS,
  RECOMMENDATIONS,
  SKILL_GROUPS,
} from "@/content";
import type { Period } from "@/domain/portfolio";
import { buildRouteStops, careerFacts, fillCareerFacts } from "@/lib/career";
import { monthIndex } from "@/lib/dates";
import { annotateHeadline } from "@/lib/proof";

/**
 * Rules the content files only state in comments. A mistake here would
 * reach the page without breaking the build, so the real data is checked.
 */
describe("content", () => {
  const duplicates = (ids: string[]) =>
    ids.filter((id, index) => ids.indexOf(id) !== index);

  it.each([
    ["experience", EXPERIENCE],
    ["education", EDUCATION],
    ["projects", PROJECTS],
    ["recommendations", RECOMMENDATIONS],
    ["skill groups", SKILL_GROUPS],
  ])("gives every entry in %s its own id", (_, entries) => {
    expect(duplicates(entries.map((entry) => entry.id))).toEqual([]);
  });

  it.each([
    ["experience", EXPERIENCE],
    ["education", EDUCATION],
  ])("starts every period in %s before it ends", (_, entries) => {
    const backwards = (period: Period) =>
      period.end !== undefined &&
      monthIndex(period.end) < monthIndex(period.start);
    expect(
      entries.filter((entry) => backwards(entry.period)).map(({ id }) => id)
    ).toEqual([]);
  });

  it.each([
    ["experience", EXPERIENCE],
    ["education", EDUCATION],
  ])("lists %s newest first", (_, entries) => {
    const starts = entries.map((entry) => monthIndex(entry.period.start));
    expect(starts).toEqual([...starts].sort((a, b) => b - a));
  });

  it("fills every placeholder in the intro", () => {
    const intro = fillCareerFacts(
      PROFILE.intro,
      careerFacts(EXPERIENCE, "2026-11")
    );
    expect(intro).not.toMatch(/[{}]/);
  });

  it("places a marker in the headline for every source", () => {
    const markers = annotateHeadline(PROFILE.headline, PROFILE.proof).filter(
      (segment) => segment.note !== undefined
    );
    expect(markers).toHaveLength(PROFILE.proof.length);
  });

  it("quotes only letters that exist", () => {
    const letters = new Set(RECOMMENDATIONS.map((letter) => letter.id));
    const missing = PROFILE.proof.flatMap((note) =>
      note.kind === "reference" && !letters.has(note.recommendationId)
        ? [note.recommendationId]
        : []
    );
    expect(missing).toEqual([]);
  });

  it("links each source to a place on the home page", () => {
    const anchors = new Set<string>([
      ...HOME_SECTIONS.map((section) => section.id),
      ...buildRouteStops(EXPERIENCE, EDUCATION).map((stop) => stop.anchor),
    ]);
    const broken = PROFILE.proof.flatMap((note) =>
      note.kind === "fact" &&
      note.link.href.startsWith("#") &&
      !anchors.has(note.link.href.slice(1))
        ? [note.link.href]
        : []
    );
    expect(broken).toEqual([]);
  });
});
