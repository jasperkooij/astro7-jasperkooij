# Migration: Builder.io → Storyblok (Dec 2026)

Done on branch `storyblok-migration` in this repo (not a new repo): Cloudflare Workers Builds gives the
branch a preview URL, and merging to `main` switches the live site — no DNS change.

## Done

- Storyblok content model in code (`scripts/storyblok/`), demo blocks removed, Home migrated 1:1 and published
- Profile photo moved to Storyblok assets (served through the Storyblok image service as AVIF/WebP)
- Builder.io SDK, Svelte, turndown/linkedom and `@astrojs/sitemap` removed; Astro 7.2 → 7.4
- Story-driven sitemap, llms.txt, llms-full.txt, Markdown negotiation and JSON-LD
- Visual Editor preview with signed-token validation; webhook with HMAC signature
- Lighthouse (local production build): 100 performance mobile + desktop, 100 accessibility, 100 best practices

## Cutover checklist

1. Add Worker secrets: `STORYBLOK_PUBLIC_TOKEN`, `STORYBLOK_PREVIEW_TOKEN`, `STORYBLOK_WEBHOOK_SECRET`
2. Push the branch → test the preview URL (HTML, `Accept: text/markdown`, `/llms.txt`, `/sitemap-index.xml`)
3. Storyblok → Settings → Visual Editor: preview URL = branch preview URL (later `https://jasperkooij.com/`)
4. Storyblok → Settings → Webhooks: `https://jasperkooij.com/api/revalidate`, secret = `STORYBLOK_WEBHOOK_SECRET`,
   triggers: story published / unpublished / deleted / moved
5. Merge to `main`, run PageSpeed Insights on the live URL
6. Remove the old `WEBHOOK_SECRET` Worker secret, cancel Builder.io, revoke the Storyblok personal access token
