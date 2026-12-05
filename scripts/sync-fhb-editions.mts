// Refresh src/data/fhb-editions.json (the /books/ FHB cover marquee) from the FHB repo.
// REUSES the SMP bookstore's own generator: it lifts deriveFhbEditions() out of
// /srv/sites/spirit-media-publishing/src/components/BookstoreBody.astro at run time, so the
// language list, cover rule (built cover + HEAD 200) and sellable filter are never retyped here.
// Run on Bethel from the repo root:
//   /srv/sites/spirit-media-publishing/node_modules/.bin/tsx scripts/sync-fhb-editions.mts
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const SRC = '/srv/sites/spirit-media-publishing/src/components/BookstoreBody.astro';
const text = fs.readFileSync(SRC, 'utf8');
const start = text.indexOf('async function deriveFhbEditions');
const end = text.indexOf('\n}\n', start);
if (start < 0 || end < 0) throw new Error(`deriveFhbEditions() not found in ${SRC}`);
const body = text.slice(start, end + 2);
const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'fhb-ed-')), 'derive.mts');
fs.writeFileSync(
	tmp,
	`import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const fhbSnapshot = JSON.parse(fs.readFileSync(path.resolve('src/data/fhb-editions.json'), 'utf8'));
${body}
await deriveFhbEditions();
`,
);
await import(tmp);
