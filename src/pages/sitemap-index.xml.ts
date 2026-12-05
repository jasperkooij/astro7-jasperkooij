import type { APIRoute } from 'astro';
import { getAllStories, isIndexable, slugToPath } from '../lib/storyblok/api';
import { hasImage, imageUrl } from '../lib/storyblok/image';
import { SITE_URL } from '../lib/site';

export const prerender = false;

const escape = (s: string) =>
	s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Every published, indexable Storyblok story (the name is kept for existing Search Console entries). */
export const GET: APIRoute = async () => {
	const stories = (await getAllStories()).filter(isIndexable);
	const urls = stories
		.map((story) => {
			const loc = `${SITE_URL}${slugToPath(story.full_slug)}`;
			const lastmod = story.published_at ?? story.updated_at ?? story.created_at;
			const c = story.content;
			const image =
				c.component === 'post' && hasImage(c.cover)
					? c.cover
					: hasImage(c.og_image)
						? c.og_image
						: null;
			return [
				'<url>',
				`<loc>${escape(loc)}</loc>`,
				`<lastmod>${new Date(lastmod).toISOString()}</lastmod>`,
				image
					? `<image:image><image:loc>${escape(imageUrl(image.filename, 1200))}</image:loc></image:image>`
					: '',
				'</url>'
			].join('');
		})
		.join('');

	return new Response(
		`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">${urls}</urlset>`,
		{
			headers: {
				'Content-Type': 'application/xml; charset=utf-8',
				'Cache-Control': 'public, max-age=3600'
			}
		}
	);
};
