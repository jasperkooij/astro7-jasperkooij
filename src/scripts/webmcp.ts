interface ModelContextTool {
	name: string;
	description: string;
	inputSchema?: Record<string, unknown>;
	execute: (input: Record<string, unknown>) => unknown | Promise<unknown>;
	annotations?: {
		readOnlyHint?: boolean;
		untrustedContentHint?: boolean;
	};
}

interface ModelContext {
	registerTool(tool: ModelContextTool, options?: { signal?: AbortSignal }): Promise<unknown>;
}

declare global {
	interface Document {
		modelContext?: ModelContext;
	}
	interface Navigator {
		modelContext?: ModelContext;
	}
}

const BIO_FALLBACK =
	'Jasper Kooij is a full-stack developer and technical team leader with over 25 years of experience, specialising in travel, hospitality, and tourism clients. He is Director of Web Development at Blend Marketing, based in Madison, Wisconsin.';

const BOOKING_ENGINES = [
	'Ventrata',
	'Roller',
	'Peek Pro',
	'FareHarbor',
	'Galaxy Connect',
	'Rezdy'
] as const;

const SECTIONS = ['about', 'services', 'contact', 'faq'] as const;
type SectionId = (typeof SECTIONS)[number];

let registration: AbortController | null = null;

function getModelContext(): ModelContext | undefined {
	const fromDocument = document.modelContext;
	if (fromDocument && 'registerTool' in fromDocument) return fromDocument;

	const fromNavigator = navigator.modelContext;
	if (fromNavigator && 'registerTool' in fromNavigator) return fromNavigator;

	return undefined;
}

// FAQ content comes from Storyblok and is rendered in the #faq section.
function faqAnswer(questionIncludes: string): string {
	const needle = questionIncludes.toLowerCase();
	for (const item of document.querySelectorAll<HTMLDetailsElement>('#faq details')) {
		const question = item.querySelector('summary')?.textContent ?? '';
		if (question.toLowerCase().includes(needle)) {
			const answer = item.querySelector('.collapse-content')?.textContent?.trim();
			if (answer) return answer;
		}
	}
	return 'That information is not available on this page.';
}

function getBio(): string {
	// The intro text only (not the hero's buttons, badges or stats).
	const fromPage = [...document.querySelectorAll<HTMLElement>('#about .rich-text')]
		.map((el) => el.innerText)
		.join(' ')
		.replace(/\s+/g, ' ')
		.trim();
	if (fromPage && fromPage.length > 40) return fromPage;
	return BIO_FALLBACK;
}

function scrollToSection(section: string): string {
	if (!SECTIONS.includes(section as SectionId)) {
		return `Unknown section "${section}". Use one of: ${SECTIONS.join(', ')}.`;
	}

	const el = document.getElementById(section);
	if (!el) {
		return `The #${section} section is not on this page.`;
	}

	el.scrollIntoView({ behavior: 'smooth', block: 'start' });
	return `Scrolled to the ${section} section.`;
}

// --- Helpers for the data tools. They read what the page (or the home page) shows, so
// the answers follow the Storyblok content without a second copy here.

/** The home page document: this one when we are on it, otherwise fetched and parsed. */
async function homeDocument(): Promise<Document> {
	if (location.pathname === '/') return document;
	const html = await (await fetch('/', { headers: { Accept: 'text/html' } })).text();
	return new DOMParser().parseFromString(html, 'text/html');
}

type JsonLdNode = Record<string, any>;

/** The schema.org Person from the page's JSON-LD graph. */
function personFromJsonLd(doc: Document): JsonLdNode | undefined {
	for (const script of doc.querySelectorAll('script[type="application/ld+json"]')) {
		try {
			const data = JSON.parse(script.textContent ?? '');
			const nodes: JsonLdNode[] = data['@graph'] ?? [data];
			const person = nodes.find((n) => n['@type'] === 'Person');
			if (person) return person;
		} catch {
			// Ignore malformed blocks.
		}
	}
	return undefined;
}

const text = (el: Element | null | undefined) => el?.textContent?.replace(/\s+/g, ' ').trim() ?? '';

async function getPageMarkdown(): Promise<string> {
	const res = await fetch(location.pathname, { headers: { Accept: 'text/markdown' } });
	if (!res.ok)
		return `Could not load the Markdown version of ${location.pathname} (${res.status}).`;
	return res.text();
}

async function getExperience(): Promise<string> {
	const doc = await homeDocument();
	const stats = [...doc.querySelectorAll('.hero-stats dl > div, .stats .stat')].map((el) => ({
		value: text(el.querySelector('dd')),
		label: text(el.querySelector('dt'))
	}));
	const services = [...doc.querySelectorAll('#services article')].map((card) => ({
		title: text(card.querySelector('h3')),
		description: text(card.querySelector('p')),
		tools: [...card.querySelectorAll('li')].map((li) => text(li))
	}));
	const person = personFromJsonLd(doc);
	return JSON.stringify(
		{
			name: person?.name ?? 'Jasper Kooij',
			role: person?.jobTitle,
			employer: person?.worksFor?.name,
			summary: person?.description,
			highlights: stats,
			services,
			bookingEngines: [...BOOKING_ENGINES],
			knowsAbout: person?.knowsAbout ?? []
		},
		null,
		2
	);
}

async function listPosts(): Promise<string> {
	const llms = await (await fetch('/llms.txt')).text();
	const blog = llms.split(/^## /m).find((section) => section.startsWith('Blog'));
	const posts = [...(blog ?? '').matchAll(/^- \[(.+?)\]\((.+?)\)(?::\s*(.*))?$/gm)].map(
		([, title, url, description]) => ({ title, url, description: description ?? '' })
	);
	if (!posts.length) return 'Jasper has not published any blog posts yet.';
	return JSON.stringify(posts, null, 2);
}

function getContactOptions(): string {
	const person = personFromJsonLd(document);
	const address = person?.address;
	return JSON.stringify(
		{
			preferred:
				'Contact form on https://jasperkooij.com/#contact (use the contact-jasper tool to fill it in)',
			email: person?.email,
			phone: person?.telephone,
			location: address
				? [address.addressLocality, address.addressRegion, address.addressCountry]
						.filter(Boolean)
						.join(', ')
				: 'Madison, WI, US',
			timeZone: 'America/Chicago (US Central)',
			profiles: person?.sameAs ?? [],
			worksWith: 'Clients across North America and Europe, mainly travel, tourism, and hospitality.'
		},
		null,
		2
	);
}

async function registerTools() {
	const modelContext = getModelContext();
	if (!modelContext) return;

	registration?.abort();
	registration = new AbortController();
	const { signal } = registration;
	const options = { signal };

	// Start every registration at once instead of awaiting each in turn: agents and scanners
	// that look right after load should see all tools, and one failure must not block the rest.
	const pending: Promise<unknown>[] = [];
	const register = (tool: ModelContextTool, opts: typeof options) => {
		pending.push(
			Promise.resolve()
				.then(() => modelContext.registerTool(tool, opts))
				.catch((error) => console.warn(`[webmcp] Could not register ${tool.name}:`, error))
		);
	};

	const emptyObjectSchema = {
		type: 'object',
		properties: {},
		additionalProperties: false
	} as const;

	register(
		{
			name: 'get-bio',
			description:
				'Return Jasper Kooij’s about/bio text from this page: background, role, and who he works with.',
			inputSchema: emptyObjectSchema,
			execute: () => getBio(),
			annotations: { readOnlyHint: true }
		},
		options
	);

	register(
		{
			name: 'get-services',
			description:
				'List the professional services Jasper Kooij offers (web development, booking engines, performance, SEO).',
			inputSchema: emptyObjectSchema,
			execute: () => faqAnswer('services'),
			annotations: { readOnlyHint: true }
		},
		options
	);

	register(
		{
			name: 'list-technologies',
			description: 'List frontend, CMS, and deployment technologies Jasper Kooij specializes in.',
			inputSchema: emptyObjectSchema,
			execute: () => faqAnswer('technologies'),
			annotations: { readOnlyHint: true }
		},
		options
	);

	register(
		{
			name: 'list-booking-engines',
			description:
				'List booking engines Jasper Kooij integrates for hotels, tours, and attractions (Ventrata, FareHarbor, and others).',
			inputSchema: emptyObjectSchema,
			execute: () =>
				`Jasper integrates: ${BOOKING_ENGINES.join(', ')} for hotels, tours, and attraction operators.`,
			annotations: { readOnlyHint: true }
		},
		options
	);

	register(
		{
			name: 'scroll-to-section',
			description:
				'Scroll this page to a section so the visitor can see it: about, services, contact, or faq.',
			inputSchema: {
				type: 'object',
				properties: {
					section: {
						type: 'string',
						enum: [...SECTIONS],
						description: 'Target section id: about, services, contact, or faq.'
					}
				},
				required: ['section'],
				additionalProperties: false
			},
			execute: ({ section }) => scrollToSection(String(section ?? ''))
		},
		options
	);
	register(
		{
			name: 'get-page-markdown',
			description:
				'Return the current page as clean Markdown (title, description, and all content), the quickest way to read the whole page.',
			inputSchema: emptyObjectSchema,
			execute: () => getPageMarkdown(),
			annotations: { readOnlyHint: true }
		},
		options
	);

	register(
		{
			name: 'get-experience',
			description:
				'Return Jasper Kooij’s experience as structured JSON: role, key figures (years, booking engines), services with the tools used for each, booking engines, and areas of expertise.',
			inputSchema: emptyObjectSchema,
			execute: () => getExperience(),
			annotations: { readOnlyHint: true }
		},
		options
	);

	register(
		{
			name: 'list-posts',
			description:
				'List Jasper Kooij’s blog posts (title, URL, and summary), newest first, as JSON.',
			inputSchema: emptyObjectSchema,
			execute: () => listPosts(),
			annotations: { readOnlyHint: true }
		},
		options
	);

	register(
		{
			name: 'get-contact-options',
			description:
				'Return how to reach Jasper Kooij: the contact form, email, phone, location and time zone, and social profiles, as JSON.',
			inputSchema: emptyObjectSchema,
			execute: () => getContactOptions(),
			annotations: { readOnlyHint: true }
		},
		options
	);

	await Promise.all(pending);
}

void registerTools();

export {};
