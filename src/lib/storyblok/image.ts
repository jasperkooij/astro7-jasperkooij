import type { SbAsset } from './types';

/** Intrinsic size from a Storyblok asset URL (…/f/{space}/{w}x{h}/{hash}/{name}). */
export function assetSize(filename: string): { width: number; height: number } | null {
	const match = filename.match(/\/f\/\d+\/(\d+)x(\d+)\//);
	return match ? { width: Number(match[1]), height: Number(match[2]) } : null;
}

/** Storyblok image service URL, resized to `width` (height kept proportional). */
export function imageUrl(
	filename: string,
	width: number,
	format?: 'avif' | 'webp' | 'jpeg',
	quality = 75
): string {
	const filters = [`quality(${quality})`, format ? `format(${format})` : null]
		.filter(Boolean)
		.join(':');
	return `${filename}/m/${Math.round(width)}x0/filters:${filters}`;
}

export function srcset(
	filename: string,
	widths: number[],
	format?: 'avif' | 'webp' | 'jpeg',
	quality?: number
) {
	return widths.map((w) => `${imageUrl(filename, w, format, quality)} ${w}w`).join(', ');
}

/** Responsive widths up to 2× the displayed max width, never upscaling. */
export function responsiveWidths(maxDisplayWidth: number, intrinsicWidth?: number): number[] {
	const limit = Math.min(maxDisplayWidth * 2, intrinsicWidth ?? Infinity);
	const steps = [320, 480, 640, 800, 960, 1200, 1600, 2000].filter((w) => w < limit);
	return [...steps, Math.round(limit)];
}

export function hasImage(
	asset: SbAsset | undefined | null
): asset is SbAsset & { filename: string } {
	return Boolean(asset?.filename);
}

/**
 * Square crop: centred on the asset's focus point when set in Storyblok,
 * otherwise Storyblok's smart (face-aware) crop.
 */
export function squareUrl(
	asset: SbAsset & { filename: string },
	size: number,
	format: 'avif' | 'webp' | 'jpeg',
	quality = 70
): string {
	const filters = [
		asset.focus ? `focal(${asset.focus})` : null,
		`quality(${quality})`,
		`format(${format})`
	]
		.filter(Boolean)
		.join(':');
	return `${asset.filename}/m/${size}x${size}${asset.focus ? '' : '/smart'}/filters:${filters}`;
}

export function squareSrcset(
	asset: SbAsset & { filename: string },
	sizes: number[],
	format: 'avif' | 'webp' | 'jpeg'
): string {
	return sizes.map((s) => `${squareUrl(asset, s, format)} ${s}w`).join(', ');
}

/** 1200×630 crop for social cards. */
export function ogImageUrl(asset: SbAsset & { filename: string }): string {
	return `${asset.filename}/m/1200x630/smart/filters:quality(80):format(jpeg)`;
}

/**
 * CSS object-position for an asset's focus point ("x1xy1:x2xy2" in pixels), so object-fit:
 * cover crops around it. Falls back to slightly above centre (faces).
 */
export function focusPosition(asset: { filename: string | null; focus?: string | null }): string {
	const size = asset.filename ? assetSize(asset.filename) : null;
	const match = asset.focus?.match(/^(\d+)x(\d+):(\d+)x(\d+)$/);
	if (!size || !match) return '50% 30%';
	const [x1, y1, x2, y2] = match.slice(1).map(Number);
	const x = Math.round(((x1 + x2) / 2 / size.width) * 100);
	const y = Math.round(((y1 + y2) / 2 / size.height) * 100);
	return `${x}% ${y}%`;
}
