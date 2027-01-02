import { readFileSync } from 'node:fs';

export const ARCHIVE_ROUTE = '/vendi-orologio/archivio-acquisti/';
const catalogue = 'https://www.venditaorologiusati.it/catalogo';
const photos = '/of-assets/archivio';
const source = JSON.parse(readFileSync(new URL('./archivio.json', import.meta.url), 'utf8'));
const aliases = { bvlgari: 'bulgari', 'frank-muller': 'franck-muller', 'baume-mercier': 'baume-et-mercier' };
const slug = name => {
  const key = name.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return aliases[key] || key;
};
const brands = {
  rolex: 'Rolex', tudor: 'Tudor', cartier: 'Cartier', omega: 'Omega', longines: 'Longines',
  iwc: 'IWC', 'tag-heuer': 'TAG Heuer', heuer: 'Heuer', hamilton: 'Hamilton', breitling: 'Breitling',
  mido: 'Mido', bulgari: 'Bulgari', seiko: 'Seiko', 'baume-et-mercier': 'Baume & Mercier',
  oris: 'Oris', 'jaeger-lecoultre': 'Jaeger-LeCoultre', 'franck-muller': 'Franck Muller',
  eberhard: 'Eberhard', 'maurice-lacroix': 'Maurice Lacroix', zenith: 'Zenith',
};
const covers = { rolex: '227', omega: '229', cartier: '168', tudor: '236' };
const byBrand = new Map();
for (const watch of source) {
  const key = slug(watch.brand);
  if (!byBrand.has(key)) byBrand.set(key, []);
  byBrand.get(key).push({ ...watch, brand: brands[key] || watch.brand });
}
const groups = [...byBrand].map(([key, watches]) => ({
  key, name: watches[0].brand, watches: watches.sort((a, b) => Number(b.id) - Number(a.id)),
})).sort((a, b) => b.watches.length - a.watches.length || a.name.localeCompare(b.name, 'it'));
const featuredKeys = new Set(['rolex', 'tudor', 'cartier', 'omega', 'longines', 'iwc', 'tag-heuer', 'hamilton']);
const featured = groups.filter(group => featuredKeys.has(group.key));
const others = groups.filter(group => !featured.includes(group)).sort((a, b) => a.name.localeCompare(b.name, 'it'));

export function archiveBrandRoute(brand) {
  const key = slug(brand);
  if (featured.some(group => group.key === key)) return ARCHIVE_ROUTE + key + '/';
  if (others.some(group => group.key === key)) return ARCHIVE_ROUTE + 'altri-marchi/#' + key;
  return '';
}

function image(watch) {
  return {
    src: `${photos}/${watch.id}.webp`, avif: watch.photo.avif ? `${photos}/${watch.id}.avif` : '',
    width: watch.photo.width, height: watch.photo.height,
  };
}

// Solo esempi scelti dalla redazione. Il codice passa al modulo su conferma esplicita.
export function referenceExamples(brand, model, ids) {
  return ids.map(id => {
    const watch = byBrand.get(slug(brand))?.find(w => String(w.id) === String(id));
    if (!watch?.ref || !watch.photo || uncertain.has(watch.id)) throw new Error('Esempio archivio mancante: ' + id);
    const query = new URLSearchParams({ m: brand, model, ref: watch.ref, via: 'foto' });
    return {
      ref: watch.ref, year: watch.year, size: watch.size, img: image(watch), href: watch.href,
      alt: brand + ' ' + model + ' ref. ' + watch.ref + ' del ' + watch.year,
      request: '/vendi-orologio/richiesta/?' + query,
      label: 'È la mia referenza · Valuta il mio ' + model + ' ref. ' + watch.ref,
    };
  });
}

// The catalogue contains conflicting reference codes for these watches.
// Keep them visible without guessing a code or using it to prefill a request.
const uncertain = new Map([
  ['205', 'Maurice Lacroix AIKON del 2020'],
  ['250', 'Tudor Black Bay Monochrome'],
  ['144', 'Tudor Black Bay Pro GMT'],
  ['185', 'Breitling Emergency del 2005'],
  ['123', 'Cronografo Breitling del 2003'],
]);

function watchCard(watch, form, matches) {
  const title = uncertain.get(watch.id) || watch.title;
  const ref = uncertain.has(watch.id) ? '' : watch.ref;
  const match = ref && matches.get(watch.href);
  const query = new URLSearchParams({ m: watch.brand, via: 'foto' });
  const model = uncertain.has(watch.id) ? '' : watch.model;
  if (model) query.set('model', model);
  const facts = [ref && `Ref. ${ref}`, watch.year, watch.case, watch.size, watch.movement].filter(Boolean).join(' · ');
  return {
    title, href: watch.href, img: image(watch), facts,
    id: `orologio-${watch.id}`, brand: watch.brand, model,
    request: match?.request || `${form}?${query}`,
    action: match ? 'È la mia referenza' : 'Valuta il tuo',
    requestLabel: match?.label || `Valuta il tuo orologio · ${title}`,
    comparison: match?.route,
  };
}

// Indice per la guida di riconoscimento. Nessun input del visitatore entra negli URL.
// Il link con referenza rimane disponibile solo per le schede già verificate.
export function finderIndex(form, matches) {
  return groups.flatMap(group => {
    const path = archiveBrandRoute(group.name).split('#')[0];
    return group.watches.map(watch => {
      const w = watchCard(watch, form, matches);
      const ref = uncertain.has(watch.id) ? '' : watch.ref;
      return {
        title: w.title, brand: w.brand, model: w.model, ref, year: watch.year,
        href: path + '#' + w.id, img: w.img.src,
        request: w.request, action: w.action, comparison: w.comparison,
      };
    });
  });
}

function section(group, form, matches) {
  return { id: group.key, name: group.name, watches: group.watches.map(watch => watchCard(watch, form, matches)) };
}

export function archivePages({ routes, hero, brandGuides, matches }) {
  const count = source.length;
  const indexName = 'Archivio degli acquisti';
  const index = { href: ARCHIVE_ROUTE, t: 'Tutti gli orologi acquistati', d: 'Sfoglia l’archivio di Orologi Famosi per marca.' };
  const estimate = { href: routes.valore, t: 'Come valutiamo un orologio', d: 'Materiali, movimento, condizioni e corredo, con tre casi documentati.' };
  const references = { href: routes.identifica, t: 'Riconosci il tuo orologio', d: 'Dove cercare marca, modello e referenza.' };
  const featuredLinks = featured.map(group => ({
    href: archiveBrandRoute(group.name), name: group.name, count: `${group.watches.length} esemplari`,
    img: image(group.watches.find(watch => watch.id === covers[group.key]) || group.watches[0]),
  }));
  const otherCount = others.reduce((sum, group) => sum + group.watches.length, 0);
  const otherRoute = ARCHIVE_ROUTE + 'altri-marchi/';
  const indexLinks = [...featuredLinks, { href: otherRoute, name: 'Altri marchi', count: `${otherCount} esemplari`, className: 'g-archive-all' }];

  function page({ id, route, name, lead, brief, archive, brand, related, parent }) {
    return {
      id, file: 'Guida.dc.html', route, kind: 'archive', modified: '2027-01-02', priority: parent ? 0.65 : 0.85,
      title: `${brand ? `${brand} acquistati: foto e referenze` : name} | Orologi Famosi`, name, description: lead, crumb: name, parent,
      data: {
        h1: name, crumb: name, parentName: parent?.name, parentHref: parent?.route, hero,
        kicker: 'Orologi Famosi', kickerSub: 'Archivio degli acquisti', lead, brief, brand,
        requestMode: 'foto', archive, related,
        ctaH: brand ? `Vuoi far valutare il tuo ${brand}?` : 'Fai valutare il tuo orologio',
        ctaP: 'Mandaci una foto. Salvatore Agresta la guarda e ti indica quali dettagli servono per proseguire.',
        updated: 'gennaio 2027',
      },
    };
  }

  const root = page({
    id: 'archivio-acquisti', route: ARCHIVE_ROUTE, name: 'Gli orologi che abbiamo acquistato',
    lead: `Da Rolex a Zenith: ${count} orologi acquistati da Orologi Famosi, con foto, referenze e link alle schede originali.`,
    brief: 'Cerca il modello o il codice sulla garanzia e confronta le foto. Scegli «È la mia referenza» solo se il codice coincide. Se hai un dubbio, puoi partire dalla foto del quadrante.',
    archive: { links: indexLinks, catalogue, filter: true,
      // The index is searchable on device. No query or serial is sent to an API.
      search: groups.map(group => {
        const path = archiveBrandRoute(group.name).split('#')[0];
        const entry = section(group, routes.richiesta, matches);
        for (const w of entry.watches) w.href = path + '#' + w.id;
        return entry;
      }),
    }, related: [estimate, references],
  });
  const parent = { name: indexName, route: ARCHIVE_ROUTE };
  const collections = featured.map(group => {
    const guide = brandGuides.get(group.key);
    return page({
      id: `archivio-${group.key}`, route: archiveBrandRoute(group.name), name: `${group.name} acquistati da Orologi Famosi`,
      lead: `${group.watches.length} esemplari ${group.name} acquistati da Orologi Famosi. Confronta le foto, cerca la referenza e apri le schede del catalogo storico.`,
      brief: 'Per ogni esemplare puoi aprire la scheda originale o iniziare una valutazione con marca e modello già compilati.',
      brand: group.name, parent, related: group.key === 'rolex' ? [guide,
        { href: routes.submariner, t: 'Rolex Submariner', d: 'Confronta Date e No Date.' },
        { href: routes.gmt, t: 'Rolex GMT-Master II', d: 'Riconosci le diverse referenze GMT.' }, index
      ] : guide ? [guide, estimate, index] : [estimate, references, index],
      archive: { groups: [section(group, routes.richiesta, matches)], catalogue, filter: group.watches.length >= 8 },
    });
  });
  const otherPage = page({
    id: 'archivio-altri-marchi', route: otherRoute, name: 'Orologi acquistati: altri marchi',
    lead: `${otherCount} esemplari di ${others.length} marchi acquistati da Orologi Famosi, dalle referenze classiche ai cronografi.`,
    brief: 'Scegli un marchio e guarda le foto del nostro archivio. Per ogni orologio trovi la scheda originale del catalogo e l’accesso alla valutazione.',
    parent, related: [estimate, references, index],
    archive: { groups: others.map(group => section(group, routes.richiesta, matches)), catalogue, filter: true },
  });
  return [root, ...collections, otherPage];
}
