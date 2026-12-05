import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { bumpCacheVersion } from '../../lib/storyblok/api';

export const prerender = false;

async function hmacSha1Hex(secret: string, body: string): Promise<string> {
	const key = await crypto.subtle.importKey(
		'raw',
		new TextEncoder().encode(secret),
		{ name: 'HMAC', hash: 'SHA-1' },
		false,
		['sign']
	);
	const signature = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(body));
	return [...new Uint8Array(signature)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function timingSafeEqual(a: string, b: string): boolean {
	if (a.length !== b.length) return false;
	let diff = 0;
	for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
	return diff === 0;
}

/**
 * Storyblok webhook (story published / unpublished / deleted / moved).
 * Authenticated by Storyblok's `webhook-signature` (HMAC-SHA1 of the raw body, paid plans)
 * or a `?key=` query parameter holding the same secret (Storyblok's free plan has no
 * webhook secrets). Invalidates every cached story by bumping the KV cache version.
 */
export const POST: APIRoute = async ({ request, url }) => {
	const secret = (env as unknown as { STORYBLOK_WEBHOOK_SECRET?: string }).STORYBLOK_WEBHOOK_SECRET;
	if (!secret) return new Response('Webhook secret not configured', { status: 500 });

	const body = await request.text();
	const signature = request.headers.get('webhook-signature');
	const key = url.searchParams.get('key');
	const authorized = signature
		? timingSafeEqual(signature, await hmacSha1Hex(secret, body))
		: key !== null && timingSafeEqual(key, secret);
	if (!authorized) {
		return new Response('Unauthorized', { status: 401 });
	}

	let payload: { action?: string; full_slug?: string } = {};
	try {
		payload = JSON.parse(body);
	} catch {
		return new Response('Invalid JSON', { status: 400 });
	}

	const version = await bumpCacheVersion();
	if (!version) return new Response('KV not available', { status: 500 });

	return Response.json({ revalidated: true, action: payload.action, slug: payload.full_slug });
};
