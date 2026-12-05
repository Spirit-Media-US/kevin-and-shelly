#!/usr/bin/env node
/**
 * Build step (same pattern as daniel-evans scripts/fetch-store-editions.mjs): for every book in
 * src/data/author-books.json, read its store page on The Believer's Library and take the canonical
 * URL, cover, description and each edition's format / ISBN / price / availability from that page's
 * own Book JSON-LD. Used by /books/ for the cover fallback and the ItemList ISBN/image (Kevin
 * 2026-12-05 master plan: one page + one checkout per book, on TBL; no copied book page here).
 * Fails the build (exit 1) when a page is not 200 or has no priced edition, so a /books/ card can
 * never link a dead or priceless page.
 * Output: src/data/store-books.json (generated, gitignored).
 */
import fs from 'node:fs';

const BASE = 'https://thebelieverslibrary.com/books/';
const { books } = JSON.parse(fs.readFileSync('src/data/author-books.json', 'utf8'));
const out = { fetchedAt: new Date().toISOString(), books: {} };
const errors = [];

const ld = (html) => [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
	.map((m) => { try { return JSON.parse(m[1]); } catch { return null; } }).filter(Boolean)
	.flatMap((o) => (Array.isArray(o) ? o : o['@graph'] || [o]));
const isBook = (o) => [].concat(o['@type'] || []).includes('Book');
const FMT = { Hardcover: 'Hardback', Paperback: 'Paperback', EBook: 'eBook', AudiobookFormat: 'Audiobook' };

for (const b of books) {
	const url = `${BASE}${b.slug}/`;
	try {
		const res = await fetch(url, { headers: { 'user-agent': 'smp-site-build' } });
		if (!res.ok) throw new Error(`${url} -> HTTP ${res.status}`);
		const html = await res.text();
		const book = ld(html).find(isBook);
		if (!book) throw new Error(`${url}: no Book JSON-LD`);
		const canonical = (html.match(/<link rel="canonical" href="([^"]+)"/) || [])[1] || book.url;
		// The top-level Book is itself an edition (TBL puts the paperback there; the rest in workExample).
		const editions = [book, ...[].concat(book.workExample || [])].map((w) => {
			const f = String(w.bookFormat || '').split('/').pop();
			const o = [].concat(w.offers || [])[0] || {};
			return { format: FMT[f] || f, schemaFormat: w.bookFormat || null, isbn: w.isbn || null, sku: w.sku || null,
				price: o.price ?? null, currency: o.priceCurrency || null, availability: o.availability || null,
				pages: w.numberOfPages ?? null };
		}).filter((e) => e.isbn);
		const order = { Paperback: 0, Hardback: 1, eBook: 2, Audiobook: 3 };
		editions.sort((x, y) => (order[x.format] ?? 9) - (order[y.format] ?? 9));
		if (!editions.some((e) => e.price)) throw new Error(`${b.slug}: no priced edition on ${url}`);
		const cover = book.image || null;
		if (!cover) throw new Error(`${b.slug}: no cover image on ${url}`);
		out.books[b.slug] = { slug: b.slug, storeUrl: url, canonical, name: book.name, description: book.description || '',
			datePublished: book.datePublished || null, genre: book.genre || [], cover, editions };
	} catch (err) { errors.push(String(err.message || err)); }
}
if (errors.length) { console.error('fetch-store-books: FAILED\n  ' + errors.join('\n  ')); process.exit(1); }
fs.mkdirSync('src/data', { recursive: true });
fs.writeFileSync('src/data/store-books.json', JSON.stringify(out, null, 2));
console.log(`fetch-store-books: ${Object.keys(out.books).length} books with price + ISBN from ${BASE}`);
