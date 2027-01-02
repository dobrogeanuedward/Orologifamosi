// Run with node scripts/check-journeys.mjs. No browser, uploads or network requests.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { CONTENT_PAGES, CONTENT_ROUTES as R } from '../src/content.js';
import { PAGES, SITE } from '../src/site.js';
import { jsonLd } from '../src/seo.js';

const pages = [...PAGES, ...CONTENT_PAGES];
const byRoute = new Map(pages.map(p => [p.route,p]));
assert.equal(byRoute.size, pages.length);
const load = name => readFileSync(new URL('../design/project/' + name + '.dc.html', import.meta.url), 'utf8');
class DCLogic {
  constructor(props) { this.props = props; }
  setState(update) { Object.assign(this.state, update); }
}
function component(name, globals) {
  const template = load(name);
  const code = template.slice(template.lastIndexOf('class Component extends'), template.lastIndexOf('</script>'));
  return runInNewContext(code + '\n;Component', { DCLogic, URLSearchParams, ...globals });
}
const data = byRoute.get(R.identifica).data;
const Guide = component('Guida', {GUIDA:data});
const guide = new Guide({});
function search(value) {
  guide.renderVals().filterArchive({ target: {value} });
  return guide.renderVals();
}
const index = CONTENT_PAGES.find(p => p.id === 'archivio-acquisti').data.archive.search.flatMap(g => g.watches);
const sources = new Map(index.map(w => [w.href,w]));
assert.equal(data.finder.length, sources.size);
assert.equal(new Set(data.finder.map(w => w.href)).size, sources.size);
for (const w of data.finder) {
  const item = sources.get(w.href);
  assert.equal(w.request, item.request);
  const request = new URL(w.request, SITE);
  assert.equal(request.pathname,R.richiesta);
  if (request.searchParams.has('ref')) {
    assert.equal(request.searchParams.get('ref'),w.ref);
    assert.ok(search(w.ref).hits.some(h => h.ref === w.ref));
  }
  if (w.comparison) assert.ok(byRoute.get(w.comparison).data.examples.some(e => e.request === w.request));
}
assert.equal(search('ref. 039300362079I001').hits[0].ref, '03.9300.3620/79.I001');
assert.equal(search('seiko prospex').hits.length,2);
assert.equal(search('nessunmodello123456').hasHits,false);
assert.equal(search('   ').finderStatus,'');
const first = search('Rolex');
assert.equal(first.hits.length,4);
first.showMore();
assert.equal(guide.renderVals().hits.length,12);
assert.equal(search('Tudor').hits.length,4);
guide.renderVals().finderTips.find(x => x.text === 'A73380').select();
assert.equal(guide.renderVals().hits[0].ref,'A73380');
const office = byRoute.get(R.regione).data.sections.flatMap(s => s.list || []).map(x => x.href).filter(h => h?.includes('via=visita'));
assert.ok(office.length >= 2);
const window = { addEventListener(){}, location:{search:''} };
const Form = component('Richiesta',{window, setInterval(){},document:{querySelectorAll:()=>[]}});
for (const href of office) {
  const url = new URL(href,SITE);
  window.location.search = url.search;
  const form = new Form({});
  form.componentDidMount();
  const v = form.renderVals();
  assert.ok(v.is3 && v.booking);
  assert.equal(v.mobileSummary, url.searchParams.get('sede') === 'bologna' ? 'Visita a Bologna' : 'Visita a Medicina (BO)');
  assert.equal(v.sendReady,'false');
}
for (const page of CONTENT_PAGES) {
  const { data:d, route } = page;
  const links = [...(d.related || []), ...(d.sections || []).flatMap(s => s.list || [])];
  for (const link of links) {
    if (link.href?.startsWith('/')) assert.ok(byRoute.has(new URL(link.href, SITE).pathname), route + ' -> ' + link.href);
  }
  const ld = jsonLd(page,{canonical:SITE + route,title:page.title,description:page.description,faqs:d.faqs || []});
  assert.equal(ld[0].url,SITE + route);
  if (page.kind === 'guide') assert.equal(ld.find(e=>e['@type']==='Article').headline,d.h1);
}
console.log('OK', pages.length, 'pagine,', index.length, 'orologi, ricerca, link e richieste visita');
