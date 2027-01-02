/**
 * Build delle landing di Orologi Famosi.
 * Legge le tavole .dc.html esportate dall'artifact di design (design/),
 * le trasforma in pagine statiche (HTML completo per SEO/AEO/GEO) con idratazione Preact.
 *
 * Variabili:
 *   SITE_URL   dominio pubblico (default https://www.orologifamosi.com)
 *   DESK_URL   indirizzo di Dogo Desk per l'invio delle schede (default http://localhost:3000)
 *   DESK_ORG   cliente nel Desk (default of)
 *   TURNSTILE_SITE_KEY   chiave pubblica dell'antispam del modulo (facoltativa)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'parse5';
import * as esbuild from 'esbuild';
import { h } from 'preact';
import { renderToString } from 'preact-render-to-string';
import { DCLogic, imgPath } from '../src/dc.js';
import { PAGES as BASE_PAGES, SITE, LINKS, BUSINESS } from '../src/site.js';
import { CONTENT_PAGES, HERO_ALT, llmsFull } from '../src/content.js';

// Pagine delle tavole + pagine di contenuto (guide, marchi, territorio) costruite sulla tavola Guida.
const PAGES = [...BASE_PAGES, ...CONTENT_PAGES];
for (const p of CONTENT_PAGES) if (p.link) LINKS[p.link] = p.route;
import { jsonLd } from '../src/seo.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.resolve(ROOT, 'design');
const DIST = path.join(ROOT, 'dist');
const ASSETS = '/of-assets';
/** Immagini e video sul bucket R2 di DOGO (prefisso versionato). Con ASSETS_CDN='' restano sul sito. */
const CDN = (process.env.ASSETS_CDN ?? 'https://pub-b39e5084f7324516a4fe99c212a65c5f.r2.dev/orologi-famosi/landing-2026-11-v1').replace(/\/$/, '');
const MEDIA = CDN || ASSETS;
const DESK_URL = (process.env.DESK_URL || 'http://localhost:3000').replace(/\/$/, '');
const DESK_ORG = process.env.DESK_ORG || 'of';
/** Chiave pubblica di Cloudflare Turnstile per il modulo. Vuota: nessuna verifica lato pagina. */
const TURNSTILE = process.env.TURNSTILE_SITE_KEY || '';
/** Chiave pubblica di IndexNow (Bing e altri motori): non è un segreto, va pubblicata alla radice del sito. */
const INDEXNOW_KEY = 'b7e3c9a14f2d4e6a8c0f1d2e3a4b5c6d';

// ---------- preparazione ----------
fs.rmSync(DIST, { recursive: true, force: true });
const out = (p, data) => { const f = path.join(DIST, p); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, data); };
const copyDir = (from, to) => { fs.mkdirSync(path.join(DIST, to), { recursive: true }); for (const f of fs.readdirSync(from)) fs.copyFileSync(path.join(from, f), path.join(DIST, to, f)); };

copyDir(path.join(SRC, 'project/fonts'), `${ASSETS}/fonts`);
// immagini delle email (testate, icone, foto): servite da www.orologifamosi.com/of-assets/email/
copyDir(path.join(SRC, 'email'), `${ASSETS}/email`);
// foto degli orologi passati da Orologi Famosi (dal catalogo di venditaorologiusati.it), per le pagine marchio
copyDir(path.join(SRC, 'catalogo'), `${ASSETS}/catalogo`);
copyDir(path.join(SRC, 'archivio'), `${ASSETS}/archivio`);
if (!CDN) {
  copyDir(path.join(SRC, 'project/media'), `${ASSETS}/media`);
  copyDir(path.join(SRC, 'blobs'), `${ASSETS}/img`);
}
const EXT = Object.fromEntries(fs.readdirSync(path.join(SRC, 'blobs')).map((f) => [f.replace(/\.[^.]+$/, ''), path.extname(f)]));
globalThis.__OF_IMG_EXT = EXT;
globalThis.__OF_ASSETS = MEDIA;
// Immagini aggiunte dopo l'ultimo caricamento su R2: le serve il sito stesso finché non vengono caricate sul bucket.
// Campagne: ID di Meta e Google Ads dalle variabili di Vercel. Vuoti = niente pixel e niente banner.
const ADS = { meta: process.env.META_PIXEL_ID || '', gads: process.env.GOOGLE_ADS_ID || '', gadsLead: process.env.GOOGLE_ADS_LEAD_LABEL || '', gadsContact: process.env.GOOGLE_ADS_CONTACT_LABEL || '' };
const LOCAL_IMG = fs.existsSync(path.join(SRC, 'blobs-local.json')) ? JSON.parse(fs.readFileSync(path.join(SRC, 'blobs-local.json'), 'utf8')) : [];
globalThis.__OF_IMG_LOCAL = new Set(LOCAL_IMG);
globalThis.__OF_ASSETS_LOCAL = ASSETS;
if (CDN && LOCAL_IMG.length) {
  fs.mkdirSync(path.join(DIST, `${ASSETS}/img`), { recursive: true });
  for (const id of LOCAL_IMG) fs.copyFileSync(path.join(SRC, 'blobs', id + (EXT[id] || '.webp')), path.join(DIST, `${ASSETS}/img`, id + (EXT[id] || '.webp')));
}

// ---------- riscritture ----------
function rewriteLinks(s) {
  return s
    .replace(/\/_blob\/([0-9a-f]{32})/g, (_, id) => imgPath(id))
    .replace(/(["'(])media\//g, `$1${MEDIA}/media/`)
    .replace(/(["'(])fonts\//g, `$1${ASSETS}/fonts/`)
    .replace(/(["'])([A-Za-z]+)\.dc\.html/g, (m, q, name) => (LINKS[name] ? q + LINKS[name] : m));
}

/** Valore di un attributo già letto (senza virgolette): link tra tavole, media, font. */
function rewriteAttr(v) {
  let s = rewriteLinks(v);
  s = s.replace(/^([A-Za-z]+)\.dc\.html/, (m, name) => LINKS[name] ?? m);
  s = s.replace(/^media\//, `${MEDIA}/media/`).replace(/^fonts\//, `${ASSETS}/fonts/`);
  return s;
}

function rewriteScript(code, page) {
  let s = code.replace(/'\/_blob\/'\s*\+\s*([\w$]+(?:\[\d+\])?)/g, '__ofImg($1)');
  s = rewriteLinks(s);
  if (page.id === 'richiesta') s = patchRequest(s);
  return s;
}

/** Collega il modulo a Dogo Desk: invio reale, foto, codice dal server. */
function patchRequest(s) {
  const must = (from, to) => { if (!s.includes(from)) throw new Error(`Aggancio non trovato nella tavola Richiesta: ${from.slice(0, 70)}`); s = s.replace(from, to); };
  // Codice: lo assegna Dogo Desk all'invio, non il browser.
  must("code: 'OF-' + (1000 + Math.floor(Math.random() * 9000)) }", "code: 'OF-····', entry: 'Scheda guidata' }");
  // Si ricorda da quale ingresso è partita la persona.
  must("go: function () { var p = { mode: 'form', sec: x[4] }; if (x[5]) p.ch = x[5]; self.setState(p); }",
    "go: function () { var p = { mode: 'form', sec: x[4], entry: x[0] === 'Solo foto' ? 'Solo foto' : (x[0] === 'Di persona' ? 'Preferisco parlarne' : 'Scheda guidata') }; if (x[5]) p.ch = x[5]; self.setState(p); }");
  must("if (go === 'foto') { patch.mode = 'form'; patch.sec = 2;", "if (go === 'foto') { patch.mode = 'form'; patch.sec = 2; patch.entry = 'Solo foto';");
  must("if (go === 'parla') { patch.mode = 'form'; patch.sec = 3;", "if (go === 'parla') { patch.mode = 'form'; patch.sec = 3; patch.entry = 'Preferisco parlarne';");
  // Il file originale serve per il caricamento.
  must('var ph = { id: seq, url: URL.createObjectURL(f),', 'var ph = { id: seq, file: f, url: URL.createObjectURL(f),');
  // Le foto partono verso il Desk appena aggiunte, in sottofondo.
  must("self.setState({ photos: list, seq: seq, drag: 0, target: '' });", "self.setState({ photos: list, seq: seq, drag: 0, target: '' }); if (window.__ofPreload) window.__ofPreload(arr);");
  // Invio reale a Dogo Desk.
  must("var send = function () { if (sendOk) { try { localStorage.removeItem('of-draft'); } catch (e) {} self.setState({ sent: true, view: 0, restored: false }); window.scrollTo({ top: 0, behavior: 'smooth' }); } };",
    "var send = function () { if (!sendOk || self.state.sending) return; self.setState({ sending: true, sendError: '' }); window.__ofSubmit(self.state).then(function (r) { try { localStorage.removeItem('of-draft'); } catch (e) {} self.setState({ sent: true, sending: false, code: r.code || self.state.code, view: 0, restored: false }); window.scrollTo({ top: 0, behavior: 'smooth' }); }, function (err) { self.setState({ sending: false, sendError: (err && err.message) || 'Invio non riuscito.' }); }); };");
  must('sendWhy: why,', "sendWhy: s.sending ? (s.photos.length ? 'Stiamo inviando la scheda e le foto…' : 'Stiamo inviando la scheda…') : (s.sendError ? s.sendError + ' Riprova, oppure scrivi a Salvatore su WhatsApp.' : why),");
  return s;
}

// ---------- tavola → template ----------
const attrsOf = (el) => Object.fromEntries((el.attrs || []).map((a) => [a.name, a.value]));
function toTpl(node) {
  if (node.nodeName === '#text') return { t: '#t', v: rewriteLinks(node.value) };
  if (node.nodeName === '#comment') return null;
  const kids = (node.nodeName === 'template' ? node.content.childNodes : node.childNodes) || [];
  const a = {};
  for (const [k, v] of Object.entries(attrsOf(node))) a[k] = rewriteAttr(v);
  return { t: node.tagName, a, c: kids.map(toTpl).filter(Boolean) };
}
function find(node, pred) {
  if (pred(node)) return node;
  for (const c of node.childNodes || []) { const r = find(c, pred); if (r) return r; }
  return null;
}
const textOf = (n) => (n.childNodes || []).map((c) => c.value ?? textOf(c)).join('');

// The exported desktop and mobile menus still point at the old home anchors.
const brandSlugs = new Set(CONTENT_PAGES.filter(p => p.brand && p.landing)
  .map(p => p.route.match(/^\/vendi-([a-z-]+)\/$/)?.[1]).filter(Boolean));
function readBoard(file) {
  // Le tavole esportate riportano il dato storico. Mostra la rilevazione verificata su Maps.
  const rating = BUSINESS.rating;
  const raw = fs.readFileSync(path.join(SRC, 'project', file), 'utf8')
    .replace(/href="Main\.dc\.html#([a-z-]+)"/g, (original, slug) =>
      brandSlugs.has(slug) ? 'href="/vendi-' + slug + '/"' : original)
    .replace(/\b19 marchi/g, 'marchi').replace('di marchi, da Rolex', 'di diversi marchi, da Rolex')
    // Allinea la sede del modulo con il pulsante della visita in pagina e nel footer.
    .replace(/href="Richiesta\.dc\.html\?via=parla"(?=>(?:Fissa una visita|<span class="fc-ph">[^\n]*?<b class="serif">Bologna<))/g,
      'href="Richiesta.dc.html?via=visita&amp;sede=bologna"')
    .replace('<p class="foot-k">Vendi</p><ul>', '<p class="foot-k">Vendi</p><ul><li><a href="/valutazione-orologi/">Valutazione gratuita online</a></li>')
    .replace('href="Main.dc.html#marchi-guida">Tutti gli altri marchi', 'href="/vendi-orologio/marchi/">Tutti gli altri marchi')
    .replace(/(<span class="rev-big serif">)\d[,.]\d(<\/span><span class="rev-meta"><b>su 5 su Google<\/b><small>)\d+ recensioni/g,
      (_, open, middle) => open + rating.value.toFixed(1).replace('.', ',') + middle + rating.count + ' recensioni al ' + rating.checked);
  const doc = parse(raw);
  const head = find(doc, (n) => n.tagName === 'head');
  const title = textOf(find(head, (n) => n.tagName === 'title'));
  const descEl = find(head, (n) => n.tagName === 'meta' && attrsOf(n).name === 'description');
  const xdc = find(doc, (n) => n.tagName === 'x-dc');
  const helmet = xdc.childNodes.find((n) => n.tagName === 'helmet');
  const css = (helmet?.childNodes || []).filter((n) => n.tagName === 'style').map(textOf).join('\n');
  const tpl = xdc.childNodes.filter((n) => n !== helmet).map(toTpl).filter(Boolean);
  const script = find(doc, (n) => n.tagName === 'script' && attrsOf(n).type === 'text/x-dc');
  return { title, description: descEl ? attrsOf(descEl).content : '', css, tpl, code: textOf(script) };
}

// ---------- pagine ----------
const clientRuntime = fs.readFileSync(path.join(ROOT, 'src/client.js'), 'utf8');
const sitemap = [];

for (const page of PAGES) {
  const board = readBoard(page.file);
  if (page.data && page.data.hero && !page.data.heroAlt) page.data.heroAlt = HERO_ALT[page.data.hero] || '';
  const code = (page.data ? `var GUIDA = ${JSON.stringify(page.data)};\n` : '') + rewriteScript(board.code, page);
  const cssId = page.file === 'Guida.dc.html' ? 'guida' : page.id;
  // Server: stessa classe della tavola, eseguita su Preact.
  const Comp = new Function('DCLogic', '__ofImg', `${code}\n;return Component;`)(DCLogic, imgPath);
  Comp.__tpl = board.tpl;
  const html = renderToString(h(Comp, {}));
  // Le FAQ dei dati strutturati sono quelle visibili nella pagina (stesso array della tavola).
  const vals = new Comp({}).renderVals();
  const faqs = Object.values(vals).find((v) => Array.isArray(v) && v.length && v.every((x) => x && typeof x.q === 'string' && typeof x.a === 'string')) || [];

  // CSS della tavola, con percorsi riscritti e minificato.
  const css = (await esbuild.transform(rewriteLinks(board.css), { loader: 'css', minify: true })).code;
  out(`${ASSETS}/css/${cssId}.css`, css);

  // JS del browser: runtime + classe originale + template.
  const entry = path.join(ROOT, '.build', `${page.id}.js`);
  fs.mkdirSync(path.dirname(entry), { recursive: true });
  fs.writeFileSync(path.join(ROOT, '.build', `${page.id}.tpl.json`), JSON.stringify(board.tpl));
  fs.writeFileSync(entry, `import { DCLogic, imgPath as __ofImg } from '../src/dc.js';\nimport { mount } from '../src/client.js';\nimport tpl from './${page.id}.tpl.json';\n${code}\n;Component.__tpl = tpl;\nmount(Component, ${JSON.stringify({ page: page.id, route: page.route, pageName: page.name, desk: DESK_URL, org: DESK_ORG, landing: !!page.landing, turnstile: page.id === 'richiesta' ? TURNSTILE : '', ads: ADS })});\n`);
  await esbuild.build({
    entryPoints: [entry], bundle: true, minify: true, format: 'esm', target: 'es2019', outfile: path.join(DIST, ASSETS, 'js', `${page.id}.js`),
    define: { 'globalThis.__OF_IMG_EXT': JSON.stringify(EXT), 'globalThis.__OF_ASSETS': JSON.stringify(MEDIA), 'globalThis.__OF_IMG_LOCAL': JSON.stringify(LOCAL_IMG), 'globalThis.__OF_ASSETS_LOCAL': JSON.stringify(ASSETS) }, loader: { '.json': 'json' }, logLevel: 'warning',
  });

  const title = page.title || board.title;
  const description = page.description || board.description;
  const canonical = SITE + page.route;
  const abs = (u) => (u.startsWith('http') ? u : SITE + u);
  const firstImg = html.match(/[^"'\s(]*\/img\/[0-9a-f]{32}\.(?:webp|jpg|png)/)?.[0];
  const ogImage = page.ogImage ? abs(`${MEDIA}/${page.ogImage}`) : firstImg ? abs(firstImg) : '';
  const ld = jsonLd(page, { canonical, title, description, ogImage, faqs });
  const doc = `<!doctype html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${canonical}">
<meta name="robots" content="${page.index === false ? 'noindex, follow' : 'index, follow, max-image-preview:large'}">
<meta name="theme-color" content="#fbf8f2">
<meta property="og:type" content="${page.ogType || 'website'}">
<meta property="og:locale" content="it_IT">
<meta property="og:site_name" content="${esc(BUSINESS.name)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canonical}">
${!ogImage ? '' : `<meta property="og:image" content="${ogImage}">\n<meta name="twitter:card" content="summary_large_image">`}
<meta name="geo.region" content="IT-BO">
<meta name="geo.placename" content="Medicina">
${CDN ? `<link rel="preconnect" href="${new URL(CDN).origin}">\n` : ''}<link rel="preload" href="${ASSETS}/fonts/general-sans-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${ASSETS}/fonts/gambarino-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${ASSETS}/css/${cssId}.css">
${page.data?.archive?.filter ? `<link rel="modulepreload" href="${ASSETS}/js/${page.id}.js">` : ''}
${ld.map((o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`).join('\n')}
</head>
<body>
<div id="dc-root">${html}</div>
<script type="module" src="${ASSETS}/js/${page.id}.js"></script>
</body>
</html>
`;
  out(`${page.route}index.html`, doc);
  // Immagini della pagina per la sitemap (Google Immagini): foto di contenuto, niente icone.
  const images = [...new Set([...html.matchAll(/<img[^>]*?src="([^"]+)"/g)].map((m) => m[1]).filter((u) => /\/(img|catalogo|archivio)\/[^"]+\.(webp|jpe?g)$/.test(u)).map(abs))].slice(0, 200);
  if (page.index !== false) sitemap.push({ loc: canonical, priority: page.priority ?? 0.8, modified: page.modified, images });
  console.log(`✓ ${page.route}  ${(doc.length / 1024).toFixed(0)} KB html · ${(css.length / 1024).toFixed(0)} KB css`);
}

// ---------- file per motori di ricerca e AI ----------
// Ogni foto una volta sola: quelle di menu e piè di pagina (presenti ovunque) restano solo sulla prima pagina che le mostra.
{
  const seen = new Set();
  for (const u of sitemap) u.images = (u.images || []).filter((i) => !seen.has(i) && seen.add(i));
}
out('sitemap-vendi-orologio.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${sitemap.map((u) => `  <url><loc>${u.loc}</loc>${u.modified ? `<lastmod>${u.modified}</lastmod>` : ''}<priority>${u.priority}</priority>${(u.images || []).map((i) => `<image:image><image:loc>${esc(i)}</image:loc></image:image>`).join('')}</url>`).join('\n')}\n</urlset>\n`);
// Dominio proprio: sitemap e robots completi (il vecchio nome della sitemap resta per chi l'ha già registrato).
out('sitemap.xml', fs.readFileSync(path.join(DIST, 'sitemap-vendi-orologio.xml')));
out('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
// Pagina «non trovata» con il marchio (Vercel la serve per ogni indirizzo inesistente).
out('404.html', `<!doctype html><html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Pagina non trovata · Orologi Famosi</title>
<style>@font-face{font-family:Gambarino;src:url('${ASSETS}/fonts/gambarino-400.woff2') format('woff2');font-display:swap}@font-face{font-family:'General Sans';src:url('${ASSETS}/fonts/general-sans-500.woff2') format('woff2');font-weight:500;font-display:swap}
html,body{height:100%;margin:0}body{display:grid;place-items:center;background:radial-gradient(70% 90% at 50% 0%,#2a241a,#141310 55%,#0b0a08);color:#f3ecdf;font:500 17px/1.5 'General Sans',system-ui,sans-serif;text-align:center;padding:24px;box-sizing:border-box}
main{max-width:520px}p.k{margin:0 0 18px;font-size:12px;letter-spacing:.28em;text-transform:uppercase;color:#c9a464}h1{margin:0 0 16px;font:400 clamp(40px,8vw,64px)/1 Gambarino,Georgia,serif;letter-spacing:-.02em;color:#fbf8f2}p{margin:0 0 30px;color:#cfc5b2}
a.b{display:inline-block;padding:16px 30px;border-radius:999px;background:#f3ecdf;color:#141310;text-decoration:none;font-size:14px;font-weight:600;letter-spacing:.12em;text-transform:uppercase}a.l{display:block;margin-top:18px;color:#e2c68f;font-size:15px}</style></head>
<body><main><p class="k">Orologi Famosi · Medicina · Bologna</p><h1>Questa pagina non c’è</h1><p>L’indirizzo è sbagliato oppure la pagina è stata spostata. Da qui ritrovi tutto.</p><a class="b" href="/vendi-orologio/">Vendi il tuo orologio</a><a class="l" href="/vendi-orologio/richiesta/">Chiedi una valutazione gratuita</a></main></body></html>
`);
out('llms.txt', fs.readFileSync(path.join(ROOT, 'src/llms.txt'), 'utf8').replaceAll('{{SITE}}', SITE));
// Testo completo di guide, marchi e territorio per gli assistenti AI.
out('llms-full.txt', `${fs.readFileSync(path.join(ROOT, 'src/llms.txt'), 'utf8').replaceAll('{{SITE}}', SITE)}\n\n${llmsFull(SITE)}`);
out(`${INDEXNOW_KEY}.txt`, INDEXNOW_KEY);
console.log(`✓ sitemap, llms.txt · Desk: ${DESK_URL}/api/intake/${DESK_ORG}`);
void clientRuntime;

function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); }
