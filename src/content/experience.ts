import { z } from "zod";
import type { Experience } from "@/domain/portfolio";
import data from "./data/experience.json";
import {
  newestFirst,
  optionalPublicFile,
  optionalUrl,
  parseContent,
  period,
  slug,
  text,
  withoutUndefined,
} from "./fields";

const role = z
  .strictObject({
    id: slug,
    company: text,
    url: optionalUrl,
    logo: optionalPublicFile,
    role: text,
    period,
    companySummary: text,
    description: text,
    skills: z.array(text),
  })
  .transform(withoutUndefined);

/** Roles, newest first whatever order the file lists them in. */
export const EXPERIENCE: Experience[] = newestFirst(
  parseContent(
    z.strictObject({ roles: z.array(role) }),
    data,
    "experience.json"
  ).roles
);
