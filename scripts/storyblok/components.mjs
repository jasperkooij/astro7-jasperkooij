// Storyblok content model for jasperkooij.com.
// Applied by scripts/storyblok/setup.mjs (idempotent: creates or updates by name).

const seoFields = (startPos) => ({
	'tab-seo': {
		type: 'tab',
		display_name: 'SEO',
		keys: ['seo_title', 'seo_description', 'og_image', 'noindex'],
		pos: startPos
	},
	seo_title: {
		type: 'text',
		display_name: 'SEO title',
		description: 'Shown in search results and browser tabs. Aim for 50–60 characters.',
		max_length: 70,
		pos: startPos + 1
	},
	seo_description: {
		type: 'textarea',
		display_name: 'Meta description',
		description: 'Shown under the title in search results. Aim for 120–160 characters.',
		max_length: 170,
		pos: startPos + 2
	},
	og_image: {
		type: 'asset',
		display_name: 'Social share image',
		description: '1200×630 recommended. Falls back to the site default.',
		filetypes: ['images'],
		pos: startPos + 3
	},
	noindex: {
		type: 'boolean',
		display_name: 'Hide from search engines',
		description: 'Adds noindex and leaves the page out of the sitemap and llms.txt.',
		pos: startPos + 4
	}
});

const pageBlocks = [
	'section',
	'hero',
	'rich_text',
	'image',
	'faq_section',
	'contact_form',
	'post_list'
];

export const components = [
	{
		name: 'page',
		display_name: 'Page',
		is_root: true,
		is_nestable: false,
		preview_field: 'seo_title',
		schema: {
			body: {
				type: 'bloks',
				display_name: 'Content',
				restrict_components: true,
				component_whitelist: pageBlocks,
				pos: 0
			},
			page_type: {
				type: 'option',
				display_name: 'Page type (schema.org)',
				description: 'Helps search engines and AI assistants understand the page.',
				default_value: 'WebPage',
				options: [
					{ name: 'Web page', value: 'WebPage' },
					{ name: 'Profile page (about a person)', value: 'ProfilePage' },
					{ name: 'About page', value: 'AboutPage' },
					{ name: 'Contact page', value: 'ContactPage' },
					{ name: 'Collection page (e.g. blog index)', value: 'CollectionPage' }
				],
				pos: 1
			},
			...seoFields(2)
		}
	},
	{
		name: 'post',
		display_name: 'Blog post',
		is_root: true,
		is_nestable: false,
		preview_field: 'title',
		schema: {
			title: { type: 'text', display_name: 'Title', required: true, pos: 0 },
			excerpt: {
				type: 'textarea',
				display_name: 'Excerpt',
				description:
					'One or two sentences. Used in lists, as the meta description fallback and in llms.txt.',
				pos: 1
			},
			cover: { type: 'asset', display_name: 'Cover image', filetypes: ['images'], pos: 2 },
			published_date: {
				type: 'datetime',
				display_name: 'Published date',
				description: 'Defaults to the first publish date in Storyblok.',
				disable_time: true,
				pos: 3
			},
			body: { type: 'richtext', display_name: 'Body', pos: 4 },
			...seoFields(5)
		}
	},
	{
		name: 'section',
		display_name: 'Section',
		is_root: false,
		is_nestable: true,
		preview_field: 'anchor_id',
		schema: {
			anchor_id: {
				type: 'text',
				display_name: 'Anchor ID',
				description: 'Optional, e.g. "about" makes the section reachable at /#about.',
				regex: '^[a-z0-9-]*$',
				pos: 0
			},
			body: {
				type: 'bloks',
				display_name: 'Content',
				restrict_components: true,
				component_whitelist: pageBlocks.filter((b) => b !== 'section'),
				pos: 1
			}
		}
	},
	{
		name: 'hero',
		display_name: 'Hero',
		is_root: false,
		is_nestable: true,
		preview_field: 'name',
		schema: {
			greeting: { type: 'text', display_name: 'Greeting', pos: 0 },
			name: { type: 'text', display_name: 'Name (page heading)', required: true, pos: 1 },
			tagline: { type: 'text', display_name: 'Tagline', pos: 2 },
			photo: {
				type: 'asset',
				display_name: 'Photo',
				description:
					'Shown as a round portrait above the greeting and loaded first (it is the largest thing on screen). Set a focus point on the asset to control the crop.',
				filetypes: ['images'],
				pos: 3
			}
		}
	},
	{
		name: 'rich_text',
		display_name: 'Rich text',
		is_root: false,
		is_nestable: true,
		schema: {
			text: { type: 'richtext', display_name: 'Text', pos: 0 },
			size: {
				type: 'option',
				display_name: 'Text size',
				default_value: 'large',
				options: [
					{ name: 'Large (intro copy)', value: 'large' },
					{ name: 'Normal', value: 'normal' }
				],
				pos: 1
			}
		}
	},
	{
		name: 'image',
		display_name: 'Image',
		is_root: false,
		is_nestable: true,
		schema: {
			image: {
				type: 'asset',
				display_name: 'Image',
				filetypes: ['images'],
				required: true,
				description: 'Set the alt text on the asset itself.',
				pos: 0
			},
			max_width: {
				type: 'number',
				display_name: 'Max width (px)',
				default_value: '600',
				pos: 1
			},
			priority: {
				type: 'boolean',
				display_name: 'Above the fold',
				description: 'Only for an image visible without scrolling: loads it first (LCP).',
				pos: 2
			}
		}
	},
	{
		name: 'faq_section',
		display_name: 'FAQ',
		is_root: false,
		is_nestable: true,
		preview_field: 'heading',
		schema: {
			heading: {
				type: 'text',
				display_name: 'Heading',
				default_value: 'Frequently Asked Questions',
				pos: 0
			},
			items: {
				type: 'bloks',
				display_name: 'Questions',
				restrict_components: true,
				component_whitelist: ['faq_item'],
				pos: 1
			}
		}
	},
	{
		name: 'faq_item',
		display_name: 'FAQ item',
		is_root: false,
		is_nestable: true,
		preview_field: 'question',
		schema: {
			question: { type: 'text', display_name: 'Question', required: true, pos: 0 },
			answer: {
				type: 'textarea',
				display_name: 'Answer',
				description: 'Plain text. Also published as FAQPage structured data.',
				required: true,
				pos: 1
			}
		}
	},
	{
		name: 'contact_form',
		display_name: 'Contact form',
		is_root: false,
		is_nestable: true,
		preview_field: 'heading',
		schema: {
			heading: { type: 'text', display_name: 'Heading', default_value: "Let's Talk", pos: 0 }
		}
	},
	{
		name: 'post_list',
		display_name: 'Blog post list',
		is_root: false,
		is_nestable: true,
		preview_field: 'heading',
		schema: {
			heading: { type: 'text', display_name: 'Heading', pos: 0 },
			limit: {
				type: 'number',
				display_name: 'Number of posts',
				description: 'Leave empty to show all.',
				pos: 1
			}
		}
	}
];

// Demo blocks from the 2022 starter space, removed by setup.
export const obsoleteComponents = ['feature', 'grid', 'teaser', 'map'];
