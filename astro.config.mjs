// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import cloudflare from '@astrojs/cloudflare';

// https://astro.build/config
export default defineConfig({
	site: 'https://jasperkooij.com',
	trailingSlash: 'ignore',
	session: false,

	vite: {
		plugins: [tailwindcss()],
		ssr: {
			external: ['sharp']
		},
		optimizeDeps: {
			include: ['astro/assets/services/noop']
		}
	},

	adapter: cloudflare({
		imageService: 'passthrough'
	})
});
