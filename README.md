# Sina Hatami — Portfolio

Personal site of Sina Hatami, software engineer and data scientist in Genoa, Italy.

- Live: [sinahatami.vercel.app](https://sinahatami.vercel.app/)
- Source: [github.com/sinahatami/portfolio](https://github.com/sinahatami/portfolio)

[![Portfolio preview](/public/screenshot.png)](https://sinahatami.vercel.app/)

## What's on the site

- **Genoa at night**: the home page opens on the city seen from the sea, drawn in code: the old town climbing the hill, the port's cranes, the Matitone tower and the Lanterna lighthouse on its rock. The lighthouse beam turns all the time; it lights the name as it crosses the city and flashes as it faces you, and the windows' light lies on the water.
- **Sourced headline**: each claim in the opening line carries a numbered note, and the notes underneath give the evidence: the role, the projects, or a sentence quoted from a recommendation letter.
- **Work**: roles and degrees as rows, newest first, under a timeline with a lane each for industry, research and study. Pointing at a row lights its period on the timeline, so overlaps and gaps are visible at a glance.
- **Projects**: every public repository as a card, joined with live GitHub data (primary language, last update) and filterable by area: web, machine learning, data and signals, systems and XR. Each title opens the full story in a side sheet, with a link to copy and share. A summary of all public repositories by language closes the section.
- **Skills as evidence**: the lit windows of a building at night. Each skill is a window, and the more roles and projects used it, the brighter it burns; choosing one lists those roles and projects with links. The windows switch on one by one the first time they come into view. Nothing is self-rated; it all comes from the content.
- **References**: recommendation letters quoted verbatim, with the PDF originals.
- **Writing**: articles written in Markdown, at `/blog`, each with a link to copy.
- **Contact**: the email address with a button to copy it, the time in Genoa right now, and a validated form backed by a rate-limited server action and Resend. It emails only the owner's inbox, and a hidden trap field drops bot submissions.
- **Finding your way**: a thread of lamp light along the header shows how far down the page you are, a button takes you back to the top, and with a mouse a lantern goes with the pointer: a soft pool of light behind the page and a ring that opens over links and buttons.
- **Night or day**: Genoa at night by default, or the same harbour in daylight, chosen with the switch in the header (or the command menu, or by voice). The choice is remembered and applied before the page paints.
- **Command palette** (`⌘K` / `Ctrl+K`) and **voice control**, both driven by one command registry.
- **Tooltips** on icon-only controls, and on the headline's note markers, which name their source.
- A print stylesheet for a résumé printout, reduced-motion support, and keyboard and screen-reader support.

## Design system: "Lanterna"

The Lanterna has guided ships into Genoa since the twelfth century, and the site is the city at night, seen from the sea. The scene at the top is a canvas sky with the beam, an SVG town generated from a seed (the same on every visit and at every size), and the name as real text with a lit copy over it that shows only inside the beam, through a CSS mask the scene moves as the beam turns. It runs only while it's on screen and draws one still frame for reduced motion. The social image is the same scene, frozen, rendered at build time.

Light means attention: lamp amber marks the current section, focus, hover, the headline's note markers and the sweep of light that crosses a row or card when you point at it, always from the right, where the lighthouse stands. With a mouse, the pointer carries a lantern of its own, and a thread of lamp light along the header marks how far down the page you are. Green is the harbour light beside "Open to new roles", nothing else.

| Token      | Value     | Use                                                       |
| ---------- | --------- | --------------------------------------------------------- |
| Night      | `#0a1430` | Page background                                           |
| Deep night | `#040917` | The frosted header, the menu, the sky's zenith            |
| Moonlight  | `#e8ecf6` | Text                                                      |
| Mist       | `#a3aecb` | Descriptions, dates, metadata                             |
| Rule       | `#1f2d5c` | Row dividers and borders                                  |
| Lamp       | `#ffb547` | Buttons, focus, the active section, note markers, windows |
| Harbour    | `#45e0a0` | The availability light                                    |

The display face is **Bodoni Moda**, a revival of Bodoni's Italian didone, with its optical-size axis held low on the name so the hairlines survive at 230px; text is set in **Jost**, and code in **JetBrains Mono**. Every display style pins a low optical size, so the hairlines hold on ordinary screens. The icon is the monogram "SH" in Bodoni with a lit amber full stop, on a night tile. By day the night becomes the ink: pale pages, navy text, a deeper amber, and the harbour drawn in daylight. All tokens live in [`src/app/globals.css`](src/app/globals.css); the scene's geometry and the beam are in [`src/lib/harbor.ts`](src/lib/harbor.ts).

## Architecture

```
src/
├── app/                 Routes (Next.js App Router) — the "pages" of atomic design
├── components/
│   ├── atoms/           Button, Input, Icon, TextLink, Kbd…
│   ├── molecules/       FormField, PeriodLabel, ChoiceChips, Availability, CopyButton, LocalTime…
│   ├── organisms/       Hero, HarborScene, CareerTable, ProjectIndex, SkillsExplorer, ContactForm, CommandPalette, LanternCursor, BackToTop…
│   ├── templates/       SiteShell, PageSection, PageIntro, ArticleLayout, StatusLayout
│   └── providers/       Command-center context
├── content/             Site content: data/*.json and posts/*.md (edited at /keystatic), loaded and checked with zod
├── domain/              Entities and ports (interfaces) shared by every layer
├── lib/                 Pure logic: dates, career timeline, headline notes, repo matching, skill evidence, the harbour scene, commands
├── server/              Use cases and adapters (GitHub, email, rate limiting, blog)
│   └── container.ts     Composition root — the only place concrete adapters are chosen
├── actions/             Server actions (thin HTTP adapters over use cases)
├── emails/              React Email template for the inbox notification
├── hooks/               Client hooks (scroll spy, scroll progress, speech recognition…)
└── config/              Navigation, site settings, environment access
```

### Principles in practice

- **Single responsibility** — content, pure logic, server use cases and presentation live in separate layers. The contact server action only adapts the request; `ContactService` owns the use case.
- **Open/closed** — sections, navigation and commands are data. Adding a section to `config/navigation.ts` updates the header, scroll spy, command palette and voice control without touching them.
- **Liskov substitution** — atoms accept their native element props, so a `Button` or `Input` can replace the element it wraps.
- **Interface segregation** — ports are small (`EmailSender.send`, `RateLimiter.consume`, `GitHubClient`), and organisms receive only the data they render.
- **Dependency inversion** — use cases depend on interfaces in `domain/` and `server/*`; `server/container.ts` injects the concrete adapters. Pages pass plain props into presentational organisms.

### Patterns

| Pattern            | Where                                                                       |
| ------------------ | --------------------------------------------------------------------------- |
| Repository         | `BlogRepository` → `FileSystemBlogRepository`                               |
| Adapter            | `GitHubRestClient`, `ResendEmailSender`, `useSpeechRecognition`             |
| Strategy           | `RateLimiter` → `FixedWindowRateLimiter` (swap for Redis/KV)                |
| Null Object        | `UnconfiguredEmailSender` when no email provider is configured              |
| Command + Factory  | `buildCommands()` registry consumed by the palette and voice control        |
| Composition root   | `server/container.ts` with lazy singletons                                  |
| Observer           | `useScrollSpy` over `IntersectionObserver`                                  |
| Schema validation  | `src/content/*.ts` parse the editor's JSON with zod when the site builds    |
| Polymorphic slot   | `Button asChild` via Radix `Slot`                                           |

## Getting started

Requires Node.js 20+ and Yarn 1.

```bash
yarn install
yarn dev
```

Create `.env.local` (all values optional for local development):

```bash
NEXT_PUBLIC_BASE_URL=http://localhost:3000
GITHUB_TOKEN=            # raises the GitHub API rate limit
RESEND_API_KEY=          # without it, the contact form reports that email is not configured
ADMIN_EMAIL=             # inbox for contact messages
FROM_EMAIL=              # verified sender for notifications
GOOGLE_VERIFICATION_ID=
NEXT_PUBLIC_KEYSTATIC_STORAGE= # "github" to edit content on the live site (see below)
```

## Editing content

The site's content lives in files, and [Keystatic](https://keystatic.com) edits them at `/keystatic`:

- `src/content/data/*.json`: profile, experience, education, projects, skills and recommendation letters
- `src/content/posts/*.md`: blog posts

Each module in `src/content/` reads its file and checks it with zod when the site builds. A bad edit fails the build, naming the file and the field, instead of reaching the page. Figures such as years of experience are worked out from these files, not typed in, and roles and degrees sort themselves by date.

**Locally:** run `yarn dev`, open [localhost:3000/keystatic](http://localhost:3000/keystatic), edit and save. Keystatic writes the files; review and commit them like any other change.

**On the live site:** with `NEXT_PUBLIC_KEYSTATIC_STORAGE=github`, the editor signs you in with GitHub and saves each edit as a commit to this repository, which CI checks and Vercel deploys. Only people with write access to the repository can sign in. To set it up once:

1. Add `NEXT_PUBLIC_KEYSTATIC_STORAGE=github` to `.env.local`, run `yarn dev` and open `/keystatic`. Keystatic offers to create a GitHub App for the repository, then writes its settings to `.env`: `KEYSTATIC_GITHUB_CLIENT_ID`, `KEYSTATIC_GITHUB_CLIENT_SECRET`, `KEYSTATIC_SECRET` and `NEXT_PUBLIC_KEYSTATIC_GITHUB_APP_SLUG`.
2. Add those four and `NEXT_PUBLIC_KEYSTATIC_STORAGE=github` to the Vercel project's environment variables.
3. In the GitHub App's settings, add `https://sinahatami.vercel.app/api/keystatic/github/oauth/callback` as a callback URL, then redeploy.

Without that variable, `/keystatic` and its API return 404 in production.

Images and PDFs are paths to files in `public/` rather than uploads, because Keystatic names uploaded files after their position in a list and renames them when the list is reordered. To add a logo, put the file in `public/logo/` first, then enter its path. Prettier skips the content files, so the editor's formatting and the format check never disagree.

## Scripts

| Command                 | Purpose                                                             |
| ----------------------- | ------------------------------------------------------------------- |
| `yarn dev`              | Development server (Turbopack)                                      |
| `yarn build`            | Production build                                                    |
| `yarn start`            | Serve the production build                                          |
| `yarn lint`             | ESLint                                                              |
| `yarn type-check`       | TypeScript, strict mode                                             |
| `yarn test`             | Vitest unit and component tests                                     |
| `yarn test:coverage`    | Vitest with V8 coverage                                             |
| `yarn test:e2e`         | Playwright end-to-end tests (desktop and mobile Chrome)             |
| `yarn lighthouse [url]` | Lighthouse scores for mobile and desktop, reports in `.lighthouse/` |
| `yarn knip`             | Find unused files, exports and packages                             |

End-to-end tests and Lighthouse run against the production build, so run
`yarn build` first. Playwright starts the server itself; for Lighthouse, run
`yarn start` in another terminal. The first Playwright run needs a browser:
`yarn playwright install chromium`.

## Contact

Sina Hatami — [hatamisinaa@gmail.com](mailto:hatamisinaa@gmail.com) · [LinkedIn](https://www.linkedin.com/in/sina-hatami/) · [GitHub](https://github.com/sinahatami)

## License

MIT
