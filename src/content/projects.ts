import { z } from "zod";
import type { Project } from "@/domain/portfolio";
import data from "./data/projects.json";
import {
  optionalUrl,
  parseContent,
  slug,
  text,
  withoutUndefined,
} from "./fields";

const project = z
  .strictObject({
    id: slug,
    title: text,
    description: text,
    domains: z.array(z.enum(["web", "ml", "data", "systems"])).min(1),
    stack: z.array(text),
    sourceUrl: z.url(),
    liveUrl: optionalUrl,
  })
  .transform(withoutUndefined);

/** In display order: the order they are listed in the editor. */
export const PROJECTS: Project[] = parseContent(
  z.strictObject({ projects: z.array(project) }),
  data,
  "projects.json"
).projects;
