/** Aggiorna l'archivio pubblico dal catalogo storico, verificando le foto esistenti. */
import { execFileSync } from 'node:child_process';
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { parse, parseFragment } from 'parse5';

const origin = 'https://www.venditaorologiusati.it';
const cataloguePattern = /^\/scheda\/[^/]*-\d+$/i;
const categoryPattern = /^\/catalogo(?:\/[^/]+-\d+(?:\/\d+)?)?\/?$/i;
const workspace = await mkdtemp(path.join(tmpdir(), 'orologi-archivio-'));
const attrs = node => Object.fromEntries((node.attrs || []).map(({ name, value }) => [name, value]));
const content = node => node?.value ?? (node?.childNodes || []).map(content).join('');
const plain = node => content(node).replace(/\s+/g, ' ').trim();
function* walk(node) {
  yield node;
  for (const child of node.childNodes || []) yield* walk(child);
}

async function get(url) {
  for (let attempt = 0; ; attempt++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(16000) });
      if (!response.ok) throw new Error(`${response.status} ${url}`);
      return response;
    } catch (error) {
      if (attempt === 2) throw error;
      await delay(500 * (attempt + 1));
    }
  }
}

function stockUrl(href, pattern) {
  const url = new URL(href, origin + '/');
  return url.origin === origin && pattern.test(url.pathname) ? url.href : '';
}

const watchId = url => /-(\d+)$/.exec(new URL(url).pathname)?.[1];

async function catalogueUrls(sitemapUrls) {
  const found = new Map();
  function add(url) {
    const id = watchId(url);
    if (!found.has(id) || !new URL(url).pathname.startsWith('/scheda/-')) found.set(id, url);
  }
  sitemapUrls.map(url => stockUrl(url, cataloguePattern)).filter(Boolean).forEach(add);
  const category = url => stockUrl(url, categoryPattern).toLowerCase();
  const pending = new Set([`${origin}/catalogo`, ...sitemapUrls.map(category).filter(Boolean)]);
  const visited = new Set();
  while (pending.size) {
    const batch = [...pending].slice(0, 6);
    batch.forEach(url => { pending.delete(url); visited.add(url); });
    const links = await Promise.all(batch.map(async url => [...walk(parse(await (await get(url)).text()))]
      .filter(node => node.tagName === 'a').map(node => attrs(node).href || '')));
    for (const href of links.flat()) {
      const item = stockUrl(href, cataloguePattern);
      if (item) add(item);
      else {
        const next = category(href);
        if (next && !visited.has(next)) pending.add(next);
      }
    }
  }
  return [...found.values()];
}

async function readWatch(url) {
  const id = watchId(url);
  const nodes = [...walk(parse(await (await get(url)).text()))];
  const title = plain(nodes.find(node => node.tagName === 'h1'));
  const rows = new Map(nodes.filter(node => node.tagName === 'tr').map(node => {
    const cells = node.childNodes.filter(child => child.tagName === 'td').map(plain);
    return [cells[0]?.toLowerCase(), cells[1]];
  }));
  const pageLinks = nodes.filter(node => node.tagName === 'a').map(node => attrs(node).href || '');
  const imagePattern = new RegExp(`/files/schede/${id}_\\d+b\\.(?:jpg|jpeg|png|webp)$`, 'i');
  const master = pageLinks.map(href => stockUrl(href, imagePattern)).find(Boolean);
  const photoPattern = new RegExp(`/files/schede/${id}_\\d+\\.(?:jpg|jpeg|png|webp)$`, 'i');
  const photo = nodes.filter(node => node.tagName === 'img').map(node => stockUrl(attrs(node).src || '', photoPattern)).find(Boolean);
  const brand = rows.get('marca');
  const canonical = nodes.find(node => node.tagName === 'link' && attrs(node).rel === 'canonical');
  const detail = stockUrl(canonical ? attrs(canonical).href : url, cataloguePattern);
  if (!brand && !master && !photo && new URL(url).pathname === `/scheda/-${id}`) return null;
  if (!id || !title || !brand || !master || !photo || !detail) throw new Error(`Dati incompleti: ${url}`);
  const original = await get(master);
  if (!original.headers.get('content-type')?.startsWith('image/')) throw new Error(`Foto non valida: ${master}`);
  await writeFile(path.join(workspace, `${id}.img`), Buffer.from(await original.arrayBuffer()));
  return {
    id, title, brand, href: detail, master,
    ...Object.fromEntries([['Modello', 'model'], ['Referenza', 'ref'], ['Anno', 'year'], ['Cassa', 'case'], ['Dimensioni', 'size'], ['Movimento', 'movement']]
      .map(([source, key]) => [key, rows.get(source.toLowerCase())]).filter(([, value]) => value && value !== '-')),
  };
}

try {
  const sitemap = await (await get(`${origin}/sitemap.xml`)).text();
  const urls = await catalogueUrls([...sitemap.matchAll(/<loc>\s*([^<>]+)\s*<\/loc>/gi)].map(([, url]) => plain(parseFragment(url))));
  if (!urls.length) throw new Error('Nessuna scheda nella sitemap');
  const watches = new Array(urls.length);
  let next = 0;
  const errors = [];
  await Promise.all(Array.from({ length: 6 }, async () => {
    while (next < urls.length) {
      const index = next++;
      try { watches[index] = await readWatch(urls[index]); }
      catch (error) { errors.push(`${urls[index]}: ${error.message}`); }
    }
  }));
  if (errors.length) throw new Error(errors.join('\n'));
  const products = watches.filter(Boolean);
  if (new Set(products.map(watch => watch.id)).size !== products.length) throw new Error('Schede duplicate per identificativo');

  const media = path.join(workspace, 'foto');
  const metadata = path.join(workspace, 'foto.json');
  execFileSync(process.env.ARCHIVIO_PYTHON || 'python', [fileURLToPath(new URL('./archivio-foto.py', import.meta.url)), workspace, media, metadata], { stdio: 'inherit' });
  const images = JSON.parse(await readFile(metadata, 'utf8'));
  const archive = products.map(watch => ({ ...watch, photo: images[watch.id] }));
  if (archive.some(watch => !watch.photo)) throw new Error('Foto mancanti nell’archivio');

  const output = fileURLToPath(new URL('../design/archivio/', import.meta.url));
  await mkdir(output, { recursive: true });
  await cp(media, output, { recursive: true });
  await writeFile(new URL('../src/archivio.json', import.meta.url), '[\n' + archive.map(item => '  ' + JSON.stringify(item)).join(',\n') + '\n]\n');
  console.log(`${archive.length} schede con foto, ${urls.length - archive.length} record vuoti: ${urls.filter((_, i) => !watches[i]).map(url => new URL(url).pathname).join(', ')}`);
} finally {
  await rm(workspace, { recursive: true, force: true });
}
