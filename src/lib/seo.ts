import type { Blok, FaqItemBlok, PostContent, Story, StoryContent } from './storyblok/types';
import { slugToPath } from './storyblok/api';
import { hasImage, ogImageUrl } from './storyblok/image';
import { SITE_URL, person, personId, site, website, websiteId } from './site';

export interface PageMeta {
	title: string;
	description: string;
	canonical: string;
	image: string;
	imageAlt: string;
	noindex: boolean;
	type: 'website' | 'article';
	published?: string;
	modified?: string;
}

const DEFAULT_OG = `${SITE_URL}/og-image.png`;

/** Depth-first list of every blok in a page body. */
export function allBloks(bloks: Blok[] = []): Blok[] {
	return bloks.flatMap((b) => [b, ...(b.component === 'section' ? allBloks(b.body) : [])]);
}

export function faqItems(content: StoryContent): FaqItemBlok[] {
	if (content.component !== 'page') return [];
	return allBloks(content.body).flatMap((b) =>
		b.component === 'faq_section' ? (b.items ?? []) : []
	);
}

export function storyTitle(story: Story): string {
	const c = story.content;
	return c.seo_title || (c.component === 'post' ? c.title : '') || story.name || site.defaultTitle;
}

export function storyDescription(story: Story): string {
	const c = story.content;
	return c.seo_description || (c.component === 'post' ? c.excerpt : '') || site.defaultDescription;
}

export function postDate(story: Story<PostContent>): string {
	return story.content.published_date || story.first_published_at || story.created_at;
}

export function pageMeta(story: Story): PageMeta {
	const c = story.content;
	const path = slugToPath(story.full_slug);
	const image = hasImage(c.og_image)
		? ogImageUrl(c.og_image)
		: c.component === 'post' && hasImage(c.cover)
			? ogImageUrl(c.cover)
			: DEFAULT_OG;
	const isPost = c.component === 'post';
	return {
		title: storyTitle(story),
		description: storyDescription(story),
		canonical: `${SITE_URL}${path === '/' ? '/' : path}`,
		image,
		imageAlt: (hasImage(c.og_image) && c.og_image.alt) || `${storyTitle(story)} - ${site.name}`,
		noindex: Boolean(c.noindex),
		type: isPost ? 'article' : 'website',
		published: isPost ? new Date(postDate(story as Story<PostContent>)).toISOString() : undefined,
		modified: story.published_at ? new Date(story.published_at).toISOString() : undefined
	};
}

function breadcrumbs(story: Story, meta: PageMeta) {
	const parts = story.full_slug
		.replace(/\/+$/, '')
		.split('/')
		.filter((p) => p !== 'home');
	if (parts.length === 0) return null;
	const items = [{ name: 'Home', item: `${SITE_URL}/` }];
	parts.forEach((part, i) => {
		const last = i === parts.length - 1;
		items.push({
			name: last ? meta.title : part.replace(/-/g, ' ').replace(/^\w/, (c) => c.toUpperCase()),
			item: `${SITE_URL}/${parts.slice(0, i + 1).join('/')}`
		});
	});
	return {
		'@type': 'BreadcrumbList',
		'@id': `${meta.canonical}#breadcrumb`,
		itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, ...it }))
	};
}

/** One JSON-LD @graph per page: WebSite, Person, the page itself, and FAQ / article / breadcrumbs. */
export function schemaGraph(story: Story, meta: PageMeta) {
	const c = story.content;
	const pageId = `${meta.canonical}#webpage`;
	const crumbs = breadcrumbs(story, meta);
	const pageType = c.component === 'page' ? (c.page_type ?? 'WebPage') : 'WebPage';
	const isProfile = pageType === 'ProfilePage';

	const graph: Record<string, unknown>[] = [
		website,
		person,
		{
			'@type': pageType,
			'@id': pageId,
			url: meta.canonical,
			name: meta.title,
			description: meta.description,
			inLanguage: 'en-US',
			isPartOf: { '@id': websiteId },
			primaryImageOfPage: { '@type': 'ImageObject', url: meta.image },
			...(isProfile ? { about: { '@id': personId }, mainEntity: { '@id': personId } } : {}),
			...(meta.published ? { datePublished: meta.published } : {}),
			...(meta.modified ? { dateModified: meta.modified } : {}),
			...(crumbs ? { breadcrumb: { '@id': crumbs['@id'] } } : {}),
			copyrightHolder: { '@id': personId }
		}
	];

	if (crumbs) graph.push(crumbs);

	if (c.component === 'post') {
		graph.push({
			'@type': 'BlogPosting',
			'@id': `${meta.canonical}#article`,
			headline: c.title,
			description: meta.description,
			image: meta.image,
			datePublished: meta.published,
			dateModified: meta.modified ?? meta.published,
			author: { '@id': personId },
			publisher: { '@id': personId },
			mainEntityOfPage: { '@id': pageId },
			isPartOf: { '@id': websiteId },
			inLanguage: 'en-US'
		});
	}

	const faqs = faqItems(c);
	if (faqs.length) {
		graph.push({
			'@type': 'FAQPage',
			'@id': `${meta.canonical}#faq`,
			isPartOf: { '@id': pageId },
			mainEntity: faqs.map((f) => ({
				'@type': 'Question',
				name: f.question,
				acceptedAnswer: { '@type': 'Answer', text: f.answer }
			}))
		});
	}

	return { '@context': 'https://schema.org', '@graph': graph };
}
