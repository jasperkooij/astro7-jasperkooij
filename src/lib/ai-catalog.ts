import { SITE_URL, site } from './site';

/**
 * Machine-readable list of what this site offers AI agents, served at
 * /.well-known/ai-catalog.json (AI Catalog, ai-catalog.io, specVersion 0.9).
 * Entries also carry ARD-style displayName + representativeQueries (both specs allow extra
 * members). Deliberately no /.well-known/ard.json: ARD only accepts agent artifact types
 * (MCP server cards, agent skills…) and Lighthouse flags llms.txt entries there.
 * Only lists things that exist: no API, MCP server or login on this site.
 */
const DOMAIN = new URL(SITE_URL).hostname;

export const aiCatalog = {
	specVersion: '0.9',
	host: {
		displayName: site.name,
		identifier: DOMAIN,
		documentationUrl: `${SITE_URL}/llms.txt`
	},
	entries: [
		{
			identifier: `urn:air:${DOMAIN}:llms.txt`,
			displayName: 'Site index for language models (llms.txt)',
			description:
				'Short Markdown-formatted index of every page and blog post on jasperkooij.com, with descriptions. Every page URL also returns clean Markdown when requested with "Accept: text/markdown".',
			type: 'text/plain',
			url: `${SITE_URL}/llms.txt`,
			tags: ['llms.txt', 'markdown', 'site-index'],
			representativeQueries: [
				'Who is Jasper Kooij?',
				'What pages are on jasperkooij.com?',
				'Find Jasper Kooij’s professional profile'
			]
		},
		{
			identifier: `urn:air:${DOMAIN}:llms-full.txt`,
			displayName: 'Full site content in Markdown (llms-full.txt)',
			description:
				'The complete content of every page and blog post in one Markdown-formatted file: background, services, technologies, booking engine integrations and FAQ.',
			type: 'text/plain',
			url: `${SITE_URL}/llms-full.txt`,
			tags: ['llms.txt', 'markdown', 'full-text'],
			representativeQueries: [
				'Which booking engines does Jasper Kooij integrate?',
				'What services does Jasper Kooij offer?',
				'Which technologies does Jasper Kooij work with?'
			]
		},
		{
			identifier: `urn:air:${DOMAIN}:webmcp-tools`,
			displayName: 'WebMCP tools on the homepage',
			description:
				'Tools the homepage registers for AI agents in a WebMCP-capable browser: bio, experience, services, technologies, booking engines, contact options, blog posts, the page as Markdown, scrolling to a section and the contact form (sending needs the visitor’s confirmation). Unofficial manifest; the tools run in the page, not remotely.',
			type: 'application/json',
			url: `${SITE_URL}/.well-known/webmcp.json`,
			tags: ['webmcp', 'browser-tools', 'contact'],
			representativeQueries: [
				'Contact Jasper Kooij about a web development project',
				'Ask Jasper Kooij a question through his website',
				'Get Jasper Kooij’s bio from his website'
			]
		}
	]
};

export function aiCatalogResponse(): Response {
	return new Response(JSON.stringify(aiCatalog, null, '\t'), {
		headers: {
			'Content-Type': 'application/json; charset=utf-8',
			'Access-Control-Allow-Origin': '*',
			'Cache-Control': 'public, max-age=86400'
		}
	});
}
