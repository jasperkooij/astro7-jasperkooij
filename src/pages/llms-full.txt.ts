import type { APIRoute } from 'astro';
import { getAllStories, isIndexable } from '../lib/storyblok/api';
import { storyToMarkdown } from '../lib/markdown';
import { site } from '../lib/site';

export const prerender = false;

/** Every published page and post as Markdown in one file (llms-full.txt convention). */
export const GET: APIRoute = async () => {
	const stories = (await getAllStories({ withBody: true })).filter(isIndexable);
	stories.sort((a, b) => (a.full_slug === 'home' ? -1 : b.full_slug === 'home' ? 1 : 0));
	const docs = await Promise.all(stories.map(storyToMarkdown));
	const text = [`# ${site.name}: full site content`, `> ${site.summary}`, ...docs].join('\n\n');
	return new Response(text, {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
			'Cache-Control': 'public, max-age=3600'
		}
	});
};
