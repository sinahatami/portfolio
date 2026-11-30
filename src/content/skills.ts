import { z } from "zod";
import type { SkillGroup } from "@/domain/portfolio";
import data from "./data/skills.json";
import { parseContent, slug, text } from "./fields";

const group = z.strictObject({
  id: slug,
  title: text,
  skills: z.array(text),
});

export const SKILL_GROUPS: SkillGroup[] = parseContent(
  z.strictObject({ groups: z.array(group) }),
  data,
  "skills.json"
).groups;
