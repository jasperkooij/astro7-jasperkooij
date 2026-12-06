// Home page seed content, migrated from the Builder.io "Home" entry (Dec 2026), then reworked
// into hero buttons/badges, stats and service cards (design round 1), then a full-width hero.
// `{ html }` values are converted to Storyblok richtext by setup.mjs.

export const homeContent = ({ photo }) => ({
	component: 'page',
	page_type: 'ProfilePage',
	seo_title: 'Jasper Kooij – Web Developer for Travel, Tourism & Hospitality',
	seo_description:
		'Full-stack developer and team lead building fast, findable websites and booking engine integrations (FareHarbor, Ventrata, Rezdy) for travel and hospitality brands.',
	noindex: false,
	body: [
		{
			component: 'hero',
			layout: 'fullbleed',
			greeting: "👋 Hey, I'm",
			name: 'Jasper Kooij',
			tagline: 'Full Stack Developer | Technology Enthusiast',
			intro:
				'I build fast, findable websites and booking experiences for travel, tourism, and hospitality brands, and lead the teams that ship them.',
			photo,
			buttons: [
				{
					component: 'button',
					label: 'Get in touch',
					variant: 'primary',
					link: {
						fieldtype: 'multilink',
						linktype: 'url',
						url: '/#contact',
						cached_url: '/#contact'
					}
				},
				{
					component: 'button',
					label: 'LinkedIn',
					variant: 'outline',
					link: {
						fieldtype: 'multilink',
						linktype: 'url',
						url: 'https://www.linkedin.com/in/jasperkooij/',
						cached_url: 'https://www.linkedin.com/in/jasperkooij/',
						target: '_blank'
					}
				}
			],
			badges: 'Astro, Svelte, React, WordPress, Cloudflare',
			stats: [
				{ component: 'stat', value: '25+', label: 'Years building for the web' },
				{
					component: 'stat',
					value: '6+',
					label: 'Booking engines integrated',
					description: 'Ventrata, FareHarbor, Rezdy and more'
				},
				{
					component: 'stat',
					value: '100',
					label: 'PageSpeed score',
					description: 'This site, mobile and desktop'
				}
			]
		},
		{
			component: 'section',
			anchor_id: 'about',
			body: [
				{
					component: 'rich_text',
					size: 'large',
					text: {
						html: '<p>Hi, I’m Jasper Kooij—a full-stack developer and technical team leader with over 25 years at the forefront of web innovation and digital transformation. I build high-performing websites and lead cross-functional teams for travel, hospitality, and tourism clients.</p>'
					}
				}
			]
		},
		{
			component: 'section',
			anchor_id: 'services',
			body: [
				{
					component: 'card_grid',
					heading: 'What I do',
					items: [
						{
							component: 'card',
							icon: 'code',
							title: 'Web development',
							text: 'High-performing websites, always on the latest technologies: from WordPress with Bricks and Oxygen Builder to Svelte, React, Qwik, Astro and headless CMSs.',
							badges: 'WordPress, Svelte, React, Qwik, Astro, Storyblok, Builder.io, Craft CMS'
						},
						{
							component: 'card',
							icon: 'calendar',
							title: 'Booking engine integration',
							text: 'Seamless reservation experiences for hotels, tours, and attraction operators, backed by robust API and GraphQL solutions.',
							badges: 'Ventrata, Roller, Peek Pro, FareHarbor, Galaxy Connect, Rezdy'
						},
						{
							component: 'card',
							icon: 'gauge',
							title: 'Performance & SEO',
							text: 'Core Web Vitals optimization, advanced SEO, A/B testing, automation, and cloud-based tracking, deployed on platforms built for speed and real-time analytics.',
							badges: 'Core Web Vitals, SEO, A/B testing, Vercel, AWS, Netlify, Cloudflare'
						},
						{
							component: 'card',
							icon: 'users',
							title: 'Technical leadership',
							text: 'Agile project management, system design, and mentorship that align teams and drive successful outcomes.',
							badges: 'Agile, System design, Project management, Mentorship'
						}
					]
				}
			]
		},
		{
			component: 'section',
			body: [
				{
					component: 'rich_text',
					size: 'large',
					text: {
						html: '<p>A lifelong learner, I continue to explore new technologies—including AI solutions—to propel web development and maximize team productivity. My natural curiosity for emerging technologies and trends keeps me inspired and forward-thinking in my approach.</p>'
					}
				},
				{
					component: 'rich_text',
					size: 'large',
					text: {
						html: "<p>Outside of work, I've been coaching as a USSA-certified downhill ski race coach and a certified archery coach, sharing my love for sports. And in my free time, I love hiking or biking in the outdoors.</p>"
					}
				}
			]
		},
		{
			component: 'faq_section',
			heading: 'Frequently Asked Questions',
			items: [
				{
					component: 'faq_item',
					question: 'What technologies does Jasper Kooij specialize in?',
					answer:
						'Jasper specializes in WordPress (Bricks Builder, Oxygen Builder), Svelte, React, Qwik, Builder.io, and Craft CMS. He also has extensive experience with deployment platforms like Vercel, AWS, Netlify, and Cloudflare.'
				},
				{
					component: 'faq_item',
					question: 'What booking engines does Jasper Kooij integrate?',
					answer:
						'Jasper integrates leading booking engines including Ventrata, Roller, Peek Pro, FareHarbor, Galaxy Connect, and Rezdy for hotels, tours, and attraction operators.'
				},
				{
					component: 'faq_item',
					question: 'Where is Jasper Kooij located?',
					answer:
						'Jasper is based in the Madison, Wisconsin area and works with clients across North America, Canada, and Europe.'
				},
				{
					component: 'faq_item',
					question: 'What services does Jasper Kooij offer?',
					answer:
						'Jasper offers full-stack web development, technical team leadership, booking engine integration, performance optimization, Core Web Vitals improvement, SEO, A/B testing, and cloud-based analytics solutions for travel, hospitality, and tourism clients.'
				}
			]
		},
		{ component: 'contact_form', heading: "Let's Talk" }
	]
});
