// Creates or updates the Storyblok webhook that clears the site's content cache on publish:
//   node --env-file=.env scripts/storyblok/webhook.mjs
// Needs STORYBLOK_MANAGEMENT_TOKEN and STORYBLOK_WEBHOOK_SECRET (same value as the Worker secret).

const SPACE_ID = 1003086;
const API = `https://api-us.storyblok.com/v1/spaces/${SPACE_ID}`;
const NAME = 'Revalidate jasperkooij.com';
const ENDPOINT = 'https://jasperkooij.com/api/revalidate';
const ACTIONS = ['story.published', 'story.unpublished', 'story.deleted', 'story.moved'];

const { STORYBLOK_MANAGEMENT_TOKEN: token, STORYBLOK_WEBHOOK_SECRET: secret } = process.env;
if (!token || !secret) {
	console.error('STORYBLOK_MANAGEMENT_TOKEN and STORYBLOK_WEBHOOK_SECRET are required.');
	process.exit(1);
}

async function api(path, { method = 'GET', body } = {}) {
	const res = await fetch(`${API}${path}`, {
		method,
		headers: { Authorization: token, 'Content-Type': 'application/json' },
		body: body ? JSON.stringify(body) : undefined
	});
	const text = await res.text();
	if (!res.ok) throw new Error(`${method} ${path} → ${res.status}: ${text.slice(0, 300)}`);
	return text ? JSON.parse(text) : {};
}

// Storyblok's free plan rejects webhook secrets, so the secret travels as ?key= instead
// (the endpoint accepts either). The URL is only visible in this space's webhook settings.
const webhook_endpoint = {
	name: NAME,
	endpoint: `${ENDPOINT}?key=${encodeURIComponent(secret)}`,
	actions: ACTIONS,
	activated: true
};
const { webhook_endpoints: existing = [] } = await api('/webhook_endpoints');
const current = existing.find((w) => w.name === NAME || w.endpoint?.startsWith(ENDPOINT));

if (current) {
	await api(`/webhook_endpoints/${current.id}`, { method: 'PUT', body: { webhook_endpoint } });
	console.log(`updated webhook → ${ENDPOINT} (${ACTIONS.join(', ')})`);
} else {
	await api('/webhook_endpoints', { method: 'POST', body: { webhook_endpoint } });
	console.log(`created webhook → ${ENDPOINT} (${ACTIONS.join(', ')})`);
}
