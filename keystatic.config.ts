import { collection, config, fields, singleton } from "@keystatic/core";
import { cmsEnv } from "@/config/env";

/**
 * The content editor at /keystatic. It writes the JSON files in
 * `src/content/data/` and the posts in `src/content/posts/`; the modules in
 * `src/content/` read and check those files, so these forms and the zod
 * schemas there describe the same shapes. Change both together.
 */

const REPO = { owner: "sinahatami", name: "portfolio" } as const;

const SLUG = {
  regex: /^[a-z0-9]+(-[a-z0-9]+)*$/,
  message: "Use lowercase words joined by hyphens",
};
const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;
const OPTIONAL_MONTH = /^(\d{4}-(0[1-9]|1[0-2]))?$/;
const MONTH_MESSAGE = "Use year and month, like 2021-06";

const required = (
  label: string,
  options: { description?: string; multiline?: boolean } = {}
) => fields.text({ label, ...options, validation: { isRequired: true } });

const id = (usedIn: string) =>
  fields.text({
    label: "ID",
    description: `Used in ${usedIn}. Changing it breaks links to the old one.`,
    validation: { isRequired: true, pattern: SLUG },
  });

const url = (label: string, description?: string) =>
  fields.url({ label, ...(description ? { description } : {}) });

const requiredUrl = (label: string) =>
  fields.url({ label, validation: { isRequired: true } });

const list = (label: string, item: string) =>
  fields.array(fields.text({ label: item, validation: { isRequired: true } }), {
    label,
    itemLabel: (props) => props.value,
  });

const period = fields.object(
  {
    start: fields.text({
      label: "Start",
      description: "Year and month, like 2021-06.",
      validation: {
        isRequired: true,
        pattern: { regex: MONTH, message: MONTH_MESSAGE },
      },
    }),
    end: fields.text({
      label: "End",
      description: "Year and month. Leave empty while it's ongoing.",
      validation: {
        pattern: { regex: OPTIONAL_MONTH, message: MONTH_MESSAGE },
      },
    }),
  },
  { label: "Period", layout: [6, 6] }
);

/**
 * Images and PDFs are paths to files in public/, not uploads: Keystatic names
 * uploaded files after their place in a list ("roles/0/logo.png") and moves
 * them when the list is reordered.
 */
const PUBLIC_FILE = /^(\/[\w.-]+)+$/;
const OPTIONAL_PUBLIC_FILE = /^((\/[\w.-]+)+)?$/;
const PUBLIC_FILE_MESSAGE = "Use a path in public/, like /logo/iran-eit.png";

const publicFile = (label: string, example: string, isRequired = false) =>
  fields.text({
    label,
    description: `A file in public/, like ${example}. Add the file to the repository first.`,
    validation: {
      isRequired,
      pattern: {
        regex: isRequired ? PUBLIC_FILE : OPTIONAL_PUBLIC_FILE,
        message: PUBLIC_FILE_MESSAGE,
      },
    },
  });

const logo = publicFile("Logo", "/logo/iran-eit.png");

export default config({
  storage:
    cmsEnv.storage() === "github"
      ? { kind: "github", repo: REPO }
      : { kind: "local" },
  ui: {
    brand: { name: "Portfolio content" },
    navigation: {
      Profile: ["profile"],
      Career: ["experience", "education", "recommendations"],
      Work: ["projects", "skills"],
      Writing: ["posts"],
    },
  },
  singletons: {
    profile: singleton({
      label: "Profile",
      path: "src/content/data/profile",
      format: { data: "json" },
      schema: {
        name: required("Name"),
        initials: required("Initials"),
        role: required("Role"),
        headline: required("Headline", {
          description: "The large claim at the top of the home page.",
          multiline: true,
        }),
        proof: fields.array(
          fields.conditional(
            fields.select({
              label: "Source",
              options: [
                { label: "A fact on this site", value: "fact" },
                { label: "A reference letter", value: "reference" },
              ],
              defaultValue: "fact",
            }),
            {
              fact: fields.object({
                after: required("After", {
                  description:
                    "The exact headline words the note marker follows.",
                }),
                cite: required("Short source", {
                  description: "A few words, for tight spaces.",
                }),
                title: required("Title"),
                body: required("Body", { multiline: true }),
                link: fields.object(
                  {
                    label: required("Link text"),
                    href: required("Link", {
                      description: "A place on the page, like #projects.",
                    }),
                  },
                  { layout: [6, 6] }
                ),
              }),
              reference: fields.object({
                after: required("After", {
                  description:
                    "The exact headline words the note marker follows.",
                }),
                recommendationId: fields.text({
                  label: "Letter ID",
                  description: "The ID of a letter under Recommendations.",
                  validation: { isRequired: true, pattern: SLUG },
                }),
              }),
            }
          ),
          {
            label: "Headline sources",
            description: "Numbered notes under the headline, in order.",
            itemLabel: (props) => props.value.fields.after.value,
          }
        ),
        intro: required("Intro", {
          description:
            "Follows the role line. {industryYears} becomes the years in industry roles, worked out from Experience.",
          multiline: true,
        }),
        description: required("Description", {
          description: "For search engines and link previews.",
          multiline: true,
        }),
        location: fields.object(
          {
            label: required("Location"),
            mapUrl: requiredUrl("Map link"),
            timeZone: required("Time zone", {
              description:
                "A time zone name such as Europe/Rome, for the local time in the contact section.",
            }),
          },
          { label: "Location", layout: [4, 4, 4] }
        ),
        availability: fields.object(
          {
            open: fields.checkbox({ label: "Open to new roles" }),
            label: required("Label"),
          },
          { label: "Availability", layout: [6, 6] }
        ),
        photo: fields.object(
          {
            src: publicFile("Photo", "/avatar.jpg", true),
            alt: required("Description of the photo"),
          },
          { label: "Photo" }
        ),
        website: requiredUrl("Website"),
        sourceCode: requiredUrl("Source code"),
        email: required("Email"),
        socials: fields.array(
          fields.object(
            {
              id: fields.select({
                label: "Network",
                options: [
                  { label: "GitHub", value: "github" },
                  { label: "LinkedIn", value: "linkedin" },
                ],
                defaultValue: "github",
              }),
              label: required("Label"),
              handle: required("Handle"),
              url: requiredUrl("Profile link"),
            },
            { layout: [6, 6, 6, 6] }
          ),
          {
            label: "Social profiles",
            itemLabel: (props) => props.fields.label.value,
          }
        ),
      },
    }),

    experience: singleton({
      label: "Experience",
      path: "src/content/data/experience",
      format: { data: "json" },
      schema: {
        roles: fields.array(
          fields.object({
            id: id("links like #experience-iran-eit"),
            company: required("Company"),
            url: url("Company website"),
            logo,
            role: required("Role", {
              description:
                "A title with “research” in it counts as research, not industry.",
            }),
            period,
            companySummary: required("About the company", { multiline: true }),
            description: required("What you did", { multiline: true }),
            skills: list("Skills", "Skill"),
          }),
          {
            label: "Roles",
            description: "Shown newest first, whatever the order here.",
            itemLabel: (props) =>
              `${props.fields.company.value}, ${props.fields.role.value}`,
          }
        ),
      },
    }),

    education: singleton({
      label: "Education",
      path: "src/content/data/education",
      format: { data: "json" },
      schema: {
        degrees: fields.array(
          fields.object({
            id: id("links like #education-unige"),
            school: required("School"),
            url: url("School website"),
            logo,
            degree: required("Degree"),
            focus: required("Focus"),
            period,
            thesis: fields.text({ label: "Thesis" }),
            coursework: list("Coursework", "Course"),
          }),
          {
            label: "Degrees",
            description: "Shown newest first, whatever the order here.",
            itemLabel: (props) => props.fields.degree.value,
          }
        ),
      },
    }),

    recommendations: singleton({
      label: "Recommendations",
      path: "src/content/data/recommendations",
      format: { data: "json" },
      schema: {
        letters: fields.array(
          fields.object({
            id: id("links like #reference-payam-jabbari"),
            author: required("Author"),
            role: required("Author's role"),
            organization: required("Organization"),
            highlight: required("Highlight", {
              description:
                "A short excerpt that leads the card. [Brackets] mark your edits.",
              multiline: true,
            }),
            letter: required("Letter", {
              description:
                "Verbatim, so leave the author's wording alone. Separate paragraphs with a blank line.",
              multiline: true,
            }),
            letterUrl: publicFile("Letter PDF", "/recommendations/letter.pdf"),
            authorUrl: url("Author's profile"),
            organizationUrl: url("Organization website"),
          }),
          {
            label: "Letters",
            description: "Shown in this order.",
            itemLabel: (props) => props.fields.author.value,
          }
        ),
      },
    }),

    projects: singleton({
      label: "Projects",
      path: "src/content/data/projects",
      format: { data: "json" },
      schema: {
        projects: fields.array(
          fields.object({
            id: id("links like #project-holdsup"),
            title: required("Title"),
            description: required("Description", { multiline: true }),
            domains: fields.multiselect({
              label: "Domains",
              options: [
                { label: "Web", value: "web" },
                { label: "Machine learning", value: "ml" },
                { label: "Data", value: "data" },
                { label: "Systems", value: "systems" },
              ],
            }),
            stack: list("Stack", "Technology"),
            sourceUrl: requiredUrl("Source code"),
            liveUrl: url("Live site"),
          }),
          {
            label: "Projects",
            description:
              "Shown in this order; the first six show before “Show all”.",
            itemLabel: (props) => props.fields.title.value,
          }
        ),
      },
    }),

    skills: singleton({
      label: "Skills",
      path: "src/content/data/skills",
      format: { data: "json" },
      schema: {
        groups: fields.array(
          fields.object({
            id: id("the skills table, to tell groups apart"),
            title: required("Title"),
            skills: list("Skills", "Skill"),
          }),
          {
            label: "Groups",
            description:
              "Usage is worked out from Experience and Projects, never self-rated.",
            itemLabel: (props) => props.fields.title.value,
          }
        ),
      },
    }),
  },
  collections: {
    posts: collection({
      label: "Posts",
      path: "src/content/posts/*",
      slugField: "title",
      format: { contentField: "content" },
      entryLayout: "content",
      columns: ["title", "date"],
      schema: {
        title: fields.slug({
          name: { label: "Title" },
          slug: {
            label: "Address",
            description: "The post lives at /blog/<address>.",
          },
        }),
        date: fields.date({ label: "Date", validation: { isRequired: true } }),
        description: required("Summary", { multiline: true }),
        tags: list("Tags", "Tag"),
        content: fields.markdoc({ label: "Content", extension: "md" }),
      },
    }),
  },
});
