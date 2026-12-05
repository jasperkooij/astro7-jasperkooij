import { renderRichText } from '@storyblok/richtext';
import type { RichText } from './types';
import { slugToPath } from './api';
import { imageUrl } from './image';

type Node = {
	type: string;
	text?: string;
	attrs?: Record<string, any>;
	marks?: { type: string; attrs?: Record<string, any> }[];
	content?: Node[];
};

export function linkHref(attrs: Record<string, any> = {}): string {
	const { href = '', linktype, anchor } = attrs;
	let url = href as string;
	if (linktype === 'story') url = slugToPath(url.replace(/^\//, ''));
	if (linktype === 'email' && !url.startsWith('mailto:')) url = `mailto:${url}`;
	return anchor ? `${url}#${anchor}` : url;
}

/** Make story links site-relative and external links safe; leave everything else alone. */
function normalize(node: Node): Node {
	const marks = node.marks?.map((mark) => {
		if (mark.type !== 'link') return mark;
		const href = linkHref(mark.attrs);
		const external = /^https?:\/\//.test(href) && !href.startsWith('https://jasperkooij.com');
		return {
			...mark,
			attrs: {
				...mark.attrs,
				href,
				linktype: 'url',
				anchor: null,
				...(external ? { target: '_blank', rel: 'noopener' } : {})
			}
		};
	});
	return {
		...node,
		...(marks ? { marks } : {}),
		...(node.content ? { content: node.content.map(normalize) } : {})
	};
}

export function richTextToHtml(doc: RichText | undefined): string {
	if (!doc || !(doc as Node).content?.length) return '';
	return renderRichText(
		normalize(doc as Node) as RichText,
		{
			optimizeImages: { width: 1200, filters: { format: 'webp', quality: 75 } }
		} as any
	);
}

function inline(nodes: Node[] = []): string {
	return nodes
		.map((node) => {
			if (node.type === 'hard_break') return '  \n';
			if (node.type === 'image') return `![${node.attrs?.alt ?? ''}](${node.attrs?.src ?? ''})`;
			if (node.type === 'emoji') return node.attrs?.emoji ?? '';
			let text = node.text ?? '';
			if (!text.trim()) return text;
			for (const mark of node.marks ?? []) {
				if (mark.type === 'bold') text = `**${text}**`;
				else if (mark.type === 'italic') text = `*${text}*`;
				else if (mark.type === 'strike') text = `~~${text}~~`;
				else if (mark.type === 'code') text = `\`${text}\``;
				else if (mark.type === 'link') text = `[${text}](${absolute(linkHref(mark.attrs))})`;
			}
			return text;
		})
		.join('');
}

function absolute(href: string): string {
	return href.startsWith('/') ? `https://jasperkooij.com${href}` : href;
}

function block(node: Node, indent = ''): string {
	switch (node.type) {
		case 'paragraph':
			return indent + inline(node.content);
		case 'heading':
			return `${'#'.repeat(node.attrs?.level ?? 2)} ${inline(node.content)}`;
		case 'blockquote':
			return (node.content ?? []).map((n) => `> ${block(n)}`).join('\n>\n');
		case 'code_block':
			return `\`\`\`${node.attrs?.class?.replace('language-', '') ?? ''}\n${inline(node.content)}\n\`\`\``;
		case 'horizontal_rule':
			return '---';
		case 'image':
			return `![${node.attrs?.alt ?? ''}](${imageUrl(node.attrs?.src ?? '', 1200)})`;
		case 'bullet_list':
		case 'ordered_list':
			return (node.content ?? [])
				.map((item, i) => {
					const bullet = node.type === 'ordered_list' ? `${i + 1}.` : '-';
					const [first, ...rest] = (item.content ?? []).map((n) => block(n, `${indent}   `).trim());
					return [`${indent}${bullet} ${first ?? ''}`, ...rest.map((r) => `${indent}   ${r}`)].join(
						'\n'
					);
				})
				.join('\n');
		case 'table':
			return (node.content ?? [])
				.map((row, i) => {
					const cells = (row.content ?? []).map((cell) =>
						(cell.content ?? []).map((n) => inline(n.content)).join(' ')
					);
					const line = `| ${cells.join(' | ')} |`;
					return i === 0 ? `${line}\n|${cells.map(() => ' --- |').join('')}` : line;
				})
				.join('\n');
		default:
			return node.content ? node.content.map((n) => block(n, indent)).join('\n\n') : '';
	}
}

export function richTextToMarkdown(doc: RichText | undefined): string {
	const content = (doc as Node | undefined)?.content ?? [];
	return content
		.map((n) => block(n))
		.filter((s) => s.trim())
		.join('\n\n');
}

export function richTextToPlain(doc: RichText | undefined): string {
	const walk = (n: Node): string => (n.text ?? '') + (n.content ?? []).map(walk).join(' ');
	return doc
		? walk(doc as Node)
				.replace(/\s+/g, ' ')
				.trim()
		: '';
}
