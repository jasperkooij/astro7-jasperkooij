import { env } from 'cloudflare:workers';
import type { Story, StoryContent } from './types';

// The space lives in Storyblok's US region.
const CDN = 'https://api-us.storyblok.com/v2/cdn';
const KV_TTL = 60 * 60 * 24 * 7; // a week; publishing in Storyblok bumps the cache version
const VERSION_KEY = 'sb:version';

interface Env {
	CONTENT_CACHE?: KVNamespace;
	STORYBLOK_PUBLIC_TOKEN?: string;
	STORYBLOK_PREVIEW_TOKEN?: string;
}

const runtime = env as unknown as Env;

export function previewToken(): string | undefined {
	return runtime.STORYBLOK_PREVIEW_TOKEN;
}

function publicToken(): string {
	const token = runtime.STORYBLOK_PUBLIC_TOKEN;
	if (!token) throw new Error('STORYBLOK_PUBLIC_TOKEN is not configured');
	return token;
}

/** Storyblok full_slug → site path. "home" is the root page, folder start pages drop the slash. */
export function slugToPath(fullSlug: string): string {
	const slug = fullSlug.replace(/\/+$/, '');
	return slug === 'home' || slug === '' ? '/' : `/${slug}`;
}

/** Site path → Storyblok slug to look up. */
export function pathToSlug(pathname: string): string {
	const slug = decodeURIComponent(pathname).replace(/^\/+|\/+$/g, '');
	return slug === '' ? 'home' : slug;
}

async function cacheVersion(kv: KVNamespace): Promise<string> {
	try {
		return (await kv.get(VERSION_KEY)) ?? '0';
	} catch {
		return '0';
	}
}

/** Mark every cached entry stale (called by the publish webhook). */
export async function bumpCacheVersion(): Promise<string | null> {
	const kv = runtime.CONTENT_CACHE;
	if (!kv) return null;
	const next = String(Date.now());
	await kv.put(VERSION_KEY, next);
	return next;
}

async function cached<T>(key: string, load: () => Promise<T | null>): Promise<T | null> {
	const kv = runtime.CONTENT_CACHE;
	if (!kv) return load();

	const fullKey = `sb:v${await cacheVersion(kv)}:${key}`;
	try {
		const hit = await kv.get<T>(fullKey, 'json');
		if (hit) return hit;
	} catch {
		// KV read failed: fall through to a live fetch.
	}

	const value = await load();
	if (value) {
		try {
			await kv.put(fullKey, JSON.stringify(value), { expirationTtl: KV_TTL });
		} catch {
			// KV write failed: serve without caching.
		}
	}
	return value;
}

async function cdn<T>(
	path: string,
	params: Record<string, string>,
	draft = false
): Promise<T | null> {
	const token = draft ? previewToken() : publicToken();
	if (!token) throw new Error('Storyblok preview token is not configured');

	const query = new URLSearchParams({ ...params, token, version: draft ? 'draft' : 'published' });
	// Storyblok redirects to the latest cache version (cv) itself; fetch follows it.
	const res = await fetch(`${CDN}${path}?${query}`, {
		headers: { Accept: 'application/json' }
	});
	if (res.status === 404) return null;
	if (!res.ok) {
		console.error(`Storyblok ${path} → ${res.status}`);
		return null;
	}
	return (await res.json()) as T;
}

async function loadStory(slug: string, draft: boolean): Promise<Story | null> {
	const read = (s: string) =>
		cdn<{ story: Story }>(`/stories/${s}`, {}, draft).then((r) => r?.story ?? null);
	// Folder start pages are addressed as "folder/".
	return (await read(slug)) ?? (slug.includes('.') ? null : await read(`${slug}/`));
}

export async function getStory(slug: string, { draft = false } = {}): Promise<Story | null> {
	if (draft) return loadStory(slug, true);
	return cached(`story:${slug}`, () => loadStory(slug, false));
}

/** All published stories, without large body fields (for sitemap, llms.txt and post lists). */
export async function getAllStories({ withBody = false, draft = false } = {}): Promise<Story[]> {
	const load = async () => {
		const all: Story[] = [];
		for (let page = 1; page < 50; page++) {
			const params: Record<string, string> = {
				per_page: '100',
				page: String(page),
				sort_by: 'first_published_at:desc'
			};
			if (!withBody) params.excluding_fields = 'body';
			const res = await cdn<{ stories: Story[] }>('/stories', params, draft);
			const batch = res?.stories ?? [];
			all.push(...batch);
			if (batch.length < 100) break;
		}
		return all;
	};
	if (draft) return load();
	return (await cached(`stories:${withBody ? 'full' : 'meta'}`, load)) ?? [];
}

export function isIndexable(story: Story<StoryContent>): boolean {
	return !story.content.noindex;
}
