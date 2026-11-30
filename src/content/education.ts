import { z } from "zod";
import type { Education } from "@/domain/portfolio";
import data from "./data/education.json";
import {
  newestFirst,
  optionalPublicFile,
  optionalText,
  optionalUrl,
  parseContent,
  period,
  slug,
  text,
  withoutUndefined,
} from "./fields";

const degree = z
  .strictObject({
    id: slug,
    school: text,
    url: optionalUrl,
    logo: optionalPublicFile,
    degree: text,
    focus: text,
    period,
    thesis: optionalText,
    coursework: z.array(text),
  })
  .transform(withoutUndefined);

/** Degrees, newest first whatever order the file lists them in. */
export const EDUCATION: Education[] = newestFirst(
  parseContent(
    z.strictObject({ degrees: z.array(degree) }),
    data,
    "education.json"
  ).degrees
);
