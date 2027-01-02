# Lynn's

A personal home for a frontend engineer's projects, writing, drawings, and other creative interests, and an exploration of building a public website with Lynx. The site is intended to feel welcoming and expressive while making work and existing platforms easy to discover.

## Status

The first browser foundation is implemented with VueLynx: a responsive homepage, a portfolio with per-project pages, a drawings gallery with per-drawing pages, an About page, three-language navigation, and a doodle carousel. The `Pages` workflow deploys it to [lynns.me](https://lynns.me) on each push to `main`. The homepage lists selected blog posts.

## Current Experience

- A homepage with a short introduction, selected projects, and a six-second doodle carousel with previous/next and pause/resume controls. It displays and advances two drawings on desktop and one drawing at widths up to 767 pixels. Reduced-motion preferences disable automatic advancement.
- Homepage project selections: Finding the Bus, Queener, and PrePrompt.
- A portfolio listing and a page per project with its summary, tags, live-site and source links, and public GitHub details (main language, stars, last update) when available.
- A Drawings gallery of all 14 doodles and a page per drawing at `/drawing/{id}`; selecting a carousel image opens it.
- An About page with an illustration and the maintainer's own story, kept in its original Chinese in every language.
- Traditional Chinese, English, and Japanese interface and introductory content, with Traditional Chinese as the initial language.
- A link to the independently hosted [blog](https://blog.lynns.me). The homepage lists selected posts with localized titles and summaries; full articles remain Chinese.
- Links to music, translation contributions, professional profiles, and project destinations.

The application uses Lynx elements and VueLynx components, with a small browser host for URLs, storage, metadata, and platform interaction. Learning this rendering and platform model is an explicit project goal. Existing articles and projects retain their own destinations. The native Lynx bundle also runs in Lynx Explorer on Android, where external links open in an in-app web view; no dedicated native application exists.

## Documentation

| Document                                             | Responsibility                                                     |
| ---------------------------------------------------- | ------------------------------------------------------------------ |
| [Product plan](docs/plan.md)                         | Scope, decisions, rationale, design direction, and open questions  |
| [Architecture](docs/architecture.md)                 | Current repository structure and implementation boundaries         |
| [Asset catalog](docs/assets.md)                      | Asset provenance, descriptive filenames, and carousel ordering     |
| [Behind-the-scenes guide](docs/guide/zh-TW/index.md) | Traditional Chinese feature walkthroughs and maintenance exercises |
| [Guide integration](docs/site-integration.md)        | Embedded guide, documentation build, and hosting contract          |
| [Contributor guide](AGENTS.md)                       | Project conventions and documentation ownership                    |

## Design Reference

The visual direction continues the [2024 Figma design](https://www.figma.com/design/OzWLzG1nfBsVsRTJw029Y4?node-id=2-4): a white desktop sidebar, a light aqua content area, coral accents, a custom wordmark, and original hand-drawn artwork. The personal website idea dates to 2023.

## Development

Requires Node.js 22.12 or later and pnpm 11.6.0.

```bash
pnpm install
pnpm run dev
```

The development command generates and watches original Markdown content and UnoCSS, and starts Rspeedy on port 3001, VitePress on port 3002, and the browser host on [localhost:3000](http://localhost:3000). The host proxies `/lynx` to Rspeedy and `/guide` to VitePress. To inspect the static build:

```bash
pnpm run build
pnpm run preview
```

The preview serves `dist/` at [localhost:4173](http://localhost:4173), including localized deep links, and the guide at `/guide/`. Set `PORT` to change its port.

Edit original writing in [About Markdown](src/content/about.md) and per-drawing files such as [drawing 01](src/content/doodles/20210730230700.md). Drawing files share their image basename and carry a quoted two-digit `id`. These sources retain their original wording in every locale and have an optional quoted `date` frontmatter field. Development and production builds regenerate their typed content; `pnpm run generate:content` also runs that step directly. See the [content maintenance guide](docs/guide/zh-TW/maintaining-content.md) for supported Markdown and date-based image names.

`pnpm run generate` rebuilds typed Markdown content, doodle placeholders, and the Playground catalog. The output in `src/content/generated/` is ignored by Git. Development, builds, type checks, and tests run this step automatically. The tracked [GitHub snapshot](src/content/snapshots/repositories.ts) keeps project details available offline. Builds refresh it when GitHub is reachable.

## Playground

Open [Playground](http://localhost:3000/playground) to browse the TypeScript notes. Each problem has a stable four-digit URL such as `/playground/0001`. Run checks the current draft against the selected test case. Switching solutions keeps drafts in memory until the page closes or reloads.

Edit the three introductions in [src/content/playground](src/content/playground). The importer reads a pinned commit from [leetcode-note](https://github.com/clhuang224/leetcode-note). It uses the local Git objects in `../leetcode-note` when available. Otherwise it fetches the commit once into `node_modules/.cache`. A clean build requires Git, tar, and access to GitHub unless the local repository contains the commit.

To update the catalog, change the revision in `scripts/import-playground.mjs` and run `pnpm run import:playground`. Review new solutions and test data for publication rights before committing. The importer excludes case names containing `example` regardless of case and omits constraints. Each problem needs a small, original first case. Follow the [temporary fixture retirement plan](docs/plan.md#playground-test-cases) when updating the pinned revision. Check the argument adapter in `runner.ts` for multi-argument, linked-list, or in-place solutions.

Development startup and production builds bundle the editor and workers. Run `pnpm run build:playground` after editing them during development, then reload the problem page.

## Checks

```bash
pnpm run check
pnpm run build
```

`check` runs ESLint, strict TypeScript checking, Vitest, and Prettier checking. Tests cover route parsing (including detail pages), bridge-state validation, GitHub response parsing, carousel progression, and content resources. They do not establish keyboard, assistive-technology, native-runtime, or hosting compatibility; those require separate verification. Git hooks run the commit-time checks and tests before pushes; the GitHub Actions workflow runs `check` and `build`.

## Build And Hosting

The build combines a Rspeedy Web bundle with an Rsbuild browser host. Its verification step checks that the host HTML, Lynx Web bundle, bridge, and original wordmark exist. See [the architecture guide](docs/architecture.md) for the runtime boundary and compatibility pins.

Production hosting must serve the complete `dist/` directory, its root-relative paths, JavaScript workers, and WASM files with appropriate MIME types. It must also support the localized page URLs. The `Pages` workflow deploys the site to GitHub Pages.
