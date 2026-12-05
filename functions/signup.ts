// /signup — home-page "Stay connected" email sign-up (Cloudflare Pages Function).
// Kevin 2026-12-05: "set-up sign-up as tagged group in SMP GHL. All emails would come from SMP."
// Upserts the contact into the SMP main GoHighLevel location by EMAIL ONLY (never phone —
// ghl-access.md: upsert de-dupes on phone and overwrites other contacts), then ADDS the tag
// via the add-tags endpoint (upsert `tags` REPLACES a contact's tag set). Token = CF Pages
// secret GHL_API_TOKEN, never in git.
//
// BUILD-CHECK: searched grep leadconnectorhq|upsert across /srv/sites/*/functions
// NEAREST: /srv/sites/FHB/functions/words-join.ts (same SMP-location upsert + additive tag)
// NOT-REUSED-BECAUSE: Pages Functions are per-project; a function in the FHB project cannot serve this site's domain, so its pattern is copied here.
// APPROVED-BY: Kevin 2026-12-05 19:05Z "set-up sign-up as tagged group in SMP GHL"

interface Env {
	GHL_API_TOKEN: string;
}

const GHL = 'https://services.leadconnectorhq.com';
const LOCATION_ID = 'oPP9m0hKJpU6cFB7yD9w'; // SMP main — all sending runs through SMP
const TAG = 'source:kevinandshelly'; // specs/ghl-tagging.md convention: source:<site>

const json = (data: unknown, status = 200) =>
	new Response(JSON.stringify(data), {
		status,
		headers: { 'content-type': 'application/json' },
	});

const clean = (v: unknown) => (typeof v === 'string' ? v.trim() : '');

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
	let payload: Record<string, unknown>;
	try {
		const type = request.headers.get('content-type') ?? '';
		payload = type.includes('application/json')
			? await request.json()
			: Object.fromEntries((await request.formData()).entries());
	} catch {
		return json({ error: 'invalid request' }, 400);
	}

	// Honeypot filled → reject, no GHL call.
	if (clean(payload.website)) return json({ error: 'rejected' }, 400);

	const email = clean(payload.email).toLowerCase();
	if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
		return json({ error: 'Please enter a valid email address.' }, 400);
	}
	const firstName = clean(payload.firstName).slice(0, 60);

	if (!env.GHL_API_TOKEN) return json({ error: 'signup unavailable' }, 503);
	const headers = {
		Authorization: `Bearer ${env.GHL_API_TOKEN}`,
		Version: '2021-07-28',
		'content-type': 'application/json',
	};

	const upsertRes = await fetch(`${GHL}/contacts/upsert`, {
		method: 'POST',
		headers,
		body: JSON.stringify({
			locationId: LOCATION_ID,
			email,
		}),
	});
	if (!upsertRes.ok) return json({ error: 'signup failed' }, 502);
	const upsert = (await upsertRes.json()) as { new?: boolean; contact?: { id?: string } };
	const contactId = upsert?.contact?.id;
	if (!contactId) return json({ error: 'signup failed' }, 502);

	// Name + source only on a NEW contact — an existing record's name/source are never touched.
	if (upsert.new) {
		await fetch(`${GHL}/contacts/${contactId}`, {
			method: 'PUT',
			headers,
			body: JSON.stringify({ ...(firstName ? { firstName } : {}), source: 'kevinandshelly.com sign-up' }),
		});
	}

	const tagRes = await fetch(`${GHL}/contacts/${contactId}/tags`, {
		method: 'POST',
		headers,
		body: JSON.stringify({ tags: [TAG] }),
	});
	if (!tagRes.ok) return json({ error: 'signup failed' }, 502);

	return json({ ok: true });
};
