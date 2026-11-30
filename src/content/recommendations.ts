import { z } from "zod";
import type { Recommendation } from "@/domain/portfolio";
import data from "./data/recommendations.json";
import {
  optionalPublicFile,
  optionalUrl,
  parseContent,
  slug,
  text,
  withoutUndefined,
} from "./fields";

const letter = z
  .strictObject({
    id: slug,
    author: text,
    role: text,
    organization: text,
    highlight: text,
    letter: text,
    letterUrl: optionalPublicFile,
    authorUrl: optionalUrl,
    organizationUrl: optionalUrl,
  })
  .transform(withoutUndefined);

/** Letters are reproduced verbatim; paragraphs are separated by blank lines. */
export const RECOMMENDATIONS: Recommendation[] = parseContent(
  z.strictObject({ letters: z.array(letter) }),
  data,
  "recommendations.json"
).letters;
