#!/usr/bin/env node
/**
 * Post-build image guard (Kevin 2026-12-05: "Make sure ALL photos, bookcovers, etc load from Sanity and no
 * images can be broken"). Runs after `astro build` in the build script; exit 1 FAILS the build.
 *
 * BUILD-CHECK: searched image broken verify srcset (tool-inventory.py) + grep of bin/ and /srv/sites/*\/scripts
 * NEAREST: bin/fhb-site-audit.py (weekly LIVE crawl of fathersheartbible.com; images = alt/oversized/broken)
 * NOT-REUSED-BECAUSE: it crawls a deployed FHB site sequentially on a weekly schedule and reports to the PM; it
 *   cannot read a local dist/ before deploy, has no srcset/preload/og:image extraction or host allowlist, and is
 *   not a build gate. 100club-verify.mjs (this repo) checks layout/console, never image URLs.
 * APPROVED-BY: deploy PM brief 2026-12-05 (K&S pass 9) specifying this script, for Kevin's instruction above.
 *
 * Reads every dist/**\/*.html (except /studio and /static, the embedded Sanity Studio) and collects:
 *   <img src>, <img srcset>, <source srcset>, <meta property="og:image">, <link rel="preload" as="image" href/imagesrcset>
 * Then requests each unique URL (HEAD, GET fallback when HEAD is refused), concurrency 8, 1 retry, and fails on:
 *   - any status other than 200
 *   - a content-type that is not image/*
 *   - a host other than cdn.sanity.io (this project), or the explicit allowlist below
 *   - a relative / local / data: image (nothing on this site is served from the repo)
 * Usage: node scripts/verify-images.mjs [distDir]
 */
import fs from 'node:fs';
import path from 'node:path';

const DIST = path.resolve(process.argv[2] || 'dist');
const CONCURRENCY = 8;
// cdn.sanity.io + explicit allowlist: host + path prefix, each with the reason it is allowed.
const ALLOW = [
	{ host: 'cdn.sanity.io', prefix: '/images/a53g9qeq/production/', why: 'Sanity (this project)' },
	{ host: 'assets.spiritmediapublishing.com', prefix: '/FHB/print/', why: 'FHB marquee cards (same R2 keys as fathersheartbible.com/print)' },
];

const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
	const p = path.join(dir, e.name);
	if (e.isDirectory()) return dir === DIST && (e.name === 'studio' || e.name === 'static') ? [] : walk(p);
	return e.name.endsWith('.html') ? [p] : [];
});

const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const attr = (tag, name) => {
	const m = new RegExp(`\\s${name}\\s*=\\s*("([^"]*)"|'([^']*)')`, 'i').exec(tag);
	return m ? decode(m[2] ?? m[3] ?? '') : null;
};
const fromSrcset = (v) => (v ? v.split(/,\s+(?=\S)/).map((c) => c.trim().split(/\s+/)[0]).filter(Boolean) : []);

const urls = new Map(); // url -> Set(pages)
const add = (u, page) => { if (!u) return; (urls.get(u) ?? urls.set(u, new Set()).get(u)).add(page); };

if (!fs.existsSync(DIST)) { console.error(`verify-images: ${DIST} not found — run astro build first`); process.exit(1); }
const pages = walk(DIST);
for (const file of pages) {
	const page = '/' + path.relative(DIST, file).replace(/index\.html$/, '');
	const html = fs.readFileSync(file, 'utf8').replace(/<!--[\s\S]*?-->/g, '');
	for (const [tag] of html.matchAll(/<img\b[^>]*>/gi)) { add(attr(tag, 'src'), page); fromSrcset(attr(tag, 'srcset')).forEach((u) => add(u, page)); }
	for (const [tag] of html.matchAll(/<source\b[^>]*>/gi)) fromSrcset(attr(tag, 'srcset')).forEach((u) => add(u, page));
	for (const [tag] of html.matchAll(/<meta\b[^>]*>/gi)) if (/^og:image(:url|:secure_url)?$/i.test(attr(tag, 'property') ?? '')) add(attr(tag, 'content'), page);
	for (const [tag] of html.matchAll(/<link\b[^>]*>/gi)) {
		if ((attr(tag, 'rel') ?? '').toLowerCase() !== 'preload' || (attr(tag, 'as') ?? '').toLowerCase() !== 'image') continue;
		add(attr(tag, 'href'), page); fromSrcset(attr(tag, 'imagesrcset')).forEach((u) => add(u, page));
	}
}

const failures = [];
const byHost = {};
const fail = (u, why) => failures.push({ u, why, pages: [...(urls.get(u) ?? [])].slice(0, 3) });

async function probe(u) {
	let last;
	for (let attempt = 0; attempt < 2; attempt++) {
		try {
			let res = await fetch(u, { method: 'HEAD', redirect: 'follow', signal: AbortSignal.timeout(20000) });
			if (res.status === 405 || res.status === 403 || res.status === 501) {
				res = await fetch(u, { method: 'GET', redirect: 'follow', signal: AbortSignal.timeout(30000) });
				await res.body?.cancel();
			}
			last = res;
			if (res.status === 200) return res;
		} catch (err) { last = { error: String(err.message || err) }; }
	}
	return last;
}

const queue = [...urls.keys()];
async function worker() {
	while (queue.length) {
		const raw = queue.shift();
		if (/^data:/i.test(raw)) { fail(raw, 'data: URI image'); continue; }
		let u;
		try { u = new URL(raw); } catch { fail(raw, 'not an absolute URL (local/relative image path)'); continue; }
		byHost[u.host] = (byHost[u.host] ?? 0) + 1;
		const rule = ALLOW.find((a) => a.host === u.host && u.pathname.startsWith(a.prefix));
		if (!rule) { fail(raw, `host/path not allowed (${u.host}${u.pathname.split('/').slice(0, 3).join('/')})`); continue; }
		const res = await probe(raw);
		if (!res || res.error) { fail(raw, `request failed: ${res?.error ?? 'no response'}`); continue; }
		if (res.status !== 200) { fail(raw, `HTTP ${res.status}`); continue; }
		const ct = res.headers.get('content-type') ?? '';
		if (!/^image\//i.test(ct)) fail(raw, `content-type "${ct}" is not image/*`);
	}
}
await Promise.all(Array.from({ length: CONCURRENCY }, worker));

console.log(`verify-images: ${pages.length} pages, ${urls.size} unique image URLs`);
for (const [h, n] of Object.entries(byHost).sort((a, b) => b[1] - a[1])) console.log(`  ${h}: ${n}`);
if (failures.length) {
	console.error(`verify-images: FAILED — ${failures.length} bad image URL(s):`);
	for (const f of failures) console.error(`  x ${f.why}\n      ${f.u}\n      on ${f.pages.join(', ')}`);
	process.exit(1);
}
console.log('verify-images: OK — every image is 200 + image/* from an allowed host');
