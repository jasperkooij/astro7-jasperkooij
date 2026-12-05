// Site-wide identity used for schema.org, llms.txt and metadata.
// Page content lives in Storyblok; this is who the site is about.

export const SITE_URL = 'https://jasperkooij.com';
export const PROFILE_PHOTO =
	'https://a-us.storyblok.com/f/1003086/1328x1500/fbaa4c3f62/jasper-kooij.jpg';

export const site = {
	name: 'Jasper Kooij',
	defaultTitle: 'Jasper Kooij - Full Stack Developer',
	defaultDescription:
		'Full-stack developer and technical team leader with over 25 years at the forefront of web innovation.',
	summary:
		'Full-stack developer and technical team leader with over 25 years of web development experience, specialising in travel, hospitality, and tourism clients. Based in Madison, Wisconsin. Works with clients across North America, Canada, and Europe.',
	about:
		'Jasper Kooij is Director of Web Development at Blend Marketing. He builds high-performance websites and integrates booking engines for hotels, tour operators, and attraction venues.',
	expertise: [
		'Frontend frameworks: Svelte, React, Qwik, Astro',
		'CMS platforms: Storyblok, Builder.io, WordPress (Bricks Builder, Oxygen Builder), Craft CMS',
		'Booking engine integrations: Ventrata, Roller, Peek Pro, FareHarbor, Galaxy Connect, Rezdy',
		'Deployment: Cloudflare, Vercel, AWS, Netlify',
		'Performance: Core Web Vitals, SEO, A/B testing, cloud-based analytics'
	],
	email: 'jasperkooij@gmail.com',
	twitter: '@jasperkooij',
	sameAs: [
		'https://www.linkedin.com/in/jasperkooij/',
		'https://bsky.app/profile/jasperkooij.com',
		'https://twitter.com/jasperkooij',
		'https://github.com/jasperkooij'
	]
} as const;

export const personId = `${SITE_URL}/#person`;
export const websiteId = `${SITE_URL}/#website`;

export const person = {
	'@type': 'Person',
	'@id': personId,
	name: 'Jasper Kooij',
	description:
		'Full-stack developer and technical team leader with over 25 years of experience, specialising in travel, hospitality, and tourism clients.',
	jobTitle: 'Director of Web Development',
	image: {
		'@type': 'ImageObject',
		url: PROFILE_PHOTO,
		width: 1328,
		height: 1500,
		caption: 'Jasper Kooij'
	},
	email: site.email,
	telephone: '+1.608.469.7003',
	address: {
		'@type': 'PostalAddress',
		addressLocality: 'Madison',
		addressRegion: 'WI',
		addressCountry: 'US'
	},
	worksFor: { '@type': 'Organization', name: 'Blend Marketing', url: 'https://blend.travel' },
	url: `${SITE_URL}/`,
	sameAs: site.sameAs,
	knowsAbout: [
		'Full-Stack Web Development',
		'WordPress',
		'Svelte',
		'React',
		'Astro',
		'Booking Engine Integration',
		'Cloudflare Workers',
		'Performance Optimization',
		'Travel & Hospitality Websites',
		'Headless CMS'
	],
	hasOfferCatalog: {
		'@type': 'OfferCatalog',
		name: 'Services',
		itemListElement: [
			'Full-Stack Web Development',
			'Technical Team Leadership',
			'Booking Engine Integration',
			'Performance & Core Web Vitals Optimization',
			'SEO & A/B Testing',
			'Cloud-Based Analytics Solutions'
		].map((name) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name } }))
	}
};

export const website = {
	'@type': 'WebSite',
	'@id': websiteId,
	url: `${SITE_URL}/`,
	name: site.name,
	description: 'Full-stack developer specialising in travel, hospitality, and tourism clients.',
	inLanguage: 'en-US',
	publisher: { '@id': personId }
};
