// One-off / re-runnable setup of the Storyblok space:
//   node --env-file=.env scripts/storyblok/setup.mjs [--content [--draft]]
//
// Always: creates/updates the blocks in components.mjs and deletes the 2022 demo blocks.
// --content: also uploads the profile photo (once) and overwrites + publishes the Home story
//            with the seed content in home-content.mjs.
// --draft:   with --content, save the Home story as a draft instead of publishing it
//            (review it in the Visual Editor, publish from Storyblok).
//
// Needs STORYBLOK_MANAGEMENT_TOKEN (personal access token) in .env.

import { randomUUID } from 'node:crypto';
import { htmlToStoryblokRichtext } from '@storyblok/richtext/html-parser';
import { components, obsoleteComponents } from './components.mjs';
import { homeContent } from './home-content.mjs';

const SPACE_ID = 1003086;
const API = `https://api-us.storyblok.com/v1/spaces/${SPACE_ID}`;
const TOKEN = process.env.STORYBLOK_MANAGEMENT_TOKEN;
const PHOTO_FILENAME = 'jasper-kooij.jpg';
const PHOTO_SOURCE =
	'https://cdn.builder.io/api/v1/image/assets%2F06e23a278b8341c7a916ce880385fb89%2F7edac098d9ab4d7a916c474e8908cb21';

if (!TOKEN) {
	console.error('STORYBLOK_MANAGEMENT_TOKEN is missing (run with node --env-file=.env).');
	process.exit(1);
}

async function api(path, { method = 'GET', body } = {}) {
	for (let attempt = 0; attempt < 5; attempt++) {
		const res = await fetch(`${API}${path}`, {
			method,
			headers: { Authorization: TOKEN, 'Content-Type': 'application/json' },
			body: body ? JSON.stringify(body) : undefined
		});
		if (res.status === 429) {
			await new Promise((r) => setTimeout(r, 1000 * (attempt + 1)));
			continue;
		}
		const text = await res.text();
		if (!res.ok) throw new Error(`${method} ${path} → ${res.status}: ${text.slice(0, 500)}`);
		return text ? JSON.parse(text) : {};
	}
	throw new Error(`${method} ${path} → rate limited`);
}

async function syncComponents() {
	const { components: existing } = await api('/components');
	const byName = new Map(existing.map((c) => [c.name, c]));

	for (const component of components) {
		const current = byName.get(component.name);
		if (current) {
			await api(`/components/${current.id}`, { method: 'PUT', body: { component } });
			console.log(`updated block  ${component.name}`);
		} else {
			await api('/components', { method: 'POST', body: { component } });
			console.log(`created block  ${component.name}`);
		}
	}

	for (const name of obsoleteComponents) {
		const current = byName.get(name);
		if (!current) continue;
		await api(`/components/${current.id}`, { method: 'DELETE' });
		console.log(`deleted block  ${name}`);
	}
}

async function ensurePhoto() {
	const { assets } = await api(`/assets?search=${encodeURIComponent(PHOTO_FILENAME)}`);
	const found = assets.find((a) => a.filename.endsWith(`/${PHOTO_FILENAME}`) && !a.deleted_at);
	if (found) {
		console.log(`photo exists   ${found.filename}`);
		return found;
	}

	const res = await fetch(PHOTO_SOURCE);
	if (!res.ok) throw new Error(`Could not download photo from Builder.io: ${res.status}`);
	const bytes = new Uint8Array(await res.arrayBuffer());

	const signed = await api('/assets', {
		method: 'POST',
		body: { filename: PHOTO_FILENAME, size: '1328x1500', validate_upload: 1 }
	});

	const form = new FormData();
	for (const [key, value] of Object.entries(signed.fields)) form.append(key, value);
	form.append('file', new Blob([bytes], { type: 'image/jpeg' }), PHOTO_FILENAME);
	const upload = await fetch(signed.post_url, { method: 'POST', body: form });
	if (!upload.ok) throw new Error(`Photo upload failed: ${upload.status} ${await upload.text()}`);

	await api(`/assets/${signed.id}/finish_upload`);
	const asset = await api(`/assets/${signed.id}`, {
		method: 'PUT',
		body: { asset: { alt: 'Jasper Kooij profile photo', title: 'Jasper Kooij' } }
	}).then(() => api(`/assets/${signed.id}`));
	console.log(`photo uploaded ${asset.filename}`);
	return asset;
}

function assetField(asset) {
	return {
		id: asset.id,
		alt: asset.alt ?? 'Jasper Kooij profile photo',
		name: '',
		focus: '',
		title: asset.title ?? '',
		filename: asset.filename,
		copyright: '',
		fieldtype: 'asset',
		is_external_url: false
	};
}

// Give every blok a _uid, and convert `html` shorthands into Storyblok richtext.
function hydrate(node) {
	if (Array.isArray(node)) return node.map(hydrate);
	if (!node || typeof node !== 'object') return node;
	const out = {};
	for (const [key, value] of Object.entries(node)) {
		if (value && typeof value === 'object' && 'html' in value && Object.keys(value).length === 1) {
			out[key] = htmlToStoryblokRichtext(value.html);
		} else {
			out[key] = hydrate(value);
		}
	}
	if (out.component && !out._uid) out._uid = randomUUID();
	return out;
}

async function syncHome(photo) {
	const { stories } = await api('/stories?with_slug=home');
	const home = stories[0];
	const content = hydrate(homeContent({ photo: assetField(photo) }));

	const story = { name: 'Home', slug: 'home', path: '/', content };
	const draft = process.argv.includes('--draft');
	const body = draft ? { story } : { story, publish: 1 };
	const state = draft ? 'draft' : 'published';
	if (home) {
		await api(`/stories/${home.id}`, { method: 'PUT', body });
		console.log(`updated story  home (${state})`);
	} else {
		await api('/stories', { method: 'POST', body });
		console.log(`created story  home (${state})`);
	}
}

await syncComponents();
if (process.argv.includes('--content')) {
	const photo = await ensurePhoto();
	await syncHome(photo);
}
console.log('done');
