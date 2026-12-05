import type { StoryblokRichTextNode } from '@storyblok/richtext';

export type RichText = StoryblokRichTextNode;

export interface SbAsset {
	id: number | null;
	filename: string | null;
	alt?: string | null;
	title?: string | null;
	focus?: string | null;
}

/** Storyblok multilink field. */
export interface SbLink {
	linktype?: 'url' | 'story' | 'email' | 'asset';
	url?: string;
	cached_url?: string;
	anchor?: string;
	email?: string;
	target?: '_blank' | '_self';
	story?: { full_slug?: string };
}

interface BlokBase {
	_uid: string;
	_editable?: string;
}

interface SeoFields {
	seo_title?: string;
	seo_description?: string;
	og_image?: SbAsset;
	noindex?: boolean;
}

export interface PageContent extends BlokBase, SeoFields {
	component: 'page';
	body?: Blok[];
	page_type?: 'WebPage' | 'ProfilePage' | 'AboutPage' | 'ContactPage' | 'CollectionPage';
}

export interface PostContent extends BlokBase, SeoFields {
	component: 'post';
	title: string;
	excerpt?: string;
	cover?: SbAsset;
	published_date?: string;
	body?: RichText;
}

export interface SectionBlok extends BlokBase {
	component: 'section';
	anchor_id?: string;
	body?: Blok[];
}

export interface HeroBlok extends BlokBase {
	component: 'hero';
	greeting?: string;
	name: string;
	tagline?: string;
	photo?: SbAsset;
	buttons?: ButtonBlok[];
	/** Comma- or newline-separated list, shown as badges. */
	badges?: string;
	layout?: 'centered' | 'fullbleed' | '';
	intro?: string;
	stats?: StatBlok[];
}

export interface ButtonBlok extends BlokBase {
	component: 'button';
	label: string;
	link?: SbLink;
	variant?: 'primary' | 'outline' | 'ghost';
}

export interface StatBlok extends BlokBase {
	component: 'stat';
	value: string;
	label: string;
	description?: string;
}

export interface StatsBlok extends BlokBase {
	component: 'stats';
	items?: StatBlok[];
}

export type IconName =
	'code' | 'calendar' | 'gauge' | 'users' | 'sparkles' | 'globe' | 'rocket' | 'mountain';

export interface CardBlok extends BlokBase {
	component: 'card';
	icon?: IconName | '';
	title: string;
	text?: string;
	/** Comma- or newline-separated list, shown as badges. */
	badges?: string;
}

export interface CardGridBlok extends BlokBase {
	component: 'card_grid';
	heading?: string;
	items?: CardBlok[];
}

export interface RichTextBlok extends BlokBase {
	component: 'rich_text';
	text?: RichText;
	size?: 'large' | 'normal';
}

export interface ImageBlok extends BlokBase {
	component: 'image';
	image?: SbAsset;
	max_width?: string;
	priority?: boolean;
}

export interface FaqItemBlok extends BlokBase {
	component: 'faq_item';
	question: string;
	answer: string;
}

export interface FaqSectionBlok extends BlokBase {
	component: 'faq_section';
	heading?: string;
	items?: FaqItemBlok[];
}

export interface ContactFormBlok extends BlokBase {
	component: 'contact_form';
	heading?: string;
}

export interface PostListBlok extends BlokBase {
	component: 'post_list';
	heading?: string;
	limit?: string;
}

export type Blok =
	| SectionBlok
	| HeroBlok
	| RichTextBlok
	| ImageBlok
	| FaqSectionBlok
	| ContactFormBlok
	| PostListBlok
	| StatsBlok
	| CardGridBlok;

export type StoryContent = PageContent | PostContent;

export interface Story<C extends StoryContent = StoryContent> {
	id: number;
	uuid: string;
	name: string;
	slug: string;
	full_slug: string;
	is_startpage: boolean;
	created_at: string;
	published_at: string | null;
	first_published_at: string | null;
	updated_at?: string;
	content: C;
}
