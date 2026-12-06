import type { APIRoute } from 'astro';
import { getAllStories, isIndexable, slugToPath } from '../lib/storyblok/api';
import { storyDescription, storyTitle } from '../lib/seo';
import { SITE_URL, site } from '../lib/site';

export const prerender = false;

/** llms.txt (https://llmstxt.org), generated from the published Storyblok stories. */
export const GET: APIRoute = async () => {
	const stories = (await getAllStories()).filter(isIndexable);
	const line = (s: (typeof stories)[number]) =>
		`- [${storyTitle(s)}](${SITE_URL}${slugToPath(s.full_slug)}): ${storyDescription(s)}`;
	const pages = stories.filter((s) => s.content.component === 'page');
	const posts = stories.filter((s) => s.content.component === 'post');

	const text = [
		`# ${site.name}`,
		`> ${site.summary}`,
		'## About',
		site.about,
		'## Expertise',
		site.expertise.map((e) => `- ${e}`).join('\n'),
		'## Pages',
		pages.map(line).join('\n'),
		...(posts.length ? ['## Blog', posts.map(line).join('\n')] : []),
		'## Machine-readable versions',
		[
			'- Every page is available as Markdown: request it with an `Accept: text/markdown` header.',
			`- [Full content](${SITE_URL}/llms-full.txt): all pages and posts as one Markdown file.`,
			`- [Sitemap](${SITE_URL}/sitemap-index.xml)`
		].join('\n'),
		'## WebMCP tools',
		"The home page registers WebMCP tools (get-bio, get-services, list-technologies, list-booking-engines, get-experience, get-contact-options, list-posts, get-page-markdown, scroll-to-section, and a contact-jasper form tool) via `document.modelContext`, callable by an AI agent actively driving a live browser session on this page (requires a WebMCP-capable browser and this origin's Chrome Origin Trial to be active - not callable remotely). Full tool schemas: [/.well-known/webmcp.json](https://jasperkooij.com/.well-known/webmcp.json)",
		'## Contact',
		[
			`- Email: ${site.email}`,
			'- LinkedIn: https://www.linkedin.com/in/jasperkooij/',
			'- GitHub: https://github.com/jasperkooij',
			'- Bluesky: https://bsky.app/profile/jasperkooij.com',
			'- X: https://x.com/jasperkooij'
		].join('\n')
	].join('\n\n');

	return new Response(`${text}\n`, {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
			'Cache-Control': 'public, max-age=3600'
		}
	});
};
