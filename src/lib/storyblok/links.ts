import type { SbLink } from './types';
import { slugToPath } from './api';
import { SITE_URL } from '../site';

/** Resolve a Storyblok multilink field to an href (story links become site paths). */
export function multilinkHref(link?: SbLink): string {
	if (!link) return '';
	const anchor = link.anchor ? `#${link.anchor}` : '';
	switch (link.linktype) {
		case 'story': {
			const slug = link.story?.full_slug ?? link.cached_url ?? '';
			return slug || anchor ? `${slugToPath(slug.replace(/^\//, ''))}${anchor}` : '';
		}
		case 'email': {
			const email = link.email || link.url || '';
			return email ? `mailto:${email.replace(/^mailto:/, '')}` : '';
		}
		default:
			return `${link.url || link.cached_url || ''}${anchor}`;
	}
}

export function isExternalHref(href: string): boolean {
	return /^https?:\/\//.test(href) && !href.startsWith(SITE_URL);
}

/** Split a comma- or newline-separated text field into trimmed items. */
export function splitList(text?: string): string[] {
	return (text ?? '')
		.split(/[\n,]/)
		.map((item) => item.trim())
		.filter(Boolean);
}
