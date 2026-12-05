import { z } from "zod";
import type { Period, YearMonth } from "@/domain/portfolio";

/**
 * Checks for the JSON the content editor (Keystatic, `keystatic.config.ts`)
 * writes. Each content module parses its file with these at import time, so
 * a bad edit fails the build and names the file and the field.
 */

/** Text the editor requires. */
export const text = z.string().min(1, "Required");

/** An IANA time zone name such as "Europe/Rome", for local times. */
export const timeZone = z.string().refine(
  (zone) => {
    try {
      new Intl.DateTimeFormat("en", { timeZone: zone });
      return true;
    } catch {
      return false;
    }
  },
  { error: "Use a time zone name, like Europe/Rome" }
);

/** Lowercase words joined by hyphens; used in links such as `#experience-…`. */
export const slug = z
  .string()
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase words joined by hyphens");

/** The editor stores an empty optional text field as "" and a URL as null. */
const empty = z.union([z.literal(""), z.null(), z.undefined()]);

export const optionalText = z
  .union([empty, z.string()])
  .transform((value) => value || undefined);

/** A file served from public/, such as "/logo/iran-eit.png". */
export const publicFile = z
  .string()
  .regex(/^(\/[\w.-]+)+$/, "Use a path in public/, like /logo/iran-eit.png");

export const optionalPublicFile = z
  .union([empty, publicFile])
  .transform((value) => value || undefined);

export const optionalUrl = z
  .union([empty, z.url()])
  .transform((value) => value || undefined);

const yearMonth = z
  .string()
  .regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Use year and month, like 2021-06")
  .transform((value) => value as YearMonth);

/** An empty end means the period is ongoing. */
export const period = z
  .strictObject({ start: yearMonth, end: z.union([z.literal(""), yearMonth]) })
  .transform(({ start, end }): Period => (end ? { start, end } : { start }))
  .refine((value) => !value.end || value.start <= value.end, {
    error: "The period ends before it starts",
  });

type WithoutUndefined<T> = {
  [K in keyof T as undefined extends T[K] ? never : K]: T[K];
} & {
  [K in keyof T as undefined extends T[K] ? K : never]?: Exclude<
    T[K],
    undefined
  >;
};

/** Drops empty optional fields, so they are absent rather than undefined. */
export function withoutUndefined<T extends object>(
  value: T
): WithoutUndefined<T> {
  return Object.fromEntries(
    Object.entries(value).filter(([, field]) => field !== undefined)
  ) as WithoutUndefined<T>;
}

/** Newest first: by start, then an ongoing period before a finished one. */
export function newestFirst<T extends { period: Period }>(entries: T[]): T[] {
  const end = (period: Period) => period.end ?? "9999-12";
  return [...entries].sort(
    (a, b) =>
      b.period.start.localeCompare(a.period.start) ||
      end(b.period).localeCompare(end(a.period))
  );
}

/** Parses one content file, or throws an error that names it. */
export function parseContent<Schema extends z.ZodType>(
  schema: Schema,
  data: unknown,
  file: string
): z.output<Schema> {
  const result = schema.safeParse(data);
  if (!result.success) {
    throw new Error(
      `${file} doesn't match its schema:\n${z.prettifyError(result.error)}`
    );
  }
  return result.data;
}
