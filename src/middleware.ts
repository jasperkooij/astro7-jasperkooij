import { defineMiddleware } from 'astro:middleware';
import { getStory, pathToSlug } from './lib/storyblok/api';
import { isValidPreview } from './lib/storyblok/preview';
import { storyToMarkdown } from './lib/markdown';

const HTML_CACHE = 'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400';

function securityHeaders(headers: Headers, framedByStoryblok: boolean) {
	headers.set('X-Content-Type-Options', 'nosniff');
	headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
	headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
	headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), interest-cohort=()');
	if (framedByStoryblok) {
		// The Visual Editor shows the page in an iframe on app.storyblok.com.
		headers.delete('X-Frame-Options');
		headers.set('Content-Security-Policy', "frame-ancestors 'self' https://app.storyblok.com");
	} else {
		headers.set('X-Frame-Options', 'DENY');
		headers.set('Content-Security-Policy', "frame-ancestors 'none'");
	}
}

/** Paths that are pages (Storyblok stories), not files or API routes. */
function isPagePath(pathname: string): boolean {
	return (
		!pathname.startsWith('/api/') && !pathname.startsWith('/_') && !/\.[a-z0-9]+$/i.test(pathname)
	);
}

export const onRequest = defineMiddleware(async (context, next) => {
	const { url, request } = context;
	const accept = request.headers.get('accept') || '';
	const prefersMarkdown =
		accept.includes('text/markdown') ||
		(accept.includes('text/plain') && !accept.includes('text/html'));

	if (prefersMarkdown && isPagePath(url.pathname) && !url.searchParams.has('_storyblok')) {
		const story = await getStory(pathToSlug(url.pathname));
		const headers = new Headers({
			'Content-Type': 'text/markdown; charset=utf-8',
			'Cache-Control': HTML_CACHE,
			Vary: 'Accept',
			'X-Robots-Tag': 'noindex'
		});
		securityHeaders(headers, false);
		if (!story) {
			return new Response('# Page not found\n\nThe requested page could not be found.\n', {
				status: 404,
				headers
			});
		}
		headers.set('Link', `<${new URL(url.pathname, 'https://jasperkooij.com')}>; rel="canonical"`);
		return new Response(await storyToMarkdown(story), { status: 200, headers });
	}

	const preview = url.searchParams.has('_storyblok') && (await isValidPreview(url));
	const response = await next();

	if (isPagePath(url.pathname)) response.headers.set('Vary', 'Accept');
	securityHeaders(response.headers, preview);

	if (response.headers.get('content-type')?.includes('text/html')) {
		if (preview) {
			response.headers.set('Cache-Control', 'private, no-store');
			response.headers.set('X-Robots-Tag', 'noindex, nofollow');
		} else if (response.status === 200) {
			response.headers.set('Cache-Control', HTML_CACHE);
		} else {
			response.headers.set('Cache-Control', 'public, max-age=60');
		}
		// Chrome WebMCP origin trial token (public by design).
		const originTrialToken = import.meta.env.PUBLIC_WEBMCP_ORIGIN_TRIAL_TOKEN;
		if (typeof originTrialToken === 'string' && originTrialToken.length > 0) {
			response.headers.set('Origin-Trial', originTrialToken);
		}
	}
	return response;
});
