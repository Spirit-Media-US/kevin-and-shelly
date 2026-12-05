#!/usr/bin/env node
/**
 * Post-build: convert Astro's render-blocking <link rel="stylesheet" href="/_astro/*.css">
 * tags into async-loaded ones via the media="print" onload swap.
 *
 * This keeps the page rendering with our hand-rolled critical inline CSS
 * while the full Tailwind bundle arrives in the background.
 */
import fs from 'node:fs';
import path from 'node:path';

const DIST = path.resolve('dist');

function walk(dir) {
	const out = [];
	for (const name of fs.readdirSync(dir)) {
		const p = path.join(dir, name);
		const stat = fs.statSync(p);
		if (stat.isDirectory()) out.push(...walk(p));
		else if (name.endsWith('.html')) out.push(p);
	}
	return out;
}

// Pages whose CSS stays render-blocking (performance-gate spec, "Deferred-CSS CLS"):
// photo-hero pages reflow when the deferred bundle lands. Home measured CLS 0.163
// on Lighthouse mobile 2026-12-05 (body margin + hero text reflow) — sync costs ~30ms.
// /books/ + /story/ measured CLS 0.851/1.000 and 0.658 (Playwright layout-shift, 2026-12-05; pmseoaeo PSI
// 0.853/1.000, 0.417/0.686): the shelf grid / story layout arrives with the deferred bundle. Same fix.
// Then /podcast/, /blog/, every episode page 0.378 at 375 and the blog post 1.000/0.658 — every page
// reflows, so CSS is render-blocking site-wide (SYNC_ALL). Flip to false only with a fresh CLS measurement.
const SYNC_ALL = true;
const SYNC_CSS_PAGES = new Set(['index.html', 'books/index.html', 'story/index.html']);

const re = /<link rel="stylesheet" href="\/_astro\/[^"]+\.css">/g;
let converted = 0;
for (const file of walk(DIST)) {
	if (SYNC_ALL || SYNC_CSS_PAGES.has(path.relative(DIST, file))) continue;
	const before = fs.readFileSync(file, 'utf8');
	const after = before.replace(re, (m) => {
		converted++;
		const href = m.match(/href="([^"]+)"/)[1];
		// media="print" onload swap → non-blocking async CSS
		// <noscript> fallback keeps the site usable when JS is disabled
		return `<link rel="stylesheet" href="${href}" media="print" onload="this.media='all'"><noscript><link rel="stylesheet" href="${href}"></noscript>`;
	});
	if (after !== before) fs.writeFileSync(file, after);
}
console.log(`async-css: converted ${converted} stylesheet tag(s)`);
