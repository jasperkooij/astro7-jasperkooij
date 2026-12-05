import { SITE_URL, site } from './site';

/**
 * Machine-readable list of what this site offers AI agents, served at
 * /.well-known/ai-catalog.json (AI Catalog, ai-catalog.io, specVersion 0.9).
 * Entries also carry ARD-style displayName + representativeQueries (both specs allow extra
 * members). Lighthouse validates it as an ARD manifest, which only accepts agent artifact
 * types, so llms.txt / llms-full.txt are not listed here (robots.txt, the Link header and
 * <head> already point to them). No /.well-known/ard.json for the same reason.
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
