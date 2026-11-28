// Black Friday Deal Finder entry (Node 22+, standard library only): the site is this directory's app/ folder,
// plain static files a browser opens at app/index.html (ES modules, CSS, no build step). Its deals live in its
// own files (app/data.js): nothing it runs, styles or shows loads over the network, and each deal links out to
// its store. Before handing it in, this program validates every deal — required fields, a sale price below the
// usual price, a real store link, a verdict from the allowed set, and a check time on 28 November 2026 — then
// copies app/ and screenshots/ from beside this file to /output and writes /output/dossier.json, the summary the
// judge reads (screenshots, the first load's files and bytes, and the source), with the vendored make.fun
// library. Leave vendor/makefun-frontend.ts as it is: the scorer requires dossier.json to be byte for byte what
// its own copy writes.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';
import { deals } from './app/data.js';

const VERDICTS = new Set(['All-time low', 'Lowest of the year', 'Deep discount', 'Solid deal', 'Modest discount']);
const REQUIRED = ['id', 'title', 'store', 'category', 'price', 'was', 'url', 'checked', 'source', 'verdict', 'note'];

function validateDeals(list) {
  const problems = [];
  const ids = new Set();
  for (const [i, d] of list.entries()) {
    const label = `deals[${i}] (${d.id ?? 'no id'})`;
    for (const key of REQUIRED) if (d[key] === undefined || d[key] === '') problems.push(`${label}: missing ${key}`);
    if (ids.has(d.id)) problems.push(`${label}: duplicate id`);
    ids.add(d.id);
    if (typeof d.price !== 'number' || typeof d.was !== 'number' || d.price <= 0 || d.was <= d.price) {
      problems.push(`${label}: prices not sane (price ${d.price}, was ${d.was})`);
    }
    if (typeof d.url !== 'string' || !/^https:\/\/(www\.)?(amazon\.com|bestbuy\.com|walmart\.com|target\.com)\//.test(d.url)) {
      problems.push(`${label}: url is not a link to Amazon, Best Buy, Walmart or Target`);
    }
    if (!VERDICTS.has(d.verdict)) problems.push(`${label}: unknown verdict ${JSON.stringify(d.verdict)}`);
    if (typeof d.checked !== 'string' || !d.checked.startsWith('2026-11-28')) {
      problems.push(`${label}: checked time is not 28 November 2026 (${d.checked})`);
    }
  }
  if (list.length < 10) problems.push(`only ${list.length} deals (want at least 10)`);
  if (problems.length > 0) {
    throw new Error(`deal validation failed:\n- ${problems.join('\n- ')}`);
  }
  const offs = list.map((d) => Math.round((1 - d.price / d.was) * 100));
  const avg = Math.round(offs.reduce((a, b) => a + b, 0) / offs.length);
  console.log(`${list.length} deals validated: ${new Set(list.map((d) => d.store)).size} stores, ${new Set(list.map((d) => d.category)).size} categories, average ${avg}% off`);
}

validateDeals(deals);

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the bytes; the others refuse an entry the
// scorer would refuse (more than 4 screenshots or one over 256 KiB; more than 993 files and directories in app/ or
// 16 MiB of app files: app/ counts beside /output's own 1000-entry cap, its screenshots/ and dossier.json).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);
console.log(`wrote ${out}`);
