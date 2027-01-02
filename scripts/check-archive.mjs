import assert from 'node:assert/strict';
import { CONTENT_PAGES } from '../src/content.js';
import { PAGES, LINKS, SITE } from '../src/site.js';
import { ARCHIVE_ROUTE } from '../src/archivio.js';

const pages = [...PAGES, ...CONTENT_PAGES];
const byRoute = new Map(pages.map(page => [page.route, page]));
assert.equal(byRoute.size, pages.length, 'Percorsi duplicati');
assert.equal(new Set(pages.map(p => p.id)).size, pages.length, 'ID duplicati');
const root = byRoute.get(ARCHIVE_ROUTE).data.archive;
const index = root.search.flatMap(g => g.watches);
const cards = CONTENT_PAGES.flatMap(p => p.data.archive?.groups?.flatMap(g => g.watches) || []);
assert.deepEqual(index.map(w => w.id).sort(), cards.map(w => w.id).sort());
assert.equal(new Set(index.map(w => w.id)).size, index.length);
const refs = new Set(CONTENT_PAGES.flatMap(p => (p.data.examples || []).map(ex => ex.request)));
let count = 0;
for (const w of index) {
  const target = new URL(w.href, SITE);
  const original = byRoute.get(target.pathname).data.archive.groups.flatMap(g => g.watches).find(x => '#' + x.id === target.hash);
  assert.equal(original?.id, w.id);
  const url = new URL(w.request, SITE);
  assert.equal(url.pathname, LINKS.Richiesta);
  assert.equal(url.searchParams.get('m'), w.brand);
  assert.equal(url.searchParams.get('via'), 'foto');
  if (url.searchParams.has('ref')) {
    assert.ok(refs.has(w.request), w.title);
    assert.ok(url.searchParams.get('model'));
    assert.match(url.searchParams.get('ref'), /^[A-Za-z0-9][A-Za-z0-9./-]{0,39}$/);
    count++;
  }
  if (w.comparison) assert.ok(byRoute.get(w.comparison)?.data.examples.some(ex => ex.request === w.request));
}
for (const {data,route} of CONTENT_PAGES) {
  const links = [...(data.related || []), ...(data.sections || []).flatMap(s => s.list || [])];
  for (const link of links) {
    if (link.href?.startsWith('/')) assert.ok(byRoute.has(new URL(link.href, SITE).pathname), route + ' -> ' + link.href);
  }
  for (const s of data.sections || []) if (s.table) {
    for (const row of s.table.rows) assert.ok(row.v.every(Boolean), route);
  }
}
console.log(pages.length, 'pagine,', index.length, 'schede,', count, 'abbinamenti verificati');
