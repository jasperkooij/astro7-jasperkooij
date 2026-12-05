/// <reference types="astro/client" />

interface ImportMetaEnv {
	readonly PUBLIC_WEBMCP_ORIGIN_TRIAL_TOKEN?: string;
}

interface ImportMeta {
	readonly env: ImportMetaEnv;
}
