# jasperkooij.com

Source for [jasperkooij.com](https://jasperkooij.com) — an Astro 7 site with content from [Storyblok](https://www.storyblok.com/) (headless CMS, space 1003086, US region), cached in Cloudflare KV, and deployed on Cloudflare Workers. Pages ship no framework JavaScript.

## Stack

- [Astro 7](https://astro.build) with the [`@astrojs/cloudflare`](https://docs.astro.build/en/guides/integrations-guide/cloudflare/) adapter (Node 22.23.4+, see `.node-version`)
- [Tailwind CSS v4](https://tailwindcss.com) (CSS-first config, `src/styles/global.css`) + [daisyUI](https://daisyui.com) (only the components in use)
- [Storyblok](https://www.storyblok.com/) as the CMS. Every page is a story rendered by `src/pages/[...slug].astro`; stories are cached in the `CONTENT_CACHE` KV namespace (`src/lib/storyblok/api.ts`)
- `POST /api/revalidate` — Storyblok webhook (secret via `?key=` or HMAC signature) that invalidates the KV cache when content is published

## Content model

Defined in code in `scripts/storyblok/components.mjs` and applied with:

```
node --env-file=.env scripts/storyblok/setup.mjs            # sync blocks
node --env-file=.env scripts/storyblok/setup.mjs --content  # also reset + publish the Home story
node --env-file=.env scripts/storyblok/setup.mjs --content --draft  # reset Home as a draft (publish in Storyblok)
```

- **Page** (`page`): blocks + page type (schema.org) + SEO tab
- **Blog post** (`post`): title, excerpt, cover, date, rich text body + SEO tab. Put posts in a `blog` folder → `/blog/<slug>`
- Blocks: Section (with anchor), Hero (photo, buttons, badges; layout centered or full width with intro and stats strip), Button, Rich text, Image, Stats (+ Stat), Cards (+ Card with icon and badges), FAQ (+ FAQ item), Contact form, Blog post list
- UI is daisyUI 5, trimmed to the components in `src/styles/global.css` (`include:`); add a component there before using it

The Storyblok Visual Editor works on any deployment: drafts are only served when the request carries Storyblok's signed `_storyblok_tk` token (`src/lib/storyblok/preview.ts`).

## SEO / GEO

Generated from the published stories, so new pages are picked up automatically:

- `/sitemap-index.xml`, `/llms.txt`, `/llms-full.txt`
- Markdown version of every page via `Accept: text/markdown` (`src/middleware.ts`)
- JSON-LD `@graph` per page: WebSite, Person, the page type, FAQPage, BlogPosting, BreadcrumbList (`src/lib/seo.ts`, identity in `src/lib/site.ts`)
- WebMCP tools (`src/scripts/webmcp.ts`, `public/.well-known/webmcp.json`)

## Project structure

```text
/
├── public/              static assets, robots.txt, _headers, _redirects, .well-known/
├── scripts/storyblok/   content model + setup script (Management API)
└── src/
    ├── components/      Navbar, Footer, ContactForm, Post, blocks/ (one per Storyblok block)
    ├── layouts/         BaseLayout.astro (meta, Open Graph, JSON-LD)
    ├── lib/             storyblok/ (API, cache, preview, images, rich text), seo, markdown, site
    ├── pages/           [...slug].astro, sitemap-index.xml, llms.txt, llms-full.txt, api/revalidate
    ├── styles/          global.css
    └── middleware.ts    Markdown negotiation, security + cache headers
```

## Commands

This project uses [pnpm](https://pnpm.io).

| Command             | Action                                        |
| :------------------- | :--------------------------------------------- |
| `pnpm install`        | Install dependencies                           |
| `pnpm dev`             | Start local dev server at `localhost:4321`     |
| `pnpm build`           | Build the production site to `./dist/`         |
| `pnpm preview`         | Preview the build locally                      |
| `pnpm check`           | Type-check with `astro check`                  |
| `pnpm format`          | Format with Prettier                           |
| `pnpm generate-types`  | Regenerate Cloudflare Worker types via Wrangler |

## Environment variables

Local dev reads `.env` (gitignored). The Worker reads these at runtime, so in Cloudflare they are **secrets** on the Worker:

| Name | What |
| :--- | :--- |
| `STORYBLOK_PUBLIC_TOKEN` | Storyblok public access token (published content) |
| `STORYBLOK_PREVIEW_TOKEN` | Storyblok preview token (drafts in the Visual Editor) |
| `STORYBLOK_WEBHOOK_SECRET` | Shared secret for the Storyblok webhook (`?key=` on the free plan) |

`STORYBLOK_MANAGEMENT_TOKEN` (personal access token) is only needed locally for `scripts/storyblok/setup.mjs`.

## Deploying

The Cloudflare Worker is connected to this repo via Cloudflare's dashboard Git integration (Workers Builds) — pushing to `main` triggers a build (`pnpm install && pnpm build`) and deploy automatically, using `wrangler.jsonc` for the Worker config (KV binding, assets, compatibility flags). Other branches get a preview URL. No GitHub Actions workflow is used for deployment.
