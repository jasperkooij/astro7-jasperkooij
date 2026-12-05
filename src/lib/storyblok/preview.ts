import { previewToken } from './api';

const SPACE_ID = '1003086';
const MAX_AGE_SECONDS = 60 * 60;

async function sha1Hex(input: string): Promise<string> {
	const digest = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(input));
	return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * True only when the request comes from Storyblok's Visual Editor with a valid
 * signed token: sha1(space_id:preview_token:timestamp), less than an hour old.
 * Draft content is never served otherwise.
 */
export async function isValidPreview(url: URL): Promise<boolean> {
	if (!url.searchParams.has('_storyblok')) return false;

	const spaceId = url.searchParams.get('_storyblok_tk[space_id]');
	const timestamp = url.searchParams.get('_storyblok_tk[timestamp]');
	const token = url.searchParams.get('_storyblok_tk[token]');
	const secret = previewToken();
	if (!spaceId || !timestamp || !token || !secret || spaceId !== SPACE_ID) return false;

	const age = Math.floor(Date.now() / 1000) - Number(timestamp);
	if (!Number.isFinite(age) || age < -60 || age > MAX_AGE_SECONDS) return false;

	return (await sha1Hex(`${spaceId}:${secret}:${timestamp}`)) === token;
}

/** Visual Editor attributes for a blok (only present on draft content). */
export function editable(blok: { _editable?: string } | undefined): Record<string, string> {
	const raw = blok?._editable;
	if (!raw) return {};
	const json = raw.replace(/^<!--#storyblok#/, '').replace(/-->$/, '');
	try {
		const options = JSON.parse(json) as { id: string; uid: string };
		return {
			'data-blok-c': JSON.stringify(options),
			'data-blok-uid': `${options.id}-${options.uid}`
		};
	} catch {
		return {};
	}
}
