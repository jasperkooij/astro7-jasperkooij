// Home page content, migrated 1:1 from the Builder.io "Home" entry (Dec 2026).
// `{ html }` values are converted to Storyblok richtext by setup.mjs.

export const homeContent = ({ photo }) => ({
	component: 'page',
	page_type: 'ProfilePage',
	seo_title: 'Jasper Kooij - Full Stack Developer',
	seo_description:
		'Full-stack developer and technical team leader with over 25 years at the forefront of web innovation.',
	noindex: false,
	body: [
		{
			component: 'section',
			anchor_id: 'about',
			body: [
				{
					component: 'hero',
					greeting: "👋 Hey, I'm",
					name: 'Jasper Kooij',
					tagline: 'Full Stack Developer | Technology Enthusiast'
				},
				{
					component: 'rich_text',
					size: 'large',
					text: {
						html: [
							'<p>Hi, I’m Jasper Kooij—a full-stack developer and technical team leader with over 25 years at the forefront of web innovation and digital transformation. I specialize in building high-performing websites and orchestrating cross-functional teams, always adopting the latest technologies such as WordPress (Bricks Builder, Oxygen Builder), Svelte, React, Qwik, Builder.io and Craft CMS.</p>',
							'<p>My track record includes integrating leading booking engines—Ventrata, Roller, Peek Pro, FareHarbor, Galaxy Connect, Rezdy, and more—for hotels, tours, and attraction operators, delivering seamless reservation experiences backed by robust API and GraphQL solutions. I leverage deployment platforms like Vercel, AWS, Netlify, and Cloudflare for both performance and real-time analytics, ensuring reliability and actionable insights.</p>',
							'<p>With hands-on proficiency in website performance, Core Web Vitals optimization, and conversion-oriented analytics, I blend agile project management, mentorship, and technical leadership to align teams and drive successful outcomes. My toolbox spans advanced SEO, A/B testing, automation, and cloud-based tracking solutions.</p>',
							'<p>A lifelong learner, I continue to explore new technologies—including AI solutions—to propel web development and maximize team productivity for travel, hospitality, and tourism clients.</p>',
							'<p>With a background in <strong>system design</strong> and <strong>project management</strong>, I’ve had the privilege of leading talented teams to develop impactful digital solutions. My natural curiosity for emerging technologies and trends keeps me inspired and forward-thinking in my approach.</p>'
						].join('')
					}
				},
				{ component: 'image', image: photo, max_width: '600', priority: false },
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
