import type { Blok, PostContent, Story } from './storyblok/types';
import { getAllStories, isIndexable, slugToPath } from './storyblok/api';
import { hasImage, imageUrl } from './storyblok/image';
import { richTextToMarkdown } from './storyblok/richtext';
import { multilinkHref, splitList } from './storyblok/links';
import { pageMeta, postDate, storyTitle } from './seo';
import { SITE_URL } from './site';

function yamlString(value: string): string {
	return JSON.stringify(value);
}

export async function postsForList(limit?: number) {
	const posts = (await getAllStories())
		.filter((s): s is Story<PostContent> => s.content.component === 'post' && isIndexable(s))
		.sort((a, b) => +new Date(postDate(b)) - +new Date(postDate(a)));
	return limit ? posts.slice(0, limit) : posts;
}

async function blokToMarkdown(blok: Blok): Promise<string> {
	switch (blok.component) {
		case 'section': {
			const parts = await Promise.all((blok.body ?? []).map(blokToMarkdown));
			return parts.filter(Boolean).join('\n\n');
		}
		case 'hero':
			return [
				hasImage(blok.photo)
					? `![${blok.photo.alt ?? blok.name}](${imageUrl(blok.photo.filename, 800)})`
					: '',
				blok.greeting,
				`# ${blok.name}`,
				blok.tagline,
				blok.intro,
				(blok.buttons ?? [])
					.map((b) => {
						const href = multilinkHref(b.link);
						if (!href || !b.label) return '';
						return `[${b.label}](${href.startsWith('/') ? SITE_URL + href : href})`;
					})
					.filter(Boolean)
					.join(' · '),
				splitList(blok.badges).join(', '),
				(blok.stats ?? [])
					.map((i) => `- **${i.value}** ${i.label}${i.description ? ` (${i.description})` : ''}`)
					.join('\n')
			]
				.filter(Boolean)
				.join('\n\n');
		case 'rich_text':
			return richTextToMarkdown(blok.text);
		case 'image':
			return hasImage(blok.image)
				? `![${blok.image.alt ?? ''}](${imageUrl(blok.image.filename, 1200)})`
				: '';
		case 'stats':
			return (blok.items ?? [])
				.map((i) => `- **${i.value}** ${i.label}${i.description ? ` (${i.description})` : ''}`)
				.join('\n');
		case 'card_grid':
			return [
				blok.heading ? `## ${blok.heading}` : '',
				...(blok.items ?? []).map((c) => {
					const badges = splitList(c.badges);
					return [`### ${c.title}`, c.text, badges.length ? badges.join(', ') : '']
						.filter(Boolean)
						.join('\n\n');
				})
			]
				.filter(Boolean)
				.join('\n\n');
		case 'faq_section':
			return [
				`## ${blok.heading || 'Frequently Asked Questions'}`,
				...(blok.items ?? []).map((i) => `### ${i.question}\n\n${i.answer}`)
			].join('\n\n');
		case 'contact_form':
			return `## ${blok.heading || 'Contact'}\n\nUse the contact form at ${SITE_URL}/#contact or email jasperkooij@gmail.com.`;
		case 'post_list': {
			const posts = await postsForList(blok.limit ? Number(blok.limit) : undefined);
			if (!posts.length) return '';
			const list = posts
				.map(
					(p) =>
						`- [${p.content.title}](${SITE_URL}${slugToPath(p.full_slug)})${p.content.excerpt ? `: ${p.content.excerpt}` : ''}`
				)
				.join('\n');
			return blok.heading ? `## ${blok.heading}\n\n${list}` : list;
		}
		default:
			return '';
	}
}

/** Clean, machine-readable Markdown for a story, with YAML front matter. */
export async function storyToMarkdown(story: Story): Promise<string> {
	const meta = pageMeta(story);
	const c = story.content;
	const front = [
		'---',
		`title: ${yamlString(meta.title)}`,
		`description: ${yamlString(meta.description)}`,
		`url: ${meta.canonical}`,
		...(meta.published ? [`published: ${meta.published}`] : []),
		...(meta.modified ? [`updated: ${meta.modified}`] : []),
		'author: Jasper Kooij',
		'---'
	].join('\n');

	let body: string;
	if (c.component === 'post') {
		body = [
			`# ${c.title}`,
			`*Published ${new Date(postDate(story as Story<PostContent>)).toISOString().slice(0, 10)} by Jasper Kooij*`,
			c.excerpt,
			hasImage(c.cover) ? `![${c.cover.alt ?? ''}](${imageUrl(c.cover.filename, 1200)})` : '',
			richTextToMarkdown(c.body)
		]
			.filter(Boolean)
			.join('\n\n');
	} else {
		const parts = await Promise.all((c.body ?? []).map(blokToMarkdown));
		body = parts.filter(Boolean).join('\n\n');
		if (!body.startsWith('# ') && !body.includes('\n# '))
			body = `# ${storyTitle(story)}\n\n${body}`;
	}

	return `${front}\n\n${body.trim()}\n`;
}
