/**
 * Pagine di contenuto costruite sulla tavola Guida (design/project/Guida.dc.html):
 * guide-risposta, pagine marchio e pagina regionale.
 * Origine: mappa delle conversazioni (strategy/mappa-conversazioni.md).
 * Regole: solo fatti veri su Orologi Famosi (nessun prezzo, percentuale, tempo o servizio inventato),
 * prima persona plurale, Salvatore come nome e volto.
 */
import { addModelGuides } from './modelli.js';
import { addComparisons } from './confronti.js';
import { expand } from './valutazione.js';
import fs from 'node:fs';
import { registerBrandPage } from './seo.js';
import { ARCHIVE_ROUTE, archiveBrandRoute, archivePages, finderIndex, referenceExamples } from './archivio.js';
const CATALOGO = (() => { try { return JSON.parse(fs.readFileSync(new URL('./catalogo.json', import.meta.url), 'utf8')); } catch { return {}; } })();
const CAT_URL = 'https://www.venditaorologiusati.it/catalogo';

/** FAQ aggiuntive dalla mappa delle conversazioni (100 persone, 18 cluster): si uniscono a quelle scritte qui, senza doppioni. */
const MAPPA = (() => { try { return JSON.parse(fs.readFileSync(new URL('../strategy/mappa-conversazioni.json', import.meta.url), 'utf8')).pages || []; } catch { return []; } })();
const MAP_URL = {
  '/vendi-orologio/emilia-romagna/': '/vendi-orologio/emilia-romagna/',
  '/vendi-orologio/guida/dove-vendere-orologio-usato/': '/vendi-orologio/dove-vendere/',
  '/vendi-orologio/guida/quanto-vale-orologio-usato/': '/vendi-orologio/quanto-vale/',
  '/vendi-orologio/guida/vendere-orologio-ereditato/': '/vendi-orologio/orologio-ereditato/',
  '/vendi-orologio/guida/vendere-orologio-senza-scatola-garanzia/': '/vendi-orologio/senza-scatola-e-documenti/',
  '/vendi-orologio/guida/vendere-orologio-fermo-o-rotto/': '/vendi-orologio/orologio-fermo-o-da-revisionare/',
  '/vendi-orologio/guida/vendere-orologio-in-sicurezza/': '/vendi-orologio/pagamento-e-sicurezza/',
  '/vendi-orologio/guida/orologi-vintage/': '/vendi-orologio/orologi-vintage/',
  '/vendi-orologio/guida/vendere-da-lontano/': '/vendi-orologio/da-lontano/',
};
const words = (q) => new Set(q.toLowerCase().normalize('NFD').replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter((w) => w.length > 3));
const similar = (a, b) => { const A = words(a), B = words(b); let n = 0; for (const w of A) if (B.has(w)) n++; return n / Math.max(1, Math.min(A.size, B.size)) >= 0.6; };
// Frasi della mappa ancora da confermare con Salvatore: non si pubblicano.
const DA_CONFERMARE = /commission|pietre|diamant|proposta.*ritir|ritir.*proposta|rifiut/i;
function withMapFaqs(route, faqs, max = 12) {
  const src = MAPPA.find((p) => p.url === (MAP_URL[route] || route));
  const out = [...faqs];
  for (const f of src?.faqs || []) {
    if (out.length >= max) break;
    if (!f.q || !f.a || !f.q.trim().endsWith('?') || f.a.length < 70 || DA_CONFERMARE.test(f.q + ' ' + f.a)) continue;
    if (out.some((x) => similar(x.q, f.q))) continue;
    out.push({ q: f.q, a: f.a });
  }
  return out;
}

const IMG = {
  banco: '3462b80a02bb0c690611f865bcf09190',     // Salvatore alla prova di marcia, nessun marchio in vista
  tavolo: '50b9506a6dba33845dd4eb44b593e14c',    // Salvatore con un cliente, vassoio di orologi
  scrivania: '4f2c3f4cebf45e40d1f843402dc03637', // Salvatore alla scrivania con cofanetto
  tudor: 'a6d67d267c05974edaece44496807829',     // scatola Tudor
  movimento: '7d71adb8addc7258c551c15f2c3babe0', // movimento sotto la lente
  mano: '483758e92ebe8713bc8cb3a0c55d0fab',      // orologio tra le mani
  velluto: '1066336dcb7da535a943c4cd3be136d1',   // due GMT sul velluto
  datejustOro: '602ff814d63c349908b925027be0ca5a',
  speedmaster: 'bc6247f2327962e464e5dfc406dfa655',
  libro: '79d6020b97a9514ecb506ef5d618d19a',     // al polso, sul libro
};

/** Descrizioni delle foto (per chi non le vede e per Google Immagini). */
const ALT = {
  [IMG.banco]: 'Salvatore Agresta controlla la marcia di un orologio nel negozio di Orologi Famosi a Medicina (BO)',
  [IMG.tavolo]: 'Salvatore Agresta valuta gli orologi di un cliente al tavolo di Orologi Famosi',
  [IMG.scrivania]: 'Salvatore Agresta esamina un orologio alla sua scrivania, con la scatola originale',
  [IMG.tudor]: 'Salvatore Agresta apre la scatola originale di un Tudor',
  [IMG.movimento]: 'Il movimento di un cronografo d’epoca sotto la lente',
  [IMG.mano]: 'Un orologio subacqueo in acciaio tra le mani durante la valutazione',
  [IMG.velluto]: 'Due orologi GMT su un vassoio di velluto da Orologi Famosi',
  [IMG.datejustOro]: 'Rolex Datejust 1601/8 in oro giallo del 1978 del catalogo Orologi Famosi',
  [IMG.speedmaster]: 'Omega Speedmaster Professional Moonwatch 145.0022 del 1990 acquistato da Orologi Famosi',
  [IMG.libro]: 'Un cronografo in oro al polso, sopra un libro di orologeria',
};
const G = '/vendi-orologio/guida/';
const R = {
  guide: G,
  blackBay: G + 'valutare-tudor-black-bay/',
  santos: G + 'valutare-cartier-santos/',
  submariner: G + 'valutare-rolex-submariner/',
  gmt: G + 'valutare-rolex-gmt-master-ii/',
  dove: `${G}dove-vendere-orologio-usato/`,
  valore: `${G}quanto-vale-orologio-usato/`,
  corredo: `${G}vendere-orologio-senza-scatola-garanzia/`,
  eredita: `${G}vendere-orologio-ereditato/`,
  sicuro: `${G}vendere-orologio-in-sicurezza/`,
  foto: `${G}foto-orologio-per-valutazione/`,
  fermo: `${G}vendere-orologio-fermo-o-rotto/`,
  vintage: `${G}orologi-vintage/`,
  lontano: `${G}vendere-da-lontano/`,
  identifica: `${G}riconoscere-modello-referenza-orologio/`,
  collezione: `${G}vendere-collezione-orologi/`,
  permuta: `${G}vendere-o-permutare-orologio/`,
  oro: `${G}vendere-orologio-oro/`,
  datejust: `${G}valutare-rolex-datejust/`,
  speedmaster: `${G}valutare-omega-speedmaster/`,
  regione: '/vendi-orologio/emilia-romagna/',
  marchi: '/vendi-orologio/marchi/',
  rolex: '/vendi-rolex/', omega: '/vendi-omega/', cartier: '/vendi-cartier/',
  salvatore: '/vendi-orologio/salvatore-agresta/', richiesta: '/vendi-orologio/richiesta/',
};

const card = {
  blackBay: { href: R.blackBay, t: 'Valutare un Tudor Black Bay', d: 'Confronta 54, 58, Heritage, GMT e Chrono con le foto di sei esemplari.' },
  santos: { href: R.santos, t: 'Valutare un Cartier Santos', d: 'Galbée e Santos 100 a confronto per misura, materiale e movimento.' },
  submariner: { href: R.submariner, t: 'Valutare un Rolex Submariner', d: 'Sei referenze a confronto, dal 16800 al 126610LN.' },
  gmt: { href: R.gmt, t: 'Valutare un GMT-Master II', d: 'Dal 16710 al 126720VTNR, con le foto dei nostri acquisti.' },
  archivio: { href: ARCHIVE_ROUTE, t: 'Gli orologi che abbiamo acquistato', d: 'Foto, referenze e schede originali, da sfogliare per marchio.' },
  dove: { href: R.dove, t: 'Dove vendere un orologio usato', d: 'Piattaforme, annunci, compro oro, negozio: pro e contro di ogni strada.' },
  valore: { href: R.valore, t: 'Quanto vale il mio orologio', d: 'Da cosa dipende il prezzo e perché le stime online ingannano.' },
  corredo: { href: R.corredo, t: 'Senza scatola o garanzia', d: 'Si vende lo stesso: cosa cambia e cosa preparare.' },
  eredita: { href: R.eredita, t: 'Un orologio ereditato', d: 'Capire cosa hai in mano prima di decidere, anche tra più eredi.' },
  sicuro: { href: R.sicuro, t: 'Vendere senza rischi', d: 'Pagamenti, appuntamenti, truffe: come proteggersi.' },
  foto: { href: R.foto, t: 'Le foto per la valutazione', d: 'Quali scatti servono e come farli con il telefono.' },
  vintage: { href: R.vintage, t: 'Orologi vintage', d: 'Cosa conta in un orologio d’epoca e cosa non toccare.' },
  fermo: { href: R.fermo, t: 'Orologio fermo o da revisionare', d: 'Si può proporre anche se non funziona.' },
  lontano: { href: R.lontano, t: 'Vendere a distanza con ritiro in Italia', d: 'Primo esame da tutta Italia e ritiro concordato con corriere specializzato.' },
  identifica: { href: R.identifica, t: 'Che orologio ho?', d: 'Cerca una referenza e confronta il tuo quadrante con le foto dei nostri acquisti.' },
  collezione: { href: R.collezione, t: 'Vendere più orologi', d: 'Come preparare una collezione o un gruppo di orologi di famiglia.' },
  permuta: { href: R.permuta, t: 'Vendita o permuta?', d: 'Come confrontare l’offerta, il conguaglio e il prezzo del prossimo orologio.' },
  oro: { href: R.oro, t: 'Vendere un orologio d’oro', d: 'Quando contano marca, referenza e condizioni oltre al metallo.' },
  datejust: { href: R.datejust, t: 'Valutare un Rolex Datejust', d: 'Sei esemplari dal catalogo per capire cosa cambia fra referenza, materiali e corredo.' },
  speedmaster: { href: R.speedmaster, t: 'Vendere un Omega Speedmaster', d: 'Moonwatch e Reduced: tre esemplari acquistati e le foto che servono.' },
  regione: { href: R.regione, t: 'Da tutta l’Emilia-Romagna', d: 'Da Piacenza a Rimini: come si fa, provincia per provincia.' },
  marchi: { href: R.marchi, t: 'Tutti i marchi', d: 'Da Rolex a Patek Philippe: cosa valutiamo e cosa conta.' },
  salvatore: { href: R.salvatore, t: 'Chi è Salvatore Agresta', d: 'Chi guarda il tuo orologio e come lavora.' },
};

const FATTI = 'Orologi Famosi di Salvatore Agresta, negozio a Medicina (BO) e sede riservata a Bologna su appuntamento';

// ------------------------------------------------------------------ guide

const guide = [
  {
    slug: 'black-bay', route: R.blackBay, link: 'GuidaBlackBay', hero: IMG.tudor, published: '2026-12-28',
    title: 'Valutazione Tudor Black Bay usato | 54, 58, GMT e Chrono',
    description: 'Vuoi vendere un Tudor Black Bay? Confronta sei esemplari acquistati, dal 54 al 58 GMT. Invia una foto per una prima valutazione gratuita con Salvatore.',
    crumb: 'Tudor Black Bay', about: ['Tudor Black Bay 58', 'Tudor Black Bay 54', 'Valutazione Tudor usato'],
    data: {
      kicker: 'Tudor Black Bay', kickerSub: 'Sei orologi acquistati',
      h1: 'Come valutare il tuo Tudor Black Bay',
      lead: 'Sulla garanzia leggi 79030N oppure 79000N? Cambia una sola cifra. Nel nostro archivio il primo è un Black Bay 58 da 39 mm, il secondo un 54 da 37 mm.',
      brief: 'Parti dal codice sulla garanzia e confronta le foto qui sotto. Per una prima valutazione gratuita manda a Salvatore il quadrante e la chiusura del bracciale. Se hai un secondo cinturino o le maglie tolte per adattarlo al polso, includili nella foto.',
      brand: 'Tudor', model: 'Black Bay', requestMode: 'foto', requestLabel: 'Valuta il tuo Black Bay',
      chatPrompt: 'Buongiorno Salvatore, vorrei vendere il mio Tudor Black Bay. Posso mandarti una foto per capire quale versione ho?',
      examples: [
        ...referenceExamples('Tudor', 'Black Bay', [109]),
        ...referenceExamples('Tudor', 'Black Bay 58', [108]),
        ...referenceExamples('Tudor', 'Black Bay', [120]),
        ...referenceExamples('Tudor', 'Black Bay GMT', [196,224]),
        ...referenceExamples('Tudor', 'Black Bay', [150]),
      ],
      sections: [
        { id: 'misure', nav: '54, 58 e Heritage', h: 'Dal Black Bay 54 all’Heritage da 41 mm',
          p: ['Se confronti fotografie scattate a distanze diverse, il 54 e il 58 possono sembrare grandi uguali. Usa come riferimento la misura della cassa riportata sulla scheda e controlla il codice completo sui tuoi documenti.'],
          list: [
            { b: '79000N · Black Bay 54', t: 'Il nostro esemplare del 2024 misura 37 mm. Per documentare eventuali segni sul bordo della cassa, fotografalo anche di profilo.' },
            { b: '79030N · Black Bay 58', t: 'Il 58 nero del 2025 misura 39 mm. Se lo indossi su un cinturino diverso, fai vedere anche il bracciale che hai conservato.' },
            { b: '79220R · Heritage', t: 'L’esemplare del 2014 misura 41 mm e ha la lunetta rossa. Una foto frontale a fuoco permette di leggere le scritte nella parte bassa del quadrante.' },
          ] },
        { id: 'funzioni', nav: 'GMT e Chrono', h: 'Due GMT di taglia diversa e un cronografo',
          p: ['Il Black Bay GMT 79830RB del 2024 misura 41 mm. Il 58 GMT 7939G1A0NRU del 2025 ne misura 39. Inquadra tutta la scala delle 24 ore e la lancetta aggiuntiva. Se il codice sulla garanzia ha un suffisso, riportalo per intero nel campo Referenza.',
              'Il Chrono 79350 del 2019 ha due pulsanti accanto alla corona. Se il cronografo si ferma o non torna a zero, descrivi quello che hai osservato. Puoi chiedere una valutazione anche prima di decidere se farlo revisionare.'] },
        { id: 'vendita', nav: 'La proposta', h: 'Quanto può valere il tuo esemplare?',
          p: ['Per confrontare due offerte verifica che si riferiscano alla stessa versione, con gli stessi accessori. Salvatore controlla di persona cassa, bracciale, movimento e corredo prima di formulare la proposta. Puoi incontrarlo a Medicina o a Bologna su appuntamento.'],
          list: [{ b: 'Guarda gli altri Tudor acquistati', href: archiveBrandRoute('Tudor'), t: 'Cerca per modello o referenza anche tra Royal, Pelagos e altri Black Bay.' }] },
      ],
      related: [card.corredo, card.valore, card.lontano], ctaH: 'Hai un Black Bay senza garanzia?',
      ctaP: 'Mandaci una foto frontale e una della chiusura. Se hai dubbi sul modello lascia vuota la referenza.',
    },
  },
  {
    slug: 'santos', route: R.santos, link: 'GuidaSantos', hero: IMG.banco, published: '2026-12-28',
    title: 'Valutazione Cartier Santos usato | Galbée e Santos 100',
    description: 'Sei Cartier Santos acquistati da Orologi Famosi. Confronta misure, referenze e movimento del tuo Galbée o Santos 100 e richiedi una valutazione gratuita.',
    crumb: 'Cartier Santos', about: ['Cartier Santos Galbée', 'Cartier Santos 100', 'Vendere Cartier usato'],
    data: {
      kicker: 'Cartier Santos', kickerSub: 'Galbée e Santos 100',
      h1: 'Quanto vale il tuo Cartier Santos?',
      lead: 'Due Santos Galbée possono avere le stesse dimensioni e movimenti diversi. Se vuoi vendere il tuo, una foto del quadrante e una del fondello aiutano Salvatore a riconoscere la versione.',
      brief: 'Cerca la referenza sui documenti e fotografa le incisioni visibili sul retro senza aprire la cassa. Per la valutazione sono utili anche la misura del bracciale, le maglie in più e le ricevute degli interventi.',
      brand: 'Cartier', model: 'Santos', requestMode: 'foto', requestLabel: 'Valuta il tuo Santos',
      chatPrompt: 'Buongiorno Salvatore, vorrei una valutazione del mio Cartier Santos. Posso mandarti le foto del quadrante e del fondello?',
      examples: [
        ...referenceExamples('Cartier','Santos',[158,141,62,168]),
        ...referenceExamples('Cartier','Santos 100',[81,52]),
      ],
      sections: [
        { id: 'galbee', nav: 'Galbée', h: 'Galbée al quarzo o automatico?',
          p: ['Nel nostro archivio ci sono due coppie di Galbée con misure uguali. Il confronto aiuta a capire perché una fotografia al polso, da sola, può lasciare dubbi.'],
          list: [
            { b: '24 × 35 mm · 1565 e 2423', t: 'Il 1565 del 2005 è al quarzo. Il 2423 del 2015 è automatico. Entrambi sono in acciaio. Se l’orologio è fermo, indica da quanto tempo e allega una foto dell’ultima ricevuta di assistenza, se disponibile.' },
            { b: '29 × 41 mm · 1566 e 2319', t: 'Il 1566 del 2001 è in acciaio e oro con movimento al quarzo. Il 2319 del 2005 è in acciaio e automatico. Fotografa lunetta e bracciale alla luce naturale per distinguere bene i materiali.' },
          ] },
        { id: 'cento', nav: 'Santos 100', h: 'Santos 100 medio o XL?',
          p: ['Le schede riportano 36 × 44 mm per il 2878 del 2012 e 38 × 50 mm per il 2656 del 2005. Se la tua garanzia riporta solo il nome della collezione, manda una foto del retro e della chiusura. Specifica se hai cambiato cinturino e se conservi la fibbia Cartier.'] },
        { id: 'bracciale', nav: 'Bracciale e corredo', h: 'Che cosa portare alla valutazione',
          p: ['Disponi su un piano l’orologio, le maglie sciolte e gli eventuali ricambi. Una foto d’insieme mostra cosa accompagna il Santos. Salvatore verifica poi dal vivo il gioco del bracciale, la chiusura e le condizioni delle superfici prima di proporti l’acquisto.'],
          list: [{ b: 'Altre versioni Cartier', href: archiveBrandRoute('Cartier'), t: 'Sfoglia il catalogo storico e confronta le fotografie anche se hai un Tank o un altro modello.' }] },
      ],
      related: [card.foto, card.eredita, card.corredo, card.lontano],
      ctaH: 'Non sai quale Santos hai?', ctaP: 'Invia le fotografie per un primo esame gratuito. Puoi farlo anche se non hai più la scatola o la garanzia.',
    },
  },
  {
    slug: 'submariner', route: R.submariner, link: 'GuidaSubmariner', hero: IMG.mano, published: '2026-12-28',
    title: 'Valutazione Rolex Submariner usato | Date e No Date',
    description: 'Confronta sei Rolex Submariner acquistati da Salvatore. Dal 16800 al 124060, scegli la tua referenza o invia una foto per una prima valutazione gratuita.',
    crumb: 'Rolex Submariner', about: ['Valutazione Rolex Submariner', 'Submariner Date', 'Submariner No Date'],
    data: {
      kicker: 'Rolex Submariner', kickerSub: 'Date e No Date',
      h1: 'Quanto vale il tuo Rolex Submariner?',
      lead: 'Guarda a ore tre. Se c’è la finestrella della data, parti dai modelli Date. Se vedi un indice, confronta i No Date. Una foto del quadrante basta per iniziare.',
      brief: 'Per valutare il tuo Submariner, Salvatore verifica la referenza, lo stato della cassa e del bracciale e quali parti sono state sostituite. Se hai le ricevute delle revisioni, fotografale insieme alla garanzia.',
      brand: 'Rolex', model: 'Submariner', requestMode: 'foto', requestLabel: 'Valuta il tuo Submariner',
      chatPrompt: 'Buongiorno Salvatore, vorrei vendere il mio Rolex Submariner. Posso mandarti una foto per una prima valutazione?',
      examples: referenceExamples('Rolex','Submariner',[46,113,201,50,76,237]),
      sections: [
        { id: 'data', nav: 'Date o No Date', h: 'Due Submariner senza data, due misure diverse',
          p: ['Il 114060 del 2017 e il 124060 del 2025 in archivio hanno entrambi il quadrante senza data. Le schede riportano rispettivamente 40 e 41 mm. In una foto al polso quel millimetro è difficile da distinguere. Se hai la garanzia, cerca il codice del modello e confrontalo con le due schede.'] },
        { id: 'date', nav: 'Le varianti Date', h: 'Dal 16800 alle versioni con lunetta verde',
          list: [
            { b: '16800 del 1983', t: 'Per un esemplare di questa età sono utili una foto ravvicinata degli indici e le ricevute di assistenza. Se hai conservato i componenti sostituiti, segnalalo.' },
            { b: '16610LV e 116610LV', t: 'Guarda insieme lunetta e quadrante. Nel primo esempio la lunetta verde incornicia un quadrante nero. Nel secondo, detto Hulk, anche il quadrante è verde. Scatta la foto in luce diffusa per evitare che i riflessi nascondano il colore.' },
            { b: '126610LN', t: 'Il nostro esemplare del 2026 ha cassa da 41 mm. Aggiungi una foto della chiusura aperta e delle eventuali maglie rimosse.' },
          ] },
        { id: 'proposta', nav: 'La proposta', h: 'Come arriviamo alla proposta di acquisto',
          p: ['Due orologi con la stessa referenza possono presentare usura e corredi diversi. Dopo il primo esame gratuito dalle foto, Salvatore controlla l’orologio dal vivo a Medicina o a Bologna su appuntamento. Se accetti la proposta, il pagamento avviene con bonifico immediato.'],
          list: [{ b: 'Tutti i Rolex acquistati', href: archiveBrandRoute('Rolex'), t: 'Cerca anche le varianti non presenti nella selezione.' }] },
      ],
      related: [card.gmt, card.datejust, card.vintage, card.lontano],
      ctaH: 'Non trovi il tuo Submariner?', ctaP: 'Mandaci il quadrante e la chiusura. Puoi cominciare anche senza la referenza o la scatola.',
    },
  },
  {
    slug: 'gmt', route: R.gmt, link: 'GuidaGmt', hero: IMG.velluto, published: '2026-12-28',
    title: 'Valutazione Rolex GMT-Master II usato | Pepsi e Batman',
    description: 'Quale GMT-Master II hai? Confronta foto e referenze di sei Rolex acquistati, dal 16710 al 126720VTNR. Chiedi una valutazione gratuita a Salvatore.',
    crumb: 'Rolex GMT-Master II', about: ['Rolex GMT-Master II', 'GMT Pepsi', 'GMT Batman'],
    data: {
      kicker: 'Rolex GMT-Master II', kickerSub: 'Referenze e lunette',
      h1: 'Vendere un Rolex GMT-Master II',
      lead: 'Hai un Pepsi o un Batman? Lo stesso soprannome può indicare più referenze. Confronta il tuo GMT con quelli acquistati da Salvatore o mandagli una foto per una prima valutazione gratuita.',
      brief: 'Fotografa la lunetta intera, la corona e il bracciale. Se hai la garanzia, cerca la referenza completa di lettere. Per esempio, 116710BLNR e 126710BLNR si distinguono già nella seconda cifra.',
      brand: 'Rolex', model: 'GMT-Master II', requestMode: 'foto', requestLabel: 'Valuta il tuo GMT',
      chatPrompt: 'Buongiorno Salvatore, vorrei una valutazione del mio Rolex GMT-Master II. Posso inviarti le foto?',
      examples: referenceExamples('Rolex','GMT-Master II',[68,27,239,69,174,45]),
      sections: [
        { id: 'lunetta', nav: 'Colore e codice', h: 'Quale GMT hai al polso?',
          list: [
            { b: 'Rosso e blu · Pepsi', t: 'Confronta il 16710 del 2006 con il 126710BLRO del 2023. Il colore da solo lascia aperte entrambe le possibilità. Se la lunetta è stata cambiata, indica quando e se hai ancora la precedente.' },
            { b: 'Blu e nero · BLNR', t: 'Nel nostro archivio trovi un 116710BLNR del 2013 e un 126710BLNR del 2024. Oltre alla garanzia, fotografa le maglie e la chiusura. Il bracciale può essere cambiato nel tempo.' },
            { b: 'Nero · 116710LN', t: 'Nella scheda del 2009 trovi un esempio con corredo. Anche se hai solo l’orologio, puoi iniziare dalla foto del quadrante.' },
            { b: 'Verde e nero · 126720VTNR', t: 'La corona è a sinistra. Per mostrare correttamente il lato della cassa, usa la fotocamera posteriore e tieni il dodici in alto.' },
          ] },
        { id: 'controllo', nav: 'Controllo dal vivo', h: 'Cosa resta da verificare dopo le foto?',
          p: ['Salvatore esamina il movimento, la regolazione delle lancette e le condizioni del bracciale. Porta anche le maglie sciolte e i documenti delle revisioni. La proposta di acquisto arriva dopo la verifica di persona.'],
          list: [{ b: 'Valutazione a Bologna o a Medicina', href: R.rolex, t: 'Scegli come contattare Salvatore e concorda la visita.' }] },
      ],
      related: [card.submariner, card.datejust, card.corredo, card.lontano],
      ctaH: 'Vuoi proporre il tuo GMT?', ctaP: 'Invia una foto del quadrante. Se non conosci la referenza, lascia il campo vuoto.',
    },
  },
  {
    slug: 'dove', route: R.dove, link: 'GuidaDove', hero: IMG.tavolo,
    title: 'Dove vendere un orologio di lusso usato: le strade a confronto | Orologi Famosi',
    description: 'Chrono24, annunci tra privati, compro oro, boutique o un negozio specializzato: come funziona ogni strada, quanto ci vuole, quali rischi. Con il parere di chi compra orologi ogni giorno.',
    crumb: 'Dove vendere un orologio usato', about: ['vendita orologi usati', 'Chrono24', 'compro oro', 'orologi di lusso'],
    data: {
      kicker: 'Guida', kickerSub: 'dove vendere un orologio usato',
      h1: 'Dove vendere un orologio di lusso usato',
      lead: 'Le strade sono cinque e nessuna è giusta per tutti. Le mettiamo una accanto all’altra, con quello che ci raccontano ogni settimana le persone che arrivano da noi dopo averle provate.',
      brief: 'Se vuoi il prezzo più alto e hai tempo e pazienza, puoi vendere da solo su una piattaforma o con un annuncio. Se vuoi sapere quanto vale davvero, essere pagato subito e non trattare con sconosciuti, conviene un negozio specializzato che guarda l’orologio di persona.',
      points: [
        'Piattaforme come Chrono24: buona visibilità, ma commissioni, spedizione e attesa sono a carico tuo.',
        'Annunci tra privati: nessuna commissione, ma il rischio di truffe è reale.',
        'Compro oro e boutique raramente sono la strada giusta per un orologio da collezione.',
        'Da noi: valutazione gratuita, proposta dopo averlo visto dal vivo, pagamento immediato con bonifico.',
      ],
      sections: [
        { id: 'confronto', nav: 'Le cinque strade', h: 'Le cinque strade, una accanto all’altra',
          p: ['Il confronto vale per un orologio di fascia alta, dai Rolex e Omega in su. Per un orologio d’acciaio di largo consumo i conti cambiano, ma la logica resta la stessa.'],
          table: { head: ['Strada', 'Chi stabilisce il prezzo', 'Quando incassi', 'A cosa fare attenzione'], rows: [
            { k: 'Piattaforma online (es. Chrono24)', v: ['Tu, confrontandoti con gli annunci', 'Quando qualcuno compra: a volte giorni, spesso settimane', 'Commissioni sul venduto, spedizione assicurata, foto e descrizione a tuo carico'] },
            { k: 'Annuncio tra privati (Subito, forum, social)', v: ['Tu, trattando con chi risponde', 'All’incontro, se va a buon fine', 'Bonifici falsi, assegni scoperti, appuntamenti con sconosciuti, molte perdite di tempo'] },
            { k: 'Compro oro', v: ['Chi compra, spesso a peso del metallo', 'Subito', 'Un orologio d’acciaio o da collezione vale per quello che è, non per il metallo'] },
            { k: 'Boutique o concessionario del marchio', v: ['Il negozio, solo come permuta', 'Non incassi: scali dal prezzo di un nuovo', 'Di norma le boutique ufficiali non comprano l’usato dai privati'] },
            { cls: 'us', k: 'Negozio specializzato (come Orologi Famosi)', v: ['Un esperto che vede l’orologio dal vivo', 'Subito, al momento della vendita, con bonifico', 'Il negozio deve rivedere e rivendere: la proposta tiene conto di questo'] },
          ] },
          note: 'Le condizioni delle piattaforme cambiano: verifica commissioni e tempi sul loro sito prima di decidere.' },
        { id: 'piattaforme', nav: 'Chrono24 e piattaforme', h: 'Chrono24 e le piattaforme online',
          p: ['Sono il posto dove si incontrano più compratori, e per questo i prezzi esposti sembrano alti. Ma quelli sono prezzi richiesti, spesso da commercianti, non prezzi incassati da un privato.',
            'Da privato devi fotografare bene l’orologio, scrivere una scheda corretta, rispondere alle domande, spedire con un’assicurazione adeguata e aspettare. Paghi una commissione sul venduto. Se l’orologio torna indietro perché il compratore contesta qualcosa, il tempo si allunga ancora.',
            'Ha senso se conosci bene il tuo orologio, hai pazienza e non hai fretta di incassare.'] },
        { id: 'privati', nav: 'Annunci tra privati', h: 'Vendere a un privato con un annuncio',
          p: ['È la strada che sulla carta lascia più margine, perché non c’è nessuno in mezzo. In pratica è quella che ci preoccupa di più: chi chiede di vedere un orologio da migliaia di euro sa che hai in mano qualcosa di prezioso, e tu non sai chi è.',
            'Le truffe più comuni sono le ricevute di bonifico false, gli assegni circolari contraffatti e le persone che vogliono provarlo al polso “solo un attimo”. Se scegli questa strada, incontrati in banca e consegna solo a soldi accreditati. Ne parliamo meglio nella guida su come vendere senza rischi.'] },
        { id: 'compro-oro', nav: 'Compro oro e boutique', h: 'Compro oro e boutique: perché di solito non convengono',
          p: ['Molti compro oro guardano soprattutto il metallo. Per un orologio in oro può sembrare un buon prezzo, ma un Rolex, un Patek Philippe o un Cartier valgono molto più del loro peso, per marchio, modello, storia e richiesta.',
            'Le boutique ufficiali di norma non comprano orologi usati dai privati. Alcuni rivenditori accettano una permuta, ma solo se compri un nuovo orologio da loro: non incassi niente e il valore dell’usato lo decidono loro.'] },
        { id: 'negozio', nav: 'Il negozio specializzato', h: 'Il negozio specializzato: come lavoriamo noi',
          p: ['Un negozio che compra orologi ogni giorno ti dà due cose che le altre strade non danno: qualcuno che sa riconoscere quello che hai in mano, e un pagamento immediato senza rischi.',
            'Da Orologi Famosi si comincia da casa: ci mandi qualche foto e i dati con la scheda o su WhatsApp, facciamo un primo esame a distanza e ti rispondiamo. Se l’orologio ci interessa ti diamo appuntamento nel negozio di Medicina (BO) o nella sede riservata di Bologna. Lì Salvatore lo vede dal vivo e ti fa la proposta. Se accetti, ti paghiamo subito con bonifico sul conto che scegli. Se non accetti, te ne vai con il tuo orologio e senza aver speso nulla.',
            'Siamo onesti su un punto: la nostra proposta non sarà mai il prezzo che vedi esposto in vetrina o negli annunci dei commercianti, perché quell’orologio dobbiamo controllarlo, a volte revisionarlo, garantirlo e rivenderlo. In cambio non devi cercare un compratore, non aspetti e non corri rischi.'],
          list: [
            { b: 'Valutazione', t: 'Gratuita e senza impegno, fatta di persona da Salvatore.' },
            { b: 'Primo esame', t: 'A distanza, su foto e dati, da tutta Italia.' },
            { b: 'Proposta', t: 'Solo dopo aver visto l’orologio dal vivo, a Medicina (BO) o a Bologna.' },
            { b: 'Pagamento', t: 'Immediato, con bonifico tracciabile sul tuo conto.' },
            { b: 'Se sei lontano', t: 'Il ritiro lo organizziamo noi con un corriere specializzato nel trasporto di valori, gratis per te.' },
          ] },
        { id: 'scegliere', nav: 'Come scegliere', h: 'Come scegliere in base alla tua situazione',
          list: [
            { b: 'Hai fretta di incassare', t: 'Negozio specializzato: proposta e pagamento nello stesso incontro.' },
            { b: 'Non sai bene cosa hai', t: 'Prima fallo vedere a un esperto. Anche se poi decidi di venderlo altrove, saprai quanto vale.' },
            { b: 'Vuoi il massimo e hai tempo', t: 'Piattaforma online, mettendo in conto commissioni, spedizione e attesa.' },
            { b: 'Non vuoi incontrare sconosciuti', t: 'Evita gli annunci tra privati.' },
            { b: 'È un orologio ereditato o di famiglia', t: 'Una valutazione di persona evita di svenderlo o di sopravvalutarlo.' },
          ] },
      ],
      faqs: [
        { q: 'Conviene vendere un orologio su Chrono24 o a un negozio?', a: 'Dipende da cosa conta di più per te. Su Chrono24 puoi chiedere di più, ma paghi una commissione, gestisci foto, spedizione e trattative e aspetti un compratore. In un negozio specializzato come il nostro la proposta tiene conto della rivendita, ma incassi subito con bonifico e senza rischi. Molti fanno valutare l’orologio da noi prima di decidere: la valutazione è gratuita.' },
        { q: 'Dove vendere un Rolex usato in Emilia-Romagna?', a: 'Puoi proporlo a Orologi Famosi, con il negozio a Medicina (BO) e una sede riservata a Bologna. Si comincia online con le foto; la verifica e la proposta si fanno dal vivo. Da più lontano, il ritiro con corriere specializzato è gratuito.' },
        { q: 'I compro oro pagano bene gli orologi?', a: 'Per un orologio di marca di solito no, perché molti guardano soprattutto il metallo. Un Rolex, un Omega o un Cartier valgono per modello, condizioni e richiesta di mercato, non per il peso. Prima di venderlo a peso, fallo valutare da chi tratta orologi.' },
        { q: 'Le boutique Rolex comprano orologi usati?', a: 'Di norma le boutique ufficiali non comprano orologi usati dai privati. Alcuni rivenditori accettano una permuta sull’acquisto di un nuovo, ma non ti pagano: scalano il valore dal prezzo. Per vendere e incassare serve un negozio che compra usato.' },
        { q: 'Quanto ci vuole per vendere un orologio a un negozio?', a: 'Da noi il primo esame si fa a distanza appena ci mandi foto e dati. Se l’orologio ci interessa fissiamo un appuntamento a Medicina (BO) o a Bologna: la proposta arriva in quell’incontro e, se accetti, ti paghiamo subito.' },
        { q: 'È sicuro vendere un orologio a un privato?', a: 'Si può fare, ma con molte precauzioni: incontro in banca, consegna solo a pagamento accreditato, mai fidarsi di una ricevuta di bonifico mostrata sul telefono. Le truffe sugli orologi sono frequenti proprio perché il valore è alto e l’oggetto è piccolo.' },
      ],
      related: [card.valore, card.permuta, card.oro, card.lontano],
      ctaH: 'Prima di decidere, fallo vedere a noi',
      ctaP: 'La valutazione è gratuita e non ti obbliga a niente. Mandaci qualche foto: ti rispondiamo noi, poi decidi tu dove venderlo.',
    },
  },
  {
    slug: 'valore', route: R.valore, link: 'GuidaValore', hero: IMG.banco, modified: '2026-12-28',
    title: 'Quanto vale il mio orologio usato? Da cosa dipende il prezzo | Orologi Famosi',
    description: 'Referenza, condizioni, corredo, revisioni, mercato: cosa decide il valore di un orologio usato e perché le quotazioni online non bastano. Valutazione gratuita a Medicina (BO) e Bologna.',
    crumb: 'Quanto vale il mio orologio', about: ['valutazione orologi usati', 'quotazioni orologi', 'prezzo orologio usato'],
    data: {
      kicker: 'Guida', kickerSub: 'quanto vale un orologio usato',
      h1: 'Quanto vale il mio orologio usato?',
      lead: 'Parti dalla referenza e confronta esemplari con lo stesso quadrante, bracciale e corredo. Qui trovi tre casi reali. Se vuoi vendere il tuo, Salvatore può fare un primo esame gratuito dalle foto.',
      brief: 'Il valore di un orologio usato dipende soprattutto da referenza e anno, condizioni di cassa, quadrante e movimento, originalità dei pezzi, corredo e richiesta del mercato per quel modello. Due orologi con lo stesso nome possono valere in modo molto diverso: per questo la cifra seria arriva solo dopo averlo visto dal vivo.',
      requestMode: 'foto', requestLabel: 'Chiedi la valutazione gratuita',
      points: ['Le quotazioni online sono prezzi richiesti, non prezzi incassati.', 'Scatola e garanzia aiutano, ma non sono indispensabili.', 'Non far lucidare né revisionare l’orologio prima della valutazione.'],
      sections: [
        { id: 'fattori', nav: 'Cosa decide il valore', h: 'Cosa decide il valore',
          list: [
            { b: 'Referenza e anno', t: 'Lo stesso modello cambia di generazione in generazione: materiali, calibro, dettagli del quadrante. La referenza è il punto di partenza di ogni valutazione.' },
            { b: 'Condizioni della cassa', t: 'Graffi e segni d’uso si mettono in conto. Conta di più quanto la cassa è stata lucidata: una lucidatura pesante cambia le linee e toglie valore.' },
            { b: 'Quadrante e lancette', t: 'Originali, coerenti con l’anno, senza restauri: sui vintage fanno gran parte della differenza.' },
            { b: 'Movimento e revisioni', t: 'Un orologio che funziona bene e una revisione documentata sono elementi a favore.' },
            { b: 'Originalità dei pezzi', t: 'Corona, vetro, lunetta, bracciale: pezzi sostituiti con ricambi non originali pesano.' },
            { b: 'Corredo', t: 'Scatola, garanzia, fatture, maglie del bracciale. Aiutano a ricostruire la storia dell’orologio.' },
            { b: 'Mercato', t: 'Alcuni modelli sono molto richiesti, altri meno. La domanda cambia nel tempo e la proposta tiene conto di quella di oggi.' },
          ] },
        { id: 'quotazioni', nav: 'Le quotazioni online', h: 'Perché le quotazioni online ingannano',
          p: ['Su internet trovi listini e annunci con cifre precise. Sono quasi sempre prezzi richiesti da commercianti, che includono revisione, garanzia e margine. Non sono quello che un privato incassa.',
            'Le stime automatiche, poi, non vedono l’orologio: non sanno se la cassa è stata lucidata, se il quadrante è originale, se il bracciale è allungato o se il movimento ha bisogno di una revisione. Per questo sul nostro sito non trovi un calcolatore: preferiamo dirti una cifra vera dopo averlo visto, piuttosto che una cifra bella che poi non regge.'] },
        { id: 'offerte', nav: 'Confrontare le offerte', h: 'Prezzo in vetrina, prezzo effettivo e offerta di acquisto',
          list: [
            { b: 'Prezzo in vetrina', t: 'È la cifra richiesta da chi vende. Controlla se l’annuncio riguarda la stessa referenza e lo stesso corredo.' },
            { b: 'Prezzo effettivo', t: 'Quando è documentato, mostra quanto è stato pagato in una vendita specifica. Data, condizioni e configurazione determinano se è un confronto utile.' },
            { b: 'Offerta di acquisto', t: 'È quanto ti propone un operatore per il tuo esemplare. Chiedi l’importo netto, quali verifiche restano da fare e quando riceveresti il pagamento.' },
          ] },
        { id: 'come', nav: 'Come lo valutiamo', h: 'Come lo valutiamo noi',
          p: ['Si comincia a distanza: ci mandi marca, modello, se la conosci la referenza, qualche foto e quello che hai del corredo. Salvatore fa un primo esame e ti risponde, anche solo per dirti se l’orologio ci interessa.',
            'La proposta arriva dopo la verifica dal vivo, nel negozio di Medicina (BO) o nella sede riservata di Bologna. Guardiamo cassa, quadrante, movimento e documenti davanti a te e ti spieghiamo da cosa dipende la cifra. Puoi accettare, pensarci o rinunciare.'] },
        { id: 'acquisti', nav: 'Orologi acquistati', h: 'Tre orologi che abbiamo acquistato',
          p: ['Oro e bracciale d’epoca, revisione senza garanzia originale, maglie e chiusura: tre esemplari del nostro catalogo mostrano che cosa vale la pena documentare prima di proporre il tuo.'],
          list: [
            { b: 'Rolex Datejust 1601/8 del 1978', href: R.datejust + '#esame-1601-8', t: 'Oro giallo, bracciale Jubilee coevo e garanzia Rolex d’epoca. Guarda come leggere il corredo di un Datejust vintage.' },
            { b: 'Omega Speedmaster Reduced 175.0032 del 1998', href: R.omega + '#caso-valutazione', t: 'La scheda riporta scatola Omega e revisione ufficiale documentata. La garanzia originale manca.' },
            { b: 'Cartier Santos Galbée 2319', href: R.cartier + '#caso-valutazione', t: 'Automatico in acciaio con bracciale integrato. Ecco cosa mostrare se hai fatto accorciare il bracciale.' },
            { b: card.archivio.t, href: card.archivio.href, t: card.archivio.d },
          ] },
        { id: 'preparare', nav: 'Cosa preparare', h: 'Cosa preparare prima della valutazione',
          list: [
            { b: 'Foto', t: 'Quadrante dritto, cassa di lato, fondello, bracciale e chiusura, corredo. Nella guida sulle foto trovi come farle.' },
            { b: 'Documenti', t: 'Garanzia, fattura d’acquisto, ricevute delle revisioni, se li hai.' },
            { b: 'Pezzi', t: 'Maglie del bracciale tolte, cinturini originali, scatole.' },
            { b: 'Storia', t: 'Quando e dove è stato comprato, se è stato revisionato o riparato.' },
            { b: 'Cosa non fare', t: 'Non lucidarlo, non aprirlo, non farlo revisionare apposta: è meglio vederlo com’è.' },
          ] },
      ],
      faqs: [
        { q: 'Posso sapere quanto vale il mio orologio online?', a: 'Puoi avere un primo parere a distanza: ci mandi foto e dati e ti rispondiamo. La cifra vera arriva solo dopo averlo visto dal vivo, perché condizioni e originalità dei pezzi non si giudicano bene da una foto.' },
        { q: 'La valutazione di un orologio si paga?', a: 'Da noi no: la valutazione è gratuita e non ti obbliga a vendere, né a distanza né dal vivo.' },
        { q: 'Quanto perde di valore un orologio usato?', a: 'Dipende molto da marchio e modello. Alcuni orologi tengono bene il valore o lo aumentano, altri perdono parecchio appena usciti dal negozio. Contano anche condizioni e corredo. Non diamo percentuali generiche: guardiamo il tuo.' },
        { q: 'Un orologio con la scatola vale di più?', a: 'Di solito sì: scatola, garanzia e fatture aiutano a provare la storia dell’orologio e lo rendono più facile da rivendere. Ma si vende anche senza: lo diciamo nella valutazione.' },
        { q: 'Conviene revisionare l’orologio prima di venderlo?', a: 'In genere no. Una revisione costa e non sempre la ritrovi nel prezzo. Fallo vedere com’è: se serve una revisione lo mettiamo in conto noi.' },
        { q: 'Quanto vale un Rolex usato?', a: 'Dipende da referenza, anno, condizioni e corredo: due Submariner possono valere in modo molto diverso. Con le foto facciamo un primo confronto; la proposta definitiva arriva dopo averlo visto dal vivo.' },
        { q: 'Perché due negozi mi offrono cifre diverse per lo stesso orologio?', a: 'Possono valutare diversamente condizioni, costi di revisione, domanda e facilità di rivendita. Chiedi che cosa hanno verificato e confronta l’importo netto dopo l’esame dell’orologio.' },
        { q: 'Il prezzo di una scheda venduta indica quanto ha incassato il proprietario?', a: 'Il prezzo esposto su una scheda di catalogo descrive l’annuncio. Per sapere quanto è stato effettivamente pagato serve un dato di transazione. Per il tuo orologio conta la proposta formulata dopo la verifica.' },
      ],
      related: [card.foto, card.identifica, card.corredo, card.permuta],
      ctaH: 'Vuoi sapere quanto vale il tuo?',
      ctaP: 'Mandaci qualche foto con la scheda o su WhatsApp. Facciamo un primo esame a distanza e ti rispondiamo noi, senza impegno.',
    },
  },
  {
    slug: 'corredo', route: R.corredo, link: 'GuidaCorredo', hero: IMG.tudor,
    title: 'Vendere un orologio senza scatola o garanzia: si può? | Orologi Famosi',
    description: 'Sì, un orologio si vende anche senza scatola, garanzia o fattura. Cosa cambia nella valutazione, quali documenti aiutano e come dimostrarne la provenienza.',
    crumb: 'Senza scatola o garanzia', about: ['orologio senza garanzia', 'orologio senza scatola', 'documenti orologio'],
    data: {
      kicker: 'Guida', kickerSub: 'orologi senza scatola o documenti',
      h1: 'Vendere un orologio senza scatola o garanzia',
      lead: 'Le scatole si perdono nei traslochi, le garanzie finiscono in un cassetto che nessuno ritrova. Succede spesso, e non impedisce di vendere.',
      brief: 'Sì, si può vendere un orologio senza scatola, garanzia o fattura: si valuta anche solo l’orologio. Il corredo mancante entra nella valutazione, ma non la esclude. Dillo subito nella richiesta e porta quello che hai: ricevute di revisione, vecchie fatture, foto di quando lo indossavi.',
      points: ['La garanzia aiuta a provare la storia, ma l’orologio si verifica dal vivo.', 'Ogni documento conta, anche una ricevuta di revisione.', 'Vale anche per i vintage, che spesso il corredo non l’hanno più.'],
      sections: [
        { id: 'cosa-cambia', nav: 'Cosa cambia', h: 'Cosa cambia senza corredo',
          p: ['Scatola e garanzia rendono l’orologio più facile da rivendere, perché chi lo compra dopo vuole sapere da dove viene. Per questo, a parità di tutto il resto, un orologio completo vale di più.',
            'Quanto pesa la differenza dipende dal modello. Su un orologio moderno molto richiesto il corredo conta parecchio; su un vintage di cinquant’anni fa è normale che non ci sia, e contano di più originalità e condizioni.'] },
        { id: 'aiuta', nav: 'Cosa aiuta', h: 'Cosa aiuta al posto della garanzia',
          list: [
            { b: 'Fattura o scontrino', t: 'Anche vecchi o intestati a un familiare.' },
            { b: 'Ricevute di revisione', t: 'Di un centro assistenza o di un orologiaio, con la data.' },
            { b: 'Estratti d’archivio', t: 'Alcuni marchi li rilasciano su richiesta: utili per i pezzi importanti.' },
            { b: 'Foto e ricordi', t: 'Anche una foto di famiglia con l’orologio al polso racconta qualcosa.' },
            { b: 'Pezzi originali', t: 'Maglie del bracciale, cinturini, scatola esterna anche rovinata.' },
          ] },
        { id: 'provenienza', nav: 'La provenienza', h: 'La provenienza e la verifica',
          p: ['Chi compra un orologio deve essere sicuro che sia autentico e di provenienza lecita. Noi lo verifichiamo dal vivo, guardando l’orologio e parlando con te, e al momento dell’acquisto ti chiediamo un documento d’identità, come fa ogni operatore serio.',
            'Se l’orologio è di famiglia o ereditato va benissimo: raccontacelo nella richiesta.'] },
      ],
      faqs: [
        { q: 'Posso vendere un Rolex senza garanzia?', a: 'Sì. Si valuta anche solo l’orologio: l’assenza della garanzia entra nella valutazione ma non la esclude. Se hai fatture o ricevute di revisione, fotografale.' },
        { q: 'Quanto vale di meno un orologio senza scatola?', a: 'Dipende dal modello: su un orologio moderno molto richiesto la differenza si sente di più, su un vintage meno. Non diamo percentuali generiche: lo vediamo sul tuo.' },
        { q: 'Ho perso la garanzia, posso chiederne un duplicato?', a: 'Di norma i marchi non rilasciano duplicati della garanzia originale. Alcuni offrono estratti d’archivio o certificati a pagamento. Per vendere non è necessario: si valuta anche senza.' },
        { q: 'Comprate orologi senza documenti?', a: 'Sì, valutiamo anche orologi senza documenti. Al momento della vendita ti chiediamo un documento d’identità, e la verifica dell’orologio si fa dal vivo.' },
        { q: 'Un orologio ereditato senza documenti si può vendere?', a: 'Sì, è un caso frequente. Raccontaci la sua storia nella richiesta e porta quello che hai trovato insieme all’orologio.' },
      ],
      related: [card.eredita, card.valore, card.foto, card.sicuro],
    },
  },
  {
    slug: 'eredita', route: R.eredita, link: 'GuidaEredita', hero: IMG.libro, modified: '2026-12-28',
    title: 'Orologio ereditato | Come riconoscerlo e farlo valutare',
    description: 'Hai ereditato un orologio e non sai cosa valga? Come capirlo, cosa fare tra più eredi, come venderlo senza svenderlo. Valutazione gratuita di persona a Medicina (BO) e Bologna.',
    crumb: 'Un orologio ereditato', about: ['orologio ereditato', 'eredità', 'valutazione orologio'],
    data: {
      kicker: 'Guida', kickerSub: 'orologi ereditati e di famiglia',
      h1: 'Come valutare un orologio ereditato',
      requestMode: 'foto', requestLabel: 'Invia una foto a Salvatore',
      chatPrompt: 'Buongiorno Salvatore, ho ereditato un orologio e sto valutando se venderlo. Posso inviarti una foto?',
      lead: 'Se hai trovato un orologio di famiglia, fotografalo così com’è. Per un primo esame gratuito basta il quadrante. Puoi decidere con calma se venderlo.',
      brief: 'Se hai ereditato un orologio, il primo passo è farlo vedere a un esperto: un orologio di famiglia può valere molto più o molto meno di quanto si pensa. La valutazione da noi è gratuita e non ti obbliga a vendere, quindi può servire anche solo per dividere l’eredità o decidere se tenerlo.',
      points: ['Non farlo lucidare né riparare prima di farlo vedere.', 'Porta tutto quello che c’era con l’orologio: scatole, carte, ricevute.', 'Se gli eredi sono più di uno, una cifra sentita da un esperto aiuta a mettersi d’accordo.'],
      sections: [
        { id: 'capire', nav: 'Capire cosa hai', h: 'Capire cosa hai in mano',
          p: ['Il nome sul quadrante dice molto ma non tutto. Un orologio degli anni Sessanta o Settanta può essere un pezzo cercato dai collezionisti, oppure un modello comune; la differenza la fanno referenza, originalità e condizioni.',
            'Mandaci qualche foto: quadrante, cassa, fondello, eventuali carte. Ti diciamo che orologio è e se vale la pena vederlo dal vivo. Molte persone arrivano da noi convinte di avere un orologio senza valore, e scoprono il contrario; capita anche l’opposto.'] },
        { id: 'eredi', nav: 'Più eredi', h: 'Se gli eredi sono più di uno',
          p: ['Una valutazione fatta da chi compra orologi ogni giorno dà a tutti una cifra di riferimento. Potete venire insieme all’appuntamento, a Medicina (BO) o a Bologna, oppure delegare uno di voi.',
            'Se decidete di vendere, il pagamento è immediato con bonifico tracciabile, sul conto che indicate. Per le questioni ereditarie, come la dichiarazione di successione, fate riferimento al vostro notaio o commercialista.'] },
        { id: 'non-fare', nav: 'Cosa non fare', h: 'Cosa non fare prima della valutazione',
          list: [
            { b: 'Lucidarlo', t: 'Una lucidatura toglie materiale e può ridurre il valore, soprattutto su un vintage.' },
            { b: 'Aprirlo', t: 'Meglio lasciare il fondello chiuso: lo apriamo noi se serve.' },
            { b: 'Venderlo a peso', t: 'Un orologio di marca quasi sempre vale più del suo metallo.' },
            { b: 'Fidarsi di una stima online', t: 'Senza vederlo nessuno può dirti quanto vale davvero.' },
          ] },
      ],
      faqs: [
        { q: 'Ho ereditato un orologio, come faccio a sapere quanto vale?', a: 'Mandaci qualche foto e i dati che leggi sul quadrante e sul fondello: facciamo un primo esame a distanza e ti diciamo che orologio è. La cifra vera arriva dopo averlo visto dal vivo, a Medicina (BO) o a Bologna. È gratuito e senza impegno.' },
        { q: 'Un orologio vecchio del nonno può valere molto?', a: 'Può succedere, soprattutto con alcuni modelli di Rolex, Omega, Heuer, Patek Philippe e altri marchi di quegli anni. Ma non è la regola: dipende da modello, originalità e condizioni. Conviene farlo vedere prima di decidere.' },
        { q: 'Posso vendere un orologio ereditato senza documenti?', a: 'Sì. È normale che un orologio di famiglia non abbia più scatola o garanzia. Raccontaci la sua storia e porta quello che hai trovato con lui.' },
        { q: 'Posso far valutare un orologio solo per sapere quanto vale?', a: 'Sì, la valutazione è gratuita e non ti obbliga a vendere. Può servire per dividere un’eredità, per un’assicurazione o semplicemente per sapere cosa tieni nel cassetto.' },
        { q: 'Siamo più eredi, possiamo venire insieme?', a: 'Certo. All’appuntamento possono venire tutti, oppure uno di voi con il consenso degli altri.' },
      ],
      related: [card.valore, card.identifica, card.collezione, card.corredo],
    },
  },
  {
    slug: 'sicuro', route: R.sicuro, link: 'GuidaSicuro', hero: IMG.scrivania,
    title: 'Vendere un orologio di valore senza rischi: truffe e pagamenti | Orologi Famosi',
    description: 'Bonifici falsi, assegni contraffatti, appuntamenti con sconosciuti: le truffe più comuni nella vendita di orologi e come evitarle. Con noi pagamento immediato con bonifico tracciabile.',
    crumb: 'Vendere senza rischi', about: ['truffe orologi', 'vendita sicura', 'pagamento orologio'],
    data: {
      kicker: 'Guida', kickerSub: 'vendere in sicurezza',
      h1: 'Vendere un orologio di valore senza rischi',
      lead: 'Un orologio vale molto, sta in una tasca e si rivende in fretta. Per questo attira chi vuole approfittarne. Ecco cosa ci raccontano le persone che arrivano da noi dopo una brutta esperienza.',
      brief: 'Il rischio più grande nella vendita di un orologio è tra privati: ricevute di bonifico false, assegni contraffatti, incontri con sconosciuti. Consegna l’orologio solo quando i soldi sono sul tuo conto, incontrati in un luogo sicuro e diffida di chi ha fretta. Con un negozio che ha una sede, una storia e un pagamento tracciabile il problema non si pone.',
      points: ['Mai consegnare su una ricevuta mostrata al telefono.', 'Assegni circolari: si verificano in banca prima di consegnare.', 'Da noi paghiamo subito con bonifico, nel negozio o nella sede di Bologna.'],
      sections: [
        { id: 'truffe', nav: 'Le truffe più comuni', h: 'Le truffe più comuni',
          list: [
            { b: 'Bonifico falso', t: 'Ti mostrano una ricevuta sul telefono o te la mandano via email. Il bonifico non è mai partito, o viene annullato.' },
            { b: 'Assegno contraffatto', t: 'Gli assegni circolari falsi sono fatti bene. Si scopre giorni dopo, quando l’orologio è sparito.' },
            { b: 'Prova al polso', t: 'Chiedono di provarlo “un attimo”, poi scappano.' },
            { b: 'Pagamento in eccesso', t: 'Pagano più del dovuto e chiedono la differenza indietro. Il primo pagamento poi sparisce.' },
            { b: 'Finto corriere', t: 'Chiedono di spedire prima di pagare, o mandano un corriere a ritirare prima del pagamento.' },
          ] },
        { id: 'regole', nav: 'Le regole da seguire', h: 'Le regole da seguire se vendi da solo',
          list: [
            { b: 'Dove', t: 'In banca o in un luogo con telecamere, mai a casa tua.' },
            { b: 'Quando consegnare', t: 'Solo a soldi accreditati e verificati nella tua app della banca.' },
            { b: 'Con chi', t: 'Chiedi un documento d’identità e confrontalo con chi paga.' },
            { b: 'Fretta', t: 'Chi ha troppa fretta o paga troppo senza trattare va guardato con attenzione.' },
          ] },
        { id: 'noi', nav: 'Come facciamo noi', h: 'Come funziona il pagamento da noi',
          p: ['Da Orologi Famosi la vendita si conclude nel negozio di Medicina (BO) o nella sede riservata di Bologna, dopo che Salvatore ha visto l’orologio. Se accetti la proposta ti paghiamo subito, con bonifico sul conto che scegli: un pagamento tracciabile, con documenti in regola per entrambi.',
            'Se sei lontano e non puoi venire, organizziamo il ritiro con un corriere specializzato nel trasporto di valori, gratis per te.'] },
      ],
      faqs: [
        { q: 'Come vengo pagato se vendo un orologio a Orologi Famosi?', a: 'Subito, al momento della vendita, con bonifico sul conto che scegli. È un pagamento tracciabile.' },
        { q: 'Come evitare truffe vendendo un Rolex?', a: 'Se vendi a un privato, incontrati in banca, consegna solo a soldi accreditati e non fidarti di ricevute mostrate sul telefono o di assegni non verificati. Oppure vendi a un negozio con una sede e un pagamento tracciabile.' },
        { q: 'È sicuro spedire un orologio per la valutazione?', a: 'Con noi non serve spedirlo per la valutazione: il primo esame si fa sulle foto. Se poi sei lontano, il ritiro lo organizziamo noi con un corriere specializzato nel trasporto di valori, gratis per te.' },
        { q: 'Posso fidarmi di un compratore che paga con assegno circolare?', a: 'Solo dopo averlo verificato con la tua banca. Gli assegni circolari contraffatti esistono e sono difficili da riconoscere a occhio.' },
      ],
      related: [card.lontano, card.dove, card.valore, card.salvatore],
    },
  },
  {
    slug: 'foto', route: R.foto, link: 'GuidaFoto', hero: IMG.mano,
    title: 'Come fotografare un orologio per una valutazione a distanza | Orologi Famosi',
    description: 'Quali foto servono per valutare un orologio a distanza e come farle con il telefono: quadrante, cassa, fondello, bracciale, corredo. Poi mandacele con la scheda o su WhatsApp.',
    crumb: 'Le foto per la valutazione', about: ['foto orologio', 'valutazione a distanza'],
    data: {
      kicker: 'Guida', kickerSub: 'le foto per la valutazione',
      h1: 'Le foto giuste per far valutare un orologio',
      lead: 'Basta il telefono e una finestra. Con sei foto fatte bene possiamo dirti già molto, prima ancora di vederci.',
      brief: 'Per una valutazione a distanza servono sei foto: quadrante dritto, cassa di lato con la corona, fondello, bracciale con la chiusura, eventuali segni o difetti, e il corredo che hai. Luce naturale, niente flash, orologio pulito con un panno morbido ma non lucidato.',
      points: ['Luce di una finestra, mai il flash diretto.', 'Inquadra dritto, a fuoco, senza zoom digitale.', 'Fotografa i difetti: ci aiutano a darti una risposta onesta.'],
      sections: [
        { id: 'scatti', nav: 'Le sei foto', h: 'Le sei foto che servono',
          list: [
            { b: '1. Quadrante', t: 'Dritto, dall’alto, con le lancette ferme e leggibili.' },
            { b: '2. Cassa di lato', t: 'Il lato con la corona: si vede quanto è stata lucidata.' },
            { b: '3. Fondello', t: 'Con le incisioni leggibili; se è trasparente, il movimento.' },
            { b: '4. Bracciale e chiusura', t: 'Con il logo della chiusura e le maglie.' },
            { b: '5. Difetti', t: 'Graffi, ammaccature, vetro scheggiato: meglio saperlo subito.' },
            { b: '6. Corredo', t: 'Scatola, garanzia, fatture, maglie tolte, cinturini.' },
          ] },
        { id: 'come', nav: 'Come farle', h: 'Come farle bene con il telefono',
          p: ['Mettiti vicino a una finestra, di giorno, e appoggia l’orologio su un panno scuro e opaco. Spegni il flash: crea riflessi sul vetro che nascondono il quadrante. Avvicinati fisicamente invece di usare lo zoom, e tocca lo schermo sul quadrante per mettere a fuoco.',
            'Se non trovi la referenza, non togliere il bracciale per cercarla: la riconosciamo noi dalle foto.'] },
        { id: 'invio', nav: 'Come mandarle', h: 'Come mandarcele',
          p: ['Puoi caricarle nella scheda di richiesta, che ti guida passo per passo, oppure mandarle su WhatsApp al 379 154 9804. Salvatore le guarda e ti risponde nel canale che preferisci.'] },
      ],
      faqs: [
        { q: 'Si può valutare un orologio da una foto?', a: 'Si può fare un primo esame: capire che orologio è, se ci interessa e cosa guardare. La proposta definitiva arriva dopo averlo visto dal vivo, perché condizioni e originalità si giudicano bene solo in mano.' },
        { q: 'Quante foto servono per valutare un orologio?', a: 'Ne bastano sei: quadrante, cassa di lato, fondello, bracciale con la chiusura, difetti e corredo.' },
        { q: 'Posso mandare le foto su WhatsApp?', a: 'Sì, al 379 154 9804. Oppure caricale nella scheda online.' },
        { q: 'Devo pulire l’orologio prima delle foto?', a: 'Basta un panno morbido asciutto. Non lucidarlo e non usare prodotti: a volte la lucidatura toglie più di quanto aggiunga.' },
      ],
      related: [card.identifica, card.valore, card.corredo, card.marchi],
      ctaH: 'Hai fatto le foto?',
      ctaP: 'Caricale nella scheda o mandale su WhatsApp. Le guarda Salvatore e ti rispondiamo noi.',
    },
  },
  {
    slug: 'vintage', route: R.vintage, link: 'GuidaVintage', hero: IMG.movimento, modified: '2026-12-12',
    title: 'Vendere orologi vintage: acquisto e valutazione | Orologi Famosi',
    description: 'Vuoi vendere un orologio vintage? Salvatore Agresta valuta Rolex, Omega, Heuer e altri orologi d’epoca. Parti da una foto, anche senza scatola o documenti.',
    crumb: 'Orologi vintage', about: ['orologi vintage', 'orologi d’epoca', 'valutazione vintage'],
    data: {
      kicker: 'Guida', kickerSub: 'orologi vintage e d’epoca',
      h1: 'Vendere un orologio vintage',
      lead: 'Compriamo orologi vintage da privati. Salvatore Agresta fa un primo esame gratuito dalla foto che hai, anche se il modello è da identificare o manca la scatola.',
      brief: 'Un orologio vintage vale soprattutto per l’originalità: quadrante, lancette, lunetta, corona e bracciale coerenti con l’anno, cassa non rovinata da lucidature. Il corredo spesso manca, ed è normale. Non farlo restaurare né lucidare prima della valutazione: lo guardiamo com’è, di persona.',
      requestMode: 'foto',
      points: ['Un quadrante originale con la patina vale più di uno rifatto.', 'Una lucidatura pesante cambia le linee della cassa e toglie valore.', 'I ricambi recenti montati in revisione vanno segnalati: non sono un problema da nascondere.'],
      sections: [
        { id: 'originalita', nav: 'L’originalità', h: 'L’originalità prima di tutto',
          p: ['I collezionisti cercano orologi rimasti il più possibile come sono usciti dalla fabbrica. Negli anni, però, molti vintage sono passati da revisioni in cui si sostituivano quadranti, lancette, vetri e corone con pezzi nuovi, che allora sembravano un miglioramento.',
            'Per questo la valutazione di un vintage parte da una domanda semplice: quali pezzi sono quelli di allora? Lo si capisce guardando l’orologio da vicino, il fondello aperto e, se ci sono, le ricevute delle revisioni.'] },
        { id: 'cosa-conta', nav: 'Cosa guardiamo', h: 'Cosa guardiamo in un vintage',
          list: [
            { b: 'Quadrante', t: 'Originale o rifatto, stato della patina, luminescenza coerente con le lancette.' },
            { b: 'Cassa', t: 'Spigoli e smussi: si vede subito se è stata lucidata molte volte.' },
            { b: 'Lunetta e vetro', t: 'Inserti e vetri d’epoca o di ricambio.' },
            { b: 'Movimento', t: 'Calibro corretto per la referenza, condizioni, revisioni.' },
            { b: 'Bracciale', t: 'Originale, con le maglie e la chiusura dell’epoca, oppure sostituito.' },
            { b: 'Storia', t: 'Primo proprietario, ricevute, foto di famiglia: tutto aiuta.' },
          ] },
        { id: 'marchi', nav: 'I marchi', h: 'I vintage che vediamo più spesso',
          p: ['Rolex (Submariner, GMT-Master, Datejust, Day-Date, Oyster Perpetual), Omega (Speedmaster, Seamaster, Constellation), Heuer (Carrera, Autavia, Monaco), Tudor (Submariner, Oyster Prince), Longines, Universal Genève, Zenith, Eberhard, Jaeger-LeCoultre, Seiko e gli orologi in oro degli anni Cinquanta e Sessanta.',
            'Se il tuo vintage è di un altro marchio, proponilo lo stesso: lo guarda Salvatore.'] },
        { id: 'acquisti-vintage', nav: 'Acquisti documentati', h: 'Tre particolari che emergono sugli orologi già acquistati',
          list: [
            { b: 'Rolex Datejust 1601/8 del 1978', href: R.datejust + '#esame-1601-8', t: 'Il bracciale Jubilee coevo e la garanzia Rolex d’epoca documentano due aspetti diversi dello stesso esemplare.' },
            { b: 'Omega Moonwatch 145.0022 del 1990', href: R.speedmaster + '#confronto', t: 'Quadrante e lancette al tritio, bracciale e finali sono indicati nella scheda originale. La patina aiuta a capire che cosa guardare.' },
            { b: 'Speedmaster Reduced del 1998', href: R.speedmaster + '#documenti', t: 'La scheda riporta scatola e revisione ufficiale documentata. Anche una ricevuta successiva aiuta a ricostruire gli interventi.' },
          ] },
        { id: 'proporre', nav: 'Come proporlo', h: 'Da una foto alla proposta di acquisto',
          p: ['Parti da una foto nitida del quadrante. Se riesci, aggiungi il fondello senza aprirlo e scrivi se l’orologio funziona. Marca, referenza e documenti aiutano quando li hai.', 'Se l’esemplare ci interessa, concordiamo la verifica a Medicina (BO) o a Bologna su appuntamento. Per chi è lontano possiamo concordare il ritiro. La proposta arriva dopo la verifica.'],
          list: [{ b: 'Invia la prima foto del tuo vintage', href: R.richiesta + '?via=foto', t: 'La vede Salvatore Agresta.' }] },
      ],
      faqs: [
        { q: 'Comprate orologi vintage?', a: 'Sì, valutiamo e acquistiamo anche orologi vintage. Si comincia con le foto; originalità e condizioni si verificano dal vivo, a Medicina (BO) o a Bologna.' },
        { q: 'Un orologio vintage restaurato vale meno?', a: 'Spesso sì, se il restauro ha sostituito quadrante, lancette o altri pezzi originali, o se la cassa è stata lucidata molto. Una revisione del movimento fatta bene, invece, non è un problema.' },
        { q: 'Devo far revisionare il vintage prima di venderlo?', a: 'No. Faccelo vedere com’è: una revisione fatta in fretta o con ricambi non adatti può togliere valore.' },
      ],
      related: [card.eredita, card.valore, card.fermo, card.archivio],
      ctaH: 'Fai vedere il tuo vintage a Salvatore',
      ctaP: 'Carica la foto che hai. Puoi cominciare anche se non conosci il modello o se l’orologio è fermo.',
    },
  },
  {
    slug: 'fermo', route: R.fermo, link: 'GuidaFermo', hero: IMG.movimento,
    title: 'Vendere un orologio fermo, rotto o da revisionare | Orologi Famosi',
    description: 'Un orologio fermo o con un difetto si può vendere? Sì: cosa controllare prima, perché non conviene ripararlo apposta e come lo valutiamo a Medicina (BO) e Bologna.',
    crumb: 'Orologio fermo o da revisionare', about: ['orologio fermo', 'orologio rotto', 'revisione orologio'],
    data: {
      kicker: 'Guida', kickerSub: 'orologi fermi o da revisionare',
      h1: 'Vendere un orologio fermo o da revisionare',
      lead: 'Un orologio rimasto anni in un cassetto spesso è solo scarico. Altre volte ha bisogno di una revisione. In entrambi i casi si può proporre.',
      brief: 'Sì, puoi proporci anche un orologio fermo, che va avanti o indietro o ha un difetto: indicalo nella richiesta. Non conviene ripararlo prima di venderlo, perché la revisione costa e non sempre si ritrova nel prezzo. Lo valutiamo com’è e mettiamo in conto noi quello che serve.',
      points: ['Un automatico fermo spesso va solo caricato.', 'Un orologio al quarzo fermo di solito ha la pila scarica.', 'Non aprirlo e non farlo riparare prima di farlo vedere.'],
      sections: [
        { id: 'controlli', nav: 'Prima di tutto', h: 'Prima di tutto, due controlli',
          list: [
            { b: 'Automatico', t: 'Gira la corona in senso orario una ventina di volte, oppure muovilo al polso per qualche minuto. Se riparte, era solo scarico.' },
            { b: 'Carica manuale', t: 'Gira la corona finché senti resistenza, senza forzare.' },
            { b: 'Quarzo', t: 'Se è fermo, quasi sempre è la pila. Non serve cambiarla per la valutazione.' },
          ] },
        { id: 'perche', nav: 'Perché non ripararlo', h: 'Perché non conviene ripararlo prima',
          p: ['Una revisione completa su un orologio di fascia alta può costare parecchio, e chi compra mette comunque in conto i controlli che deve fare. Spesso spenderesti più di quanto ritroveresti nel prezzo.',
            'In più, un intervento fatto in fretta o con ricambi non originali può togliere valore. Meglio farcelo vedere com’è: ti diciamo noi cosa serve e ne teniamo conto nella proposta.'] },
      ],
      faqs: [
        { q: 'Comprate orologi che non funzionano?', a: 'Puoi proporci anche un orologio fermo o con un difetto: indicalo nella richiesta. Lo valutiamo com’è, mettendo in conto quello che serve per rimetterlo a posto.' },
        { q: 'Devo far revisionare l’orologio prima di venderlo?', a: 'In genere no. La revisione costa e non sempre si ritrova nel prezzo. Faccelo vedere com’è.' },
        { q: 'Il mio orologio automatico si è fermato, è rotto?', a: 'Non necessariamente: se non lo indossi da giorni si scarica. Caricalo girando la corona o muovendolo al polso. Se non riparte o si ferma subito, può avere bisogno di una revisione.' },
        { q: 'Un orologio con il vetro rotto si può vendere?', a: 'Sì, fotografa bene il danno e indicalo nella richiesta. Non far cambiare il vetro prima di farlo vedere.' },
      ],
      related: [card.valore, card.eredita, card.foto, card.dove],
    },
  },
  {
    slug: 'lontano', route: R.lontano, link: 'GuidaLontano', hero: IMG.scrivania, published: '2026-12-09', modified: '2026-12-28',
    title: 'Vendere un orologio a distanza | Ritiro gratuito in Italia',
    description: 'Invia una foto per la valutazione gratuita. Scopri quando concordare il ritiro, cosa preparare e come ricevere la proposta dopo la verifica dell’orologio.',
    crumb: 'Vendere da lontano', about: ['vendita orologi a distanza', 'ritiro con corriere valori', 'valutazione da foto'],
    data: {
      kicker: 'Vendere da lontano', kickerSub: 'da tutta Italia',
      h1: 'Come vendere un orologio a distanza',
      requestLabel: 'Invia la foto del quadrante',
      chatPrompt: 'Buongiorno Salvatore, vorrei vendere il mio orologio a distanza. Posso mandarti una foto del quadrante?',
      lead: 'Se abiti lontano da Bologna, inizia dal telefono. Invia le foto a Salvatore e indica il comune in cui ti trovi. Aspetta di aver concordato il ritiro prima di preparare il pacco.',
      brief: 'Orologi Famosi valuta e acquista orologi usati da privati in tutta Italia. Si comincia online con le foto. Se l’orologio interessa e non puoi venire a Medicina o a Bologna, concordiamo un ritiro gratuito con un corriere specializzato nel trasporto di valori. La proposta di acquisto arriva dopo la verifica dal vivo. Se accetti, il pagamento avviene con bonifico.',
      requestMode: 'foto',
      sections: [
        { id: 'inizio', nav: 'Cosa inviare', h: 'Cosa serve al primo contatto',
          p: ['Manda foto del quadrante, del fondello e del profilo della cassa. Aggiungi marca e modello, se li conosci, ed eventuali immagini di scatola, garanzia o maglie. Indica se l’orologio funziona e da quale comune ci scrivi.'],
          list: [{ b: 'Checklist fotografica', href: R.foto, t: 'Gli scatti utili per un primo esame.' }, { b: 'Se non conosci il modello', href: R.identifica, t: 'Ti bastano le iscrizioni visibili e qualche foto per iniziare.' }] },
        { id: 'risposta', nav: 'Cosa ricevi', h: 'Che cosa puoi sapere da una foto?',
          p: ['Dalle scritte e dalla disposizione degli indici possiamo spesso riconoscere la famiglia del modello. Se mancano elementi per capire la versione, ti indichiamo il dettaglio da fotografare. Per verificare il movimento e formulare una proposta serve esaminare l’orologio di persona.'],
          list: [
            { b: 'Riconosci il tuo orologio?', href: ARCHIVE_ROUTE + '#esemplari', t: 'Cerca il modello o la referenza nell’archivio degli acquisti.' },
            { b: 'Hai ereditato un orologio?', href: R.eredita, t: 'Come raccogliere le informazioni che aiutano a ricostruirne la storia.' },
            { b: 'Preferisci una telefonata?', href: R.richiesta + '?via=parla', t: 'Lascia un recapito per parlarne con Salvatore e inviare le foto in seguito.' },
          ] },
        { id: 'ritiro', nav: 'Ritiro e condizioni', h: 'Che cosa concordare prima del ritiro',
          p: ['Aspetta le indicazioni di Orologi Famosi prima di spedire. Quando concordate il ritiro, chiedi come preparare il pacco, quali accessori includere, quale copertura si applica al trasporto e come avviene l’eventuale restituzione se la proposta non viene accettata.'],
          list: [{ b: 'Preferisci incontrare Salvatore?', href: R.regione + '#bologna', t: 'Scegli fra la sede di Bologna su appuntamento e il negozio di Medicina.' }] },
        { id: 'offerta', nav: 'Offerta e pagamento', h: 'Quando arriva l’offerta',
          p: ['Il primo esame serve a capire che orologio hai e se possiamo valutarlo. La proposta arriva dopo aver controllato referenza, condizioni e corredo dal vivo. Decidi tu se accettarla. Il pagamento avviene con bonifico al momento della vendita.'] },
      ],
      faqs: [
        { q: 'Posso vendere un Rolex online senza venire in negozio?', a: 'Puoi iniziare da tutta Italia con le foto. Se il Rolex interessa e non puoi venire in sede, concordiamo un ritiro con un corriere specializzato. Salvatore formula la proposta dopo la verifica dell’orologio.' },
        { q: 'Quanto costa il ritiro dell’orologio?', a: 'Il ritiro organizzato da Orologi Famosi è gratuito per il venditore. Prima della consegna al corriere si concordano le istruzioni di imballaggio e le condizioni del trasporto.' },
        { q: 'Cosa succede se non accetto l’offerta dopo il ritiro?', a: 'Puoi decidere liberamente se vendere. Se l’orologio va ritirato, chiedi prima quali sono le condizioni e la procedura di restituzione, così le conosci prima di affidarlo al corriere.' },
        { q: 'Devo spedire la scatola e i documenti insieme all’orologio?', a: 'Inizia dalle foto del corredo che hai. Prima del ritiro concorda con noi quali accessori includere e come prepararli. Se qualcosa manca, segnalalo nella richiesta.' },
        { q: 'Posso sapere l’importo definitivo prima di spedire?', a: 'Dalle foto facciamo un primo esame. La proposta definitiva viene formulata dopo la verifica fisica della referenza, delle condizioni e del corredo.' },
      ],
      related: [card.sicuro, card.foto, card.regione, card.valore],
      ctaH: 'Inizia da casa con le foto',
      ctaP: 'Scrivi da dove ci contatti e allega le foto che hai. Salvatore ti risponde per concordare il passo successivo.',
    },
  },
  {
    slug: 'identifica', route: R.identifica, link: 'GuidaIdentifica', hero: IMG.mano, published: '2026-12-09', modified: '2026-12-28',
    title: 'Che orologio è? Cerca modello e referenza tra le foto',
    description: 'Inserisci il codice sulla garanzia o il nome sul quadrante. Confronta le foto degli orologi acquistati da Salvatore o inviagli la tua per una valutazione gratuita.',
    crumb: 'Riconoscere modello e referenza', about: ['riconoscere un orologio', 'referenza orologio', 'identificazione da foto'],
    data: {
      kicker: 'Identificare l’orologio', kickerSub: 'quadrante, fondello e documenti',
      h1: 'Che orologio è?',
      chatPrompt: 'Buongiorno Salvatore, vorrei vendere un orologio di cui non conosco il modello. Posso mandarti una foto del quadrante?',
      requestLabel: 'Invia una foto',
      lead: 'Cerca il nome sul quadrante o la referenza sulla garanzia e confronta le foto. Se vuoi venderlo e non sai da dove partire, manda una foto a Salvatore per una valutazione gratuita.',
      brief: 'Il marchio è spesso visibile sul quadrante. La referenza identifica la versione del modello, il numero di serie distingue il singolo esemplare. Per cercare un confronto usa la referenza. Se la sigla è incompleta, fotografa il quadrante e il retro della cassa.',
      requestMode: 'foto',
      sections: [
        { id: 'codici', nav: 'Cosa leggere', h: 'Dove cercare gli indizi',
          list: [
            { b: 'Cartellino e garanzia', href: '#cerca', t: 'Trascrivi la sigla accanto a “Ref.” e confronta con le foto la forma della cassa e la posizione dei contatori.' },
            { b: 'Quadrante', t: 'Trascrivi marca, nome della collezione e sigle così come le leggi. Una foto dritta e a fuoco permette di confrontare scritte e disposizione degli elementi.' },
            { b: 'Fondello e profilo', t: 'Fotografa incisioni visibili, corona e pulsanti. Lascia montati cassa e bracciale se per trovare il codice servirebbe smontarli.' },
            { b: 'Documenti', t: 'Controlla garanzia e fattura. Se sulla scatola e sui documenti leggi codici diversi, manda foto separate così possiamo verificare a cosa appartengono.' },
          ] },
        { id: 'ref', nav: 'Quale codice usare', h: 'Quale numero cercare sulla garanzia?',
          p: ['Se trovi sia “Ref.” sia “Serial”, cerca la sigla accanto a “Ref.” insieme alla marca. Conserva lettere, barre e zeri. Il seriale distingue il tuo esemplare e puoi coprirlo nelle foto che pubblichi.'],
          list: [
            { b: 'Hai letto Datejust?', href: R.datejust, t: 'Confronta sei Rolex Datejust acquistati da Salvatore. Cerca prima la tua referenza, poi confronta lunetta, bracciale e quadrante.' },
            { b: 'Hai solo una foto?', href: R.foto, t: 'Inquadra tutto il quadrante di fronte, senza flash. Per una seconda foto gira l’orologio e metti a fuoco le incisioni sul retro.' },
          ] },
        { id: 'esempi', nav: 'Esempi per marchio', h: 'Come riconoscere la versione del tuo orologio',
          list: [
            { b: 'Seiko Prospex', href: G + 'valutare-seiko-prospex/', t: 'Leggi 4R36 sul retro e SRPK01K1 sul cartellino? Guarda come distinguere il calibro dalla referenza.' },
            { b: 'Panerai Luminor e Radiomir', href: G + 'valutare-panerai-luminor-radiomir/', t: 'Confronta la corona e cerca il numero PAM completo, zeri inclusi.' },
            { b: 'Hamilton Khaki Field e Intra-Matic', href: G + 'valutare-hamilton-cronografi/', t: 'H-21 è un calibro. Per distinguere i due cronografi guarda il codice lungo sulla garanzia.' },
            { b: 'Zenith Defy Skyline', href: G + 'valutare-zenith-defy-skyline/', t: 'Osserva il piccolo contatore a ore 6 o a ore 9 e il codice che segue la barra.' },
            { b: 'Breitling Colt', href: G + 'valutare-breitling-colt/', t: 'Confronta il cronografo al quarzo A73380 con la foto del tuo Breitling.' },
            { b: 'Mido Multifort TV Big Date', href: G + 'valutare-mido-multifort-tv-big-date/', t: 'Guarda quali cifre cambiano tra il quadrante blu e quello verde.' },
            { b: 'Rolex Datejust', href: R.rolex + '#caso-valutazione', t: 'Le referenze 1601 e 1601/8 distinguono esemplari con materiali diversi.' },
            { b: 'Omega Speedmaster', href: R.omega + '#caso-valutazione', t: 'Moonwatch 145.0022 e Reduced 175.0032 richiedono un confronto diverso.' },
            { b: 'Cartier Santos e Tank', href: R.cartier + '#caso-valutazione', t: 'Fondello e corredo aiutano a distinguere e descrivere l’esemplare.' },
          ] },
        { id: 'verifica', nav: 'Cosa si verifica dal vivo', h: 'Che cosa possiamo capire dalle foto',
          p: ['Le immagini aiutano a riconoscere la famiglia del modello e a dirti che cosa fotografare meglio. Salvatore controlla dal vivo il movimento, lo stato dei componenti e la coerenza con la referenza prima di fare una proposta.'] },
      ],
      faqs: [
        { q: 'Posso mandare solo una foto se non so marca e modello?', a: 'Sì, per iniziare manda la foto più nitida che hai, idealmente del quadrante. Fondello e profilo aiutano a valutare quale sia il modello. Se serve altro, ti indichiamo quali scatti fare.' },
        { q: 'Posso riconoscere un orologio con Google Lens o un chatbot dalle foto?', a: 'Una ricerca per immagini può suggerire una famiglia di modelli. Confronta la referenza e le iscrizioni prima di prendere per buona l’identificazione. Per una proposta di acquisto serve la verifica dal vivo.' },
        { q: 'Devo pubblicare il numero di serie per chiedere che orologio ho?', a: 'Per una prima domanda pubblica bastano marca, scritte e foto con il seriale oscurato. Se il numero completo serve per la verifica, comunicalo direttamente a chi valuta l’orologio.' },
        { q: 'Un orologio si può autenticare da una foto?', a: 'Una foto aiuta a individuare incongruenze e a orientare l’identificazione. Per controllare originalità e condizioni Salvatore esamina l’orologio dal vivo, movimento compreso quando serve.' },
        { q: 'Che cosa posso fare se il quadrante è illeggibile?', a: 'Fotografa il fondello, i fianchi e la corona con luce naturale. Aggiungi scatola, fattura o vecchie foto, se le hai. Puoi iniziare la richiesta anche con i soli dettagli disponibili.' },
      ],
      related: [card.foto, card.eredita, card.valore, card.corredo],
      ctaH: 'Hai trovato un orologio e vuoi capire che cos’è?',
      ctaP: 'Parti dalle foto. Segnala nella richiesta quali dettagli riesci a leggere e se stai pensando di venderlo.',
    },
  },
  {
    slug: 'collezione', route: R.collezione, link: 'GuidaCollezione', hero: IMG.velluto, published: '2026-12-09',
    title: 'Vendere una collezione di orologi: da dove iniziare | Orologi Famosi',
    description: 'Come proporre più orologi a Salvatore Agresta: prepara un inventario, abbina il corredo e decidi quali esemplari valutare.',
    crumb: 'Vendere più orologi', about: ['collezione di orologi', 'vendere più orologi', 'inventario orologi'],
    data: {
      kicker: 'Vendere più orologi', kickerSub: 'collezioni e orologi di famiglia',
      h1: 'Vendere una collezione di orologi',
      lead: 'Una lista ordinata e foto abbinate ai singoli pezzi aiutano Salvatore a capire in fretta quali orologi vuoi proporre.',
      brief: 'Per proporre più orologi a Orologi Famosi prepara una riga per ciascun pezzo con marca, modello, referenza se nota, stato e corredo. Abbina le foto all’elenco. Puoi parlarne con Salvatore partendo anche solo dagli esemplari che sei già deciso a vendere. La verifica e l’eventuale offerta seguono l’esame dei singoli pezzi.',
      requestMode: 'parla', chatPrompt: 'Buongiorno Salvatore, vorrei proporvi più orologi. Posso mandarvi un elenco e qualche foto?',
      sections: [
        { id: 'inventario', nav: 'Inventario', h: 'Un inventario da preparare con il telefono',
          list: [
            { b: 'Numera gli orologi', t: 'Assegna un numero a ogni pezzo. Fotografa quadrante e fondello e tieni insieme le immagini dello stesso numero.' },
            { b: 'Annota ciò che sai', t: 'Marca, scritte sul quadrante, referenza, se funziona e cosa hai del corredo. Per le voci incerte basta indicare che sono da verificare.' },
            { b: 'Tieni separati i corredi', t: 'Scatola, documenti, maglie e cinturini vanno abbinati al pezzo. Se l’abbinamento è incerto, segnalalo.' },
          ],
          note: 'Una riga può essere così: 01 · Omega Speedmaster · referenza da verificare · funziona · scatola presente.' },
        { id: 'scelta', nav: 'In blocco o singoli', h: 'Proporre tutti gli orologi o selezionarne alcuni?',
          p: ['Dì a Salvatore se vuoi vendere l’intera collezione o hai già scelto i pezzi che vuoi tenere. Una valutazione per esemplare aiuta a capire se conviene decidere separatamente per gli orologi più rari, più recenti o con corredo completo.'],
          list: [{ b: 'Se sono orologi di famiglia', href: R.eredita, t: 'Ricostruisci i corredi e confrontati con le persone coinvolte prima di decidere quali vendere.' }] },
      ],
      faqs: [
        { q: 'Posso proporre insieme orologi di marchi diversi?', a: 'Sì, manda un elenco unico con un numero per orologio. I pezzi vengono considerati per marca, referenza e condizioni. Ti diciamo quali ha senso vedere dal vivo.' },
        { q: 'Devo fare una richiesta separata per ogni orologio?', a: 'Per il primo contatto puoi usare un solo messaggio indicando quanti orologi hai e allegando un elenco ordinato. Concordiamo poi quali esemplari vedere e quali foto approfondire.' },
        { q: 'Conviene vendere una collezione in blocco o un orologio alla volta?', a: 'Dipende dal tempo che hai e dal tipo di pezzi. Valutarli singolarmente ti aiuta a decidere se alcuni meritano una trattativa separata anche quando vuoi proporli tutti insieme.' },
        { q: 'Posso far valutare gli orologi se alcune scatole sono vuote o scambiate?', a: 'Sì. Fotografa separatamente scatole e orologi, indica quali abbinamenti sono sicuri e lascia quelli dubbi da verificare. Evita di attribuire un certificato a un esemplare se il codice non corrisponde.' },
      ],
      related: [card.eredita, card.identifica, card.corredo, card.lontano],
      ctaH: 'Parla con Salvatore dei tuoi orologi',
      ctaP: 'Raccontagli quanti sono e quali vuoi vendere. Se hai un elenco, tienilo a portata di mano.',
    },
  },
  {
    slug: 'permuta', route: R.permuta, link: 'GuidaPermuta', hero: IMG.tavolo, published: '2026-12-09',
    title: 'Vendita o permuta di un orologio: come confrontarle | Orologi Famosi',
    description: 'Come confrontare un’offerta di acquisto con una permuta o un conto vendita. Valuta il prezzo del nuovo, il conguaglio e quanto incassi.',
    crumb: 'Vendere o permutare un orologio', about: ['permuta orologi usati', 'acquisto diretto orologi', 'conto vendita orologi'],
    data: {
      kicker: 'Cambiare orologio', kickerSub: 'vendita, permuta e conto vendita',
      h1: 'Meglio vendere o permutare il tuo orologio?',
      lead: 'Se stai cambiando modello, confronta quanto ti costa il prossimo orologio nelle due operazioni. Il valore scritto nella permuta è solo uno dei numeri.',
      brief: 'Con la vendita diretta ricevi un pagamento e puoi scegliere dove acquistare il prossimo orologio. Con la permuta il valore del tuo orologio riduce il prezzo dell’altro. Per confrontarle guarda il prezzo del prossimo orologio, il conguaglio e l’offerta netta di vendita. Orologi Famosi valuta l’acquisto del tuo orologio da privato, senza obbligo di comprarne un altro.',
      sections: [
        { id: 'confronto', nav: 'Il confronto', h: 'Le tre cifre da chiedere',
          list: [
            { b: 'Prezzo senza permuta', t: 'Quanto costa il prossimo orologio se lo compri senza cedere il tuo? Confronta stessa configurazione, condizioni e garanzia.' },
            { b: 'Conguaglio della permuta', t: 'Quanto devi versare per concludere lo scambio? Chiedi che siano chiari gli importi di entrambi gli orologi e gli eventuali oneri.' },
            { b: 'Incasso netto dalla vendita', t: 'Quanto ricevi per il tuo orologio e quando? Per confrontarlo, sottrai l’incasso dal prezzo del prossimo orologio acquistato separatamente.' },
          ] },
        { id: 'conto-vendita', nav: 'Conto vendita', h: 'Quando cambia il momento in cui incassi',
          p: ['Nel conto vendita un operatore cerca un acquirente per tuo conto. Chiedi quando ricevi il pagamento, quali importi vengono trattenuti e come puoi riprendere l’orologio. Nell’acquisto diretto, se accetti la proposta, la vendita si chiude con il compratore che ti ha fatto l’offerta.'] },
      ],
      faqs: [
        { q: 'Posso vendere un Omega per comprare un Rolex altrove?', a: 'Sì. Puoi proporre il tuo Omega a Orologi Famosi e, se accetti l’offerta, ricevere il pagamento con bonifico. Sei libero di comprare il nuovo orologio dove preferisci.' },
        { q: 'Come capisco se la valutazione in permuta è buona?', a: 'Confronta il conguaglio con il costo di acquistare separatamente il nuovo orologio dopo aver venduto il tuo. Usa prezzi confrontabili e chiedi sempre il prezzo senza permuta.' },
        { q: 'Posso far valutare il mio orologio prima di aver scelto il prossimo?', a: 'Sì. Il primo esame di Orologi Famosi parte dalle foto. La valutazione è gratuita e, se dopo la verifica ricevi una proposta, sei libero di decidere con calma.' },
        { q: 'Che differenza c’è tra conto vendita e acquisto diretto?', a: 'Nel conto vendita il pagamento dipende dalla vendita a un acquirente successivo e dalle condizioni concordate. Nell’acquisto diretto l’operatore fa un’offerta per comprare l’orologio da te.' },
      ],
      related: [card.dove, card.valore, card.sicuro, card.marchi],
      ctaH: 'Scopri che offerta puoi ottenere per il tuo',
      ctaP: 'Mandaci le foto del modello che vuoi vendere. Poi deciderai con i tuoi tempi se acquistare un altro orologio.',
    },
  },
  {
    slug: 'oro', route: R.oro, link: 'GuidaOro', hero: IMG.libro, published: '2026-12-09',
    title: 'Vendere un orologio d’oro: a peso o come orologio? | Orologi Famosi',
    description: 'Prima di vendere un Rolex, Cartier o altro orologio d’oro, verifica referenza, movimento, materiali e corredo. Esempi dal catalogo.',
    crumb: 'Vendere un orologio d’oro', about: ['vendere orologio oro', 'valutazione orologio a peso', 'orologi d’oro vintage'],
    data: {
      kicker: 'Orologi d’oro', kickerSub: 'materiale e interesse collezionistico',
      h1: 'Dove vendere un orologio d’oro?',
      lead: 'Prima di chiedere il prezzo a peso, scopri se marca e referenza contano per il tuo esemplare.',
      brief: 'Se l’orologio d’oro è di marca, fallo prima esaminare da uno specialista di orologi. La valutazione considera referenza, materiali, condizioni, movimento, corredo e domanda del modello. Una quotazione a peso misura il metallo recuperabile. Prima di scegliere, verifica anche se cassa e bracciale sono interamente in oro, misti o placcati.',
      requestMode: 'foto',
      sections: [
        { id: 'materiali', nav: 'Leggere i materiali', h: 'Verifica cassa, lunetta e bracciale separatamente',
          p: ['Il colore dorato da solo dice poco. Fotografa i punzoni visibili, il fondello, il bracciale e la chiusura. Cassa, lunetta e bracciale possono essere di materiali diversi. Il peso totale comprende inoltre parti del movimento, vetro e altri componenti.'] },
        { id: 'datejust', nav: 'Due esempi reali', h: 'Due Datejust documentati nel catalogo',
          p: ['Un Datejust 1601 del 1970 con cassa in acciaio e lunetta in oro bianco viene confrontato con esemplari diversi da un Datejust 1601/8 in oro giallo. La verifica parte dalla referenza e prosegue con quadrante, bracciale, movimento e corredo.'],
          list: [{ b: 'Datejust 1601 e 1601/8 a confronto', href: R.rolex + '#caso-valutazione', t: 'Foto degli esemplari e indicazioni su cosa fotografare per la valutazione.' }] },
        { id: 'offerte', nav: 'Confrontare le offerte', h: 'Le domande da fare prima di decidere',
          p: ['Chiedi se l’offerta si riferisce all’orologio intero o al materiale, quali componenti sono stati considerati e se l’importo cambia dopo una verifica. Se manca il corredo o l’orologio è fermo, dillo in partenza.'] },
      ],
      faqs: [
        { q: 'Un orologio d’oro vale solo quanto pesa?', a: 'Per un modello ricercato contano anche referenza, originalità, condizioni, corredo e mercato. La valutazione a peso riguarda il metallo recuperabile; la valutazione orologiera riguarda l’intero esemplare.' },
        { q: 'Posso capire da una foto se l’orologio è tutto in oro?', a: 'Una foto dei punzoni e della referenza aiuta a orientarsi. La verifica dei materiali, compresi quelli del bracciale e della chiusura, va fatta sull’orologio dal vivo.' },
        { q: 'Vale la pena far vedere un Cartier in oro anche se è al quarzo?', a: 'Sì, puoi proporlo per una valutazione. Contano il modello, le misure, i materiali e il corredo, oltre al tipo e al funzionamento del movimento.' },
        { q: 'Un orologio d’oro ereditato si valuta anche senza documenti?', a: 'Sì. Mandaci le foto dei dettagli visibili e raccontaci ciò che sai della sua storia. Per formare una proposta Salvatore verifica i materiali e l’orologio dal vivo.' },
      ],
      related: [card.identifica, card.eredita, card.valore, card.dove],
      ctaH: 'Hai un orologio d’oro da valutare?',
      ctaP: 'Manda le foto di quadrante, fondello, chiusura e punzoni visibili. Se conosci il modello, scrivilo nella richiesta.',
    },
  },
  {
    slug: 'speedmaster', route: R.speedmaster, link: 'GuidaSpeedmaster', hero: IMG.speedmaster, published: '2026-12-12', modified: '2027-01-02',
    title: 'Valutazione Omega Speedmaster usato | Moonwatch e Reduced',
    description: 'Moonwatch 145.0022, 3570.50.00 o Reduced 175.0032? Confronta le foto dei tre Speedmaster acquistati e chiedi una valutazione gratuita del tuo Omega.',
    crumb: 'Valutare uno Speedmaster', about: ['vendere Omega Speedmaster', 'valutazione Speedmaster Moonwatch', 'vendere Speedmaster Reduced'],
    data: {
      kicker: 'Omega Speedmaster', kickerSub: 'Moonwatch e Reduced',
      h1: 'Vendere un Omega Speedmaster usato',
      lead: 'Moonwatch o Reduced? Confronta tre Speedmaster che abbiamo acquistato. Se la tua referenza è diversa, manda una foto per la valutazione gratuita.',
      brief: 'Il valore di uno Speedmaster usato dipende dalla referenza, dalle condizioni del cronografo, dall’originalità delle parti, dalle revisioni e dal corredo. Il Moonwatch 145.0022 e il Reduced 175.0032 richiedono confronti diversi. La valutazione è gratuita e la proposta di acquisto arriva dopo aver visto l’orologio.',
      brand: 'Omega', model: 'Speedmaster', requestMode: 'foto', requestLabel: 'Valuta il tuo Speedmaster',
      chatPrompt: 'Buongiorno Salvatore, vorrei vendere il mio Omega Speedmaster. Posso inviarti una foto per una prima valutazione?',
      examples: [
        ...referenceExamples('Omega','Speedmaster Moonwatch',[228,221]),
        ...referenceExamples('Omega','Speedmaster Reduced',[229]),
      ],
      sections: [
        { id: 'confronto', nav: 'Tre Speedmaster acquistati', h: 'Tre Speedmaster che abbiamo acquistato',
          list: [
            { b: 'Moonwatch 145.0022 del 1990', href: 'https://www.venditaorologiusati.it/scheda/omega-speedmaster-professional-moonwatch-ref.-145.0022-del-1990-228', t: 'Carica manuale, calibro 861 e cassa da 42 mm. La scheda documenta il tritio di quadrante e lancette e il bracciale con i finali. Su uno Speedmaster d’epoca, questi particolari meritano foto separate.' },
            { b: 'Reduced 175.0032 del 1998', href: 'https://www.venditaorologiusati.it/scheda/omega-speedmaster-reduced-175.0032-del-1998-229', t: 'Automatico da 39 mm con calibro 1140. La scheda riporta scatola e service ufficiale del 2023, senza la garanzia originale.' },
            { b: 'Moonwatch del 2000, ref. 3570.50.00', href: 'https://www.venditaorologiusati.it/scheda/omega-speedmaster-moonwatch-35705000-del-2000-221', t: 'Un Professional in acciaio da 42 mm, documentato con garanzia Omega del 2000. Una foto della garanzia aiuta a confrontare data e configurazione con la scheda.' },
          ],
          note: 'Scorri l’archivio Omega per vedere le foto; per la valutazione conta la configurazione del tuo esemplare.' },
        { id: 'documenti', nav: 'Garanzia e revisione', h: 'Se manca la garanzia originale',
          p: ['Puoi proporre lo Speedmaster anche senza la garanzia. Se hai una ricevuta di revisione, fotografala: riportare chi ha eseguito il lavoro, quando e quali parti sono state cambiate aiuta a capire la storia dell’orologio. Manda anche la scatola, le maglie tolte o il cinturino originale, se li hai.'],
          list: [{ b: 'Quanto conta il corredo', href: R.corredo, t: 'Cosa puoi preparare se ti mancano scatola e documenti.' }] },
        { id: 'foto', nav: 'Foto e verifica', h: 'Come proporre il tuo Speedmaster',
          list: [
            { b: 'Parti dal quadrante', t: 'Una foto frontale in luce naturale basta per cominciare. Se puoi, aggiungi il fondello, il fianco con corona e pulsanti e l’interno della chiusura.' },
            { b: 'Indica come funziona', t: 'Scrivi se il cronografo parte, si arresta e torna a zero o se hai notato un difetto. Durante la verifica controlliamo anche movimento e condizioni.' },
            { b: 'Scegli dove incontrare Salvatore', href: R.regione + '#bologna', t: 'Puoi proporre una visita a Bologna o nel negozio di Medicina. Se sei lontano, concorda prima il ritiro.' },
            { b: 'Invia le foto del tuo Speedmaster', href: R.richiesta + '?m=Omega&model=Speedmaster&via=foto', t: 'Il modulo si apre con marca e modello già indicati.' },
          ] },
      ],
      faqs: [
        { q: 'Quanto vale il mio Omega Speedmaster usato?', a: 'Serve la referenza o una foto per capire quale Speedmaster hai. Salvatore confronta esemplari della stessa versione, poi verifica condizioni, cronografo, interventi e corredo. L’offerta arriva dopo aver visto il tuo esemplare.' },
        { q: 'Posso vendere uno Speedmaster Reduced senza garanzia originale?', a: 'Sì, puoi proporlo anche senza garanzia originale. Manda la foto dell’orologio e, se li hai, la scatola, la ricevuta di revisione e le maglie del bracciale.' },
        { q: 'Posso iniziare la valutazione da un’altra città?', a: 'Sì. Si parte dalle foto. Dopo il primo esame possiamo concordare una visita a Medicina o Bologna, oppure organizzare il ritiro se sei lontano.' },
      ],
      related: [{ ...card.archivio, href: archiveBrandRoute('Omega'), t: 'Gli Omega che abbiamo acquistato' }, { href: R.omega, t: 'Vendere un Omega', d: 'Speedmaster, Seamaster e altre collezioni.' }, card.lontano],
      ctaH: 'Fai valutare il tuo Speedmaster',
      ctaP: 'Carica la foto che hai. Salvatore ti dirà quali dettagli servono per proseguire.',
    },
  },
  {
    slug: 'datejust', route: R.datejust, link: 'GuidaDatejust', hero: IMG.datejustOro, published: '2026-12-09',
    modified: '2027-01-02', title: 'Quanto vale un Rolex Datejust usato? Confronta 6 referenze',
    description: 'Sei Rolex Datejust acquistati, dal 1601 al 116200. Confronta misure, lunette e bracciali e richiedi una valutazione gratuita del tuo Datejust da una foto.',
    crumb: 'Valutare un Rolex Datejust', about: ['valutazione Rolex Datejust', 'referenza Rolex Datejust', 'vendere Datejust a Bologna'],
    data: {
      kicker: 'Rolex Datejust', kickerSub: 'sei esemplari del nostro catalogo',
      h1: 'Come si valuta un Rolex Datejust',
      lead: 'Un 1601 e un 1601/8 possono avere lo stesso diametro e casse di materiali diversi. Confronta sei Datejust che abbiamo acquistato o chiedi una valutazione gratuita da una foto.',
      brief: 'Per valutare un Rolex Datejust usato si parte dalla referenza, poi si confrontano misure, materiali, condizioni e corredo. Nel catalogo di Orologi Famosi ci sono Datejust da 31 e 36 mm, con cassa in acciaio, oro o acciaio e oro. Salvatore Agresta fa un primo esame dalle foto e valuta l’acquisto dopo la verifica dal vivo a Medicina (BO) o a Bologna su appuntamento.',
      examples: referenceExamples('Rolex','Datejust',[199,227,136,125,197,202]),
      brand: 'Rolex', model: 'Datejust', requestMode: 'foto', requestLabel: 'Valuta il tuo Datejust',
      chatPrompt: 'Buongiorno Salvatore, vorrei una valutazione del mio Rolex Datejust per venderlo. Quali foto ti servono?',
      sections: [
        { id: 'confronta', nav: 'Sei Datejust acquistati', h: 'Sei Datejust che abbiamo acquistato e che cosa guardare per ciascuno',
          p: ['Per ogni esemplare puoi aprire la scheda originale del nostro catalogo e vedere le foto, le caratteristiche e il corredo documentato.'],
          list: [
            { b: '1601 · 1970 · 36 mm', href: 'https://www.venditaorologiusati.it/scheda/rolex-datejust-ref.-1601-del-1970-199', t: 'Cassa in acciaio, lunetta in oro bianco e garanzia della gioielleria. Controlla se l’eventuale garanzia è del marchio o del rivenditore.' },
            { b: '1601/8 · 1978 · 36 mm', href: 'https://www.venditaorologiusati.it/scheda/rolex-datejust-1601-8-oro-giallo-vintage-full-set-del-1978-227', t: 'Cassa e bracciale in oro giallo, corredo ufficiale completo. Fotografa quadrante, punzoni visibili, chiusura e corredo.' },
            { b: '16234 · 1997 · 36 mm', href: 'https://www.venditaorologiusati.it/scheda/rolex-datejust-36-blu-16234-136', t: 'Cassa in acciaio, quadrante blu, bracciale Jubilee e corredo ufficiale. Una foto frontale con luce naturale aiuta a leggere il quadrante.' },
            { b: '68273 · 1998 · 31 mm', href: 'https://www.venditaorologiusati.it/scheda/rolex-datejust-31-champagne-68273-125', t: 'Acciaio e oro, quadrante champagne, corredo completo. Verifica la misura prima di confrontarla con le quotazioni dei 36 mm.' },
            { b: '16200 · 1999 · 36 mm', href: 'https://www.venditaorologiusati.it/scheda/rolex-datejust-ref.-16200-del-1999-197', t: 'Cassa in acciaio e scatola e garanzia ufficiali abbinate. Mostra anche bracciale, chiusura e maglie extra, se le hai.' },
            { b: '116200 · 2008 · 36 mm', href: 'https://www.venditaorologiusati.it/scheda/rolex-datejust-ref.-116200-full-set-del-2008-202', t: 'Cassa in acciaio, vetro zaffiro e corredo ufficiale completo. Confronta la referenza e la configurazione prima di usare un altro Datejust come riferimento.' },
          ],
          note: 'Schede consultate il 9 dicembre 2026. Condizioni e corredo si riferiscono agli esemplari documentati. Per stimare il tuo serve controllare il tuo orologio.' },
        { id: 'esame-1601-8', nav: 'Esame del 1601/8', h: 'Il Datejust 1601/8 del 1978 che abbiamo acquistato',
          p: ['Questo Datejust 1601/8 ha cassa da 36 mm e lunetta zigrinata in oro giallo, quadrante champagne e vetro in plexiglass. La scheda documenta il bracciale Jubilee coevo in oro con chiusura punzonata, la scatola e la garanzia Rolex del 1978. Per confrontarlo con un altro 1601/8, guarda anche il bracciale e i documenti: la stessa referenza può presentarsi con un corredo diverso.'],
          list: [
            { b: 'Bracciale e chiusura', t: 'Fotografa la chiusura aperta e il bracciale dall’interno. Se oggi l’orologio è su un cinturino, mostra a parte anche il bracciale che hai conservato e indica se sai quando è stato sostituito.' },
            { b: 'Garanzia e interventi', t: 'Se hai la garanzia Rolex o una ricevuta di revisione, puoi allegarne una foto alla richiesta. Una revisione documenta un intervento. La garanzia d’epoca aiuta a ricostruire la prima vendita.' },
            { b: 'Controlli dal vivo', t: 'Verifichiamo la coerenza di cassa, quadrante e bracciale, l’usura della chiusura e l’abbinamento dei documenti. Se ti manca qualcosa, manda quello che hai: basta iniziare dalla foto del quadrante.' },
          ],
          note: 'La scheda di catalogo documenta questo esemplare. Per il tuo Datejust, la proposta arriva dopo la verifica.' },
        { id: 'corredo', nav: 'Scatola e garanzia', h: 'Come cambia l’esame se manca il corredo',
          p: ['Una scatola originale, un documento di vendita del marchio e una garanzia rilasciata da un rivenditore sono informazioni diverse. Fotografa ciò che hai e segnala eventuali revisioni o sostituzioni. Nel confronto entrano sia l’orologio sia i documenti effettivamente abbinati.'],
          list: [{ b: 'Vendere senza scatola o documenti', href: R.corredo, t: 'Quali documenti alternativi aiutano a ricostruire la storia dell’esemplare.' }] },
        { id: 'vendere', nav: 'Valutazione in provincia', h: 'Dove far vedere il Datejust dal vivo',
          p: ['Orologi Famosi acquista Rolex usati da privati. Il negozio è a Medicina (BO), in Via Licurgo Fava 421. A Bologna Salvatore riceve su appuntamento. Puoi iniziare dalle foto anche se vieni da Imola o dal resto della provincia. Se accetti l’offerta dopo la verifica, il pagamento avviene con bonifico.'],
          list: [
            { b: 'Porta il Datejust a Bologna', href: R.richiesta + '?m=Rolex&model=Datejust&via=visita&sede=bologna', t: 'Proponi un orario per la sede riservata. Salvatore ti confermerà giorno e indirizzo.' },
            { b: 'Porta il Datejust a Medicina', href: R.richiesta + '?m=Rolex&model=Datejust&via=visita&sede=medicina', t: 'Per il negozio in Via Licurgo Fava 421 puoi indicare un giorno dal lunedì pomeriggio al sabato.' },
            { b: 'Come vendere un Rolex a Orologi Famosi', href: R.rolex + '#come-funziona', t: 'Dalla foto alla proposta di acquisto.' }
          ] },
      ],
      faqs: [
        { q: 'Quanto può valere un Rolex Datejust usato?', a: 'Il nome Datejust copre molte referenze e misure. Per una valutazione utile confronta esemplari della stessa referenza, poi considera condizioni, originalità, corredo e mercato. Salvatore formula un’offerta dopo aver visto il tuo Datejust.' },
        { q: 'Si può vendere un Rolex Datejust senza garanzia?', a: 'Sì, puoi proporre il tuo Datejust senza garanzia o scatola. Le foto servono al primo esame. Se hai ricevute di revisione o vecchie foto, mostrale insieme ai dettagli dell’orologio.' },
        { q: 'Che differenza c’è tra un Datejust 1601 e un 1601/8?', a: 'Gli esemplari mostrati in questa guida differiscono per configurazione e materiali. Il 1601 del 1970 ha cassa in acciaio e lunetta in oro bianco, il 1601/8 del 1978 ha cassa e bracciale in oro giallo. La referenza va sempre confermata sull’esemplare.' },
        { q: 'Dove posso far valutare un Datejust se sono a Imola o Bologna?', a: 'Orologi Famosi valuta e compra Datejust usati da privati nel negozio di Medicina (BO) e su appuntamento a Bologna. Parti dalle foto per capire quali dettagli servono prima di muoverti.' },
      ],
      related: [{ ...card.archivio, href: archiveBrandRoute('Rolex'), t: 'Tutti i Rolex che abbiamo acquistato' }, card.valore, card.corredo, card.oro],
      ctaH: 'Fai vedere il tuo Datejust a Salvatore',
      ctaP: 'Mandaci una foto del quadrante e, se li hai, del fondello e dei documenti. Scrivi la referenza solo se la conosci.',
    },
  },
];

// ------------------------------------------------------------------ marchi

const brands = [
  { brand: 'Tudor', slug: 'tudor', hero: IMG.tudor,
    title: 'Vendere un Tudor usato: Black Bay, Pelagos, vintage | Orologi Famosi',
    description: 'Compriamo Tudor usati da privati: Black Bay 58, Black Bay GMT e Chrono, Pelagos, Royal, Tudor Submariner vintage. Valutazione gratuita a Medicina (BO) e Bologna, pagamento immediato.',
    lead: 'Da quando Tudor ha ritrovato la sua strada con il Black Bay, è uno dei marchi che ci propongono più spesso. E i Tudor vintage, figli diretti di Rolex, sono un capitolo a parte.',
    brief: 'Valutiamo e acquistiamo Tudor usati da privati: Black Bay in tutte le versioni, Pelagos, Royal, Ranger e i Tudor Submariner e Oyster Prince vintage. Contano referenza, condizioni di cassa e bracciale, corredo con la garanzia e, sui vintage, l’originalità dei pezzi.',
    collections: [
      { b: 'Black Bay', href: R.blackBay, t: 'Confronta sei Black Bay acquistati da Salvatore, dal 54 al 58 GMT e al Chrono.' },
      { b: 'Pelagos', t: 'Pelagos 42, 39 e FXD, in titanio: contano bracciale e cinturini originali.' },
      { b: 'Royal', href: archiveBrandRoute('Tudor') + '#orologio-155', t: 'Il Royal 28500 con quadrante salmone del 2025 misura 38 mm. Il 28600 blu del 2023 misura 41 mm e indica anche il giorno della settimana. Per valutare il tuo, fotografa quadrante e bracciale integrato.' },
      { b: '1926', t: 'Indica la misura della cassa e allega una foto del quadrante.' },
      { b: 'Ranger e Heritage', t: 'Orologi da campo e riedizioni di modelli storici.' },
      { b: 'Vintage', t: 'Tudor Submariner (7922, 7928, 79090 e altri), Oyster Prince, Monte Carlo, Prince Date: spesso con cassa e corona Rolex.' },
    ],
    matters: ['Referenza e anno: la stessa linea Black Bay ha avuto molte versioni.', 'Garanzia con la data di vendita: sui moderni aiuta molto.', 'Bracciale con tutte le maglie, o il cinturino originale.', 'Sui vintage: originalità di quadrante, lancette e lunetta, e coerenza dei pezzi Rolex.'],
    faqs: [
      { q: 'Comprate Tudor usati?', a: 'Sì, valutiamo e acquistiamo Tudor usati da privati, moderni e vintage. Si comincia con foto e dati, la proposta arriva dopo averlo visto dal vivo a Medicina (BO) o a Bologna.' },
      { q: 'Quanto vale un Tudor Black Bay usato?', a: 'Dipende da versione e referenza, condizioni, bracciale o cinturino e corredo. Un Black Bay 58 completo e ben tenuto è diverso da uno senza garanzia o con la cassa molto segnata. Con le foto facciamo un primo esame; la cifra arriva dopo averlo visto.' },
      { q: 'Un Tudor Submariner vintage vale molto?', a: 'Alcune referenze sono molto cercate dai collezionisti, ma il valore dipende da originalità e condizioni: quadrante, lancette, lunetta e pezzi Rolex coerenti. Va visto dal vivo.' },
      { q: 'Posso vendere un Tudor senza garanzia?', a: 'Sì, si valuta anche senza. Dillo nella richiesta e porta quello che hai, come fatture o ricevute di revisione.' },
    ] },
  { brand: 'Patek Philippe', slug: 'patek-philippe', hero: IMG.scrivania,
    title: 'Vendere un Patek Philippe usato: Nautilus, Calatrava | Orologi Famosi',
    description: 'Valutiamo Patek Philippe usati da privati: Nautilus, Aquanaut, Calatrava, complicazioni. Valutazione riservata e gratuita di Salvatore Agresta a Medicina (BO) e Bologna, pagamento con bonifico.',
    lead: 'Un Patek Philippe raramente si vende a cuor leggero. Spesso è un regalo importante o un orologio passato di generazione in generazione. Merita una valutazione fatta con calma, di persona.',
    brief: 'Valutiamo Patek Philippe usati da privati: Nautilus, Aquanaut, Calatrava, Gondolo, Twenty~4 e le complicazioni. Per un orologio di questo livello contano referenza, condizioni, originalità, documenti e storia di assistenza. La valutazione è riservata, gratuita e si conclude dal vivo, nella sede riservata di Bologna o nel negozio di Medicina (BO).',
    collections: [
      { b: 'Nautilus', t: 'Le referenze in acciaio e in oro, solo tempo e con complicazioni.' },
      { b: 'Aquanaut', t: 'Con il cinturino “tropical” e il quadrante a scacchiera.' },
      { b: 'Calatrava', t: 'Il classico della casa, dai modelli vintage a quelli di oggi.' },
      { b: 'Complicazioni', t: 'Calendario annuale, ora universale, cronografi, calendario perpetuo.' },
      { b: 'Gondolo, Golden Ellipse, Twenty~4', t: 'Le forme e gli orologi da donna.' },
    ],
    matters: ['Referenza esatta e anno.', 'Certificato d’origine o estratto d’archivio, se c’è.', 'Revisioni fatte presso Patek Philippe, con le ricevute.', 'Condizioni della cassa: su un Nautilus le superfici satinate e lucide contano molto.'],
    faqs: [
      { q: 'Comprate Patek Philippe usati?', a: 'Sì, puoi proporci un Patek Philippe: lo valutiamo di persona, con riservatezza, nella sede di Bologna o nel negozio di Medicina (BO). Si comincia con qualche foto e i dati.' },
      { q: 'Dove vendere un Patek Philippe a Bologna?', a: 'Da Orologi Famosi, con una sede riservata a Bologna su appuntamento e il negozio di Medicina (BO). Il primo esame si fa a distanza, la proposta dopo aver visto l’orologio.' },
      { q: 'Quanto vale un Patek Philippe Nautilus usato?', a: 'Dipende da referenza, materiale, condizioni, documenti e mercato del momento. Su un Nautilus anche lo stato del bracciale e delle superfici della cassa pesa molto. Va visto dal vivo per una cifra seria.' },
      { q: 'Posso vendere un Patek senza certificato?', a: 'Sì, si valuta anche senza. Patek Philippe rilascia estratti d’archivio su richiesta, utili per i pezzi più importanti: ne parliamo insieme se serve.' },
    ] },
  { brand: 'Audemars Piguet', slug: 'audemars-piguet', hero: IMG.tavolo,
    title: 'Vendere un Audemars Piguet usato: Royal Oak | Orologi Famosi',
    description: 'Valutiamo Audemars Piguet usati da privati: Royal Oak, Royal Oak Offshore, Code 11.59, vintage. Valutazione riservata e gratuita a Medicina (BO) e Bologna, pagamento immediato con bonifico.',
    lead: 'Il Royal Oak ha cambiato l’orologeria di lusso e continua a essere uno degli orologi più cercati. Proprio per questo, venderlo bene richiede un occhio esperto.',
    brief: 'Valutiamo Audemars Piguet usati da privati: Royal Oak, Royal Oak Offshore, Royal Oak Concept, Code 11.59 e i modelli vintage. Su questi orologi conta moltissimo lo stato delle superfici di cassa e bracciale integrato, oltre a referenza, documenti e revisioni.',
    collections: [
      { b: 'Royal Oak', t: 'Solo tempo, Jumbo extra-piatto, cronografo, Selfwinding, anche in oro e da donna.' },
      { b: 'Royal Oak Offshore', t: 'I cronografi sportivi, in acciaio, ceramica, carbonio e oro.' },
      { b: 'Code 11.59', t: 'La collezione più recente della casa.' },
      { b: 'Vintage e altri', t: 'Millenary, Jules Audemars, orologi classici e da tasca.' },
    ],
    matters: ['Satinature e smussi di cassa e bracciale: una lucidatura sbagliata li rovina.', 'Bracciale integrato con tutte le maglie.', 'Garanzia, certificato o estratto d’archivio.', 'Revisioni presso la casa.'],
    faqs: [
      { q: 'Comprate Audemars Piguet Royal Oak usati?', a: 'Sì, puoi proporci un Royal Oak o un altro Audemars Piguet: lo valutiamo di persona, con riservatezza, a Bologna o a Medicina (BO). Si comincia con foto e dati.' },
      { q: 'Quanto vale un Royal Oak usato?', a: 'Dipende da referenza, materiale, condizioni di cassa e bracciale, corredo e mercato. Su un Royal Oak la qualità delle superfici satinate e lucide pesa molto. La proposta arriva dopo averlo visto.' },
      { q: 'Un Royal Oak lucidato vale meno?', a: 'Spesso sì, se la lucidatura ha arrotondato gli spigoli o cancellato la satinatura. Non farlo lucidare prima della valutazione.' },
    ] },
  { brand: 'Panerai', slug: 'panerai', hero: IMG.banco,
    title: 'Vendere un Panerai usato: Luminor, Radiomir | Orologi Famosi',
    description: 'Compriamo Panerai usati da privati: Luminor, Luminor Marina, Luminor Due, Radiomir, Submersible. Valutazione gratuita a Medicina (BO) e Bologna, pagamento immediato con bonifico.',
    lead: 'Per valutare il tuo Panerai, cerca sulla garanzia la sigla PAM seguita dalle cifre. Se non trovi la carta, fotografa quadrante, lato della corona e fondello. Aggiungi una foto delle fibbie e dei cinturini che hai conservato.',
    brief: 'Puoi proporci il tuo Panerai: valutiamo Panerai usati da privati, Luminor, Luminor Marina, Luminor Due, Luminor GMT, Radiomir e Submersible. Contano il numero PAM, la serie, le condizioni della cassa e del ponte proteggi-corona, i cinturini originali e il corredo.',
    collections: [
      { b: 'Luminor e Luminor Marina', t: 'Con il ponte proteggi-corona, la linea più diffusa.' },
      { b: 'Luminor Due', t: 'La versione più sottile.' },
      { b: 'Radiomir', t: 'La cassa a cuscino con le anse a filo.' },
      { b: 'Submersible', t: 'I subacquei con la lunetta girevole, anche in bronzo e materiali tecnici.' },
    ],
    matters: ['Numero PAM e lettera della serie.', 'Cinturini originali e fibbia.', 'Garanzia e scatola, spesso con accessori.', 'Condizioni di cassa e quadrante.'],
    faqs: [
      { q: 'Comprate Panerai usati?', a: 'Puoi proporcelo: valutiamo Panerai usati da privati, di persona. Mandaci foto e numero PAM se lo conosci; la proposta arriva dopo averlo visto dal vivo.' },
      { q: 'Dove trovo il numero PAM del mio Panerai?', a: 'Sulla garanzia e di solito sul fondello. Se non lo trovi, lo riconosciamo noi dalle foto.' },
      { q: 'Quanto vale un Panerai Luminor usato?', a: 'Dipende da referenza, serie, condizioni e corredo. Con le foto facciamo un primo esame, la cifra dopo averlo visto.' },
    ] },
  { brand: 'IWC', slug: 'iwc', hero: IMG.banco,
    title: 'Vendere un IWC usato: Portoghese, Pilot | Orologi Famosi',
    description: 'Compriamo IWC usati da privati: Portoghese, Pilot’s Watch, Big Pilot, Portofino, Ingenieur, Aquatimer. Valutazione gratuita a Medicina (BO) e Bologna, pagamento immediato con bonifico.',
    lead: 'IWC è la casa di Sciaffusa che piace a chi ama la tecnica senza ostentazione. Portoghese e Pilot sono gli IWC che ci propongono più spesso.',
    brief: 'Valutiamo e acquistiamo IWC usati da privati: Portoghese (cronografo, 7 giorni, calendario annuale), Pilot’s Watch e Big Pilot, Portofino, Ingenieur, Aquatimer e Da Vinci. Contano referenza, calibro, condizioni, corredo e revisioni.',
    collections: [
      { b: 'Portoghese', t: 'Cronografo, Automatic 7 giorni, Calendario annuale.' },
      { b: 'Pilot’s Watch', t: 'Mark XVIII e successivi, Spitfire, Top Gun, Big Pilot.' },
      { b: 'Portofino e Da Vinci', t: 'Gli IWC più eleganti.' },
      { b: 'Ingenieur e Aquatimer', t: 'Sportivi, dal design di Genta ai subacquei.' },
    ],
    matters: ['Referenza e calibro (manifattura o base).', 'Cinturino o bracciale originali.', 'Garanzia e revisioni.', 'Condizioni di cassa e vetro.'],
    faqs: [
      { q: 'Comprate IWC usati?', a: 'Sì, valutiamo e acquistiamo IWC usati da privati. Si comincia con foto e dati, la proposta dopo averlo visto dal vivo a Medicina (BO) o a Bologna.' },
      { q: 'Quanto vale un IWC Portoghese usato?', a: 'Dipende da versione, referenza, condizioni e corredo. Il primo esame lo facciamo sulle foto, la cifra dopo averlo visto.' },
    ] },
  { brand: 'Jaeger-LeCoultre', slug: 'jaeger-lecoultre', hero: IMG.banco,
    title: 'Vendere un Jaeger-LeCoultre usato: Reverso, Master | Orologi Famosi',
    description: 'Compriamo Jaeger-LeCoultre usati da privati: Reverso, Master Control, Master Ultra Thin, Polaris, Memovox vintage. Valutazione gratuita a Medicina (BO) e Bologna, pagamento immediato.',
    lead: 'La “manifattura delle manifatture” ha prodotto movimenti per mezzo mondo dell’orologeria. Il Reverso, nato per i giocatori di polo, è il suo orologio più famoso.',
    brief: 'Valutiamo e acquistiamo Jaeger-LeCoultre usati da privati: Reverso in tutte le versioni, Master Control e Master Ultra Thin, Polaris, Rendez-Vous e i vintage come Memovox e Futurematic. Contano referenza, calibro, condizioni e corredo.',
    collections: [
      { b: 'Reverso', t: 'Classic, Tribute, Duoface, da uomo e da donna.' },
      { b: 'Master', t: 'Master Control, Master Ultra Thin, cronografi e calendari.' },
      { b: 'Polaris', t: 'Lo sportivo della casa, anche Memovox.' },
      { b: 'Rendez-Vous e vintage', t: 'Gli orologi da donna e i classici degli anni Cinquanta e Sessanta.' },
    ],
    matters: ['Referenza e calibro.', 'Condizioni della cassa reversibile, sul Reverso.', 'Garanzia e revisioni.', 'Cinturini originali e fibbia.'],
    faqs: [
      { q: 'Comprate Jaeger-LeCoultre Reverso usati?', a: 'Sì, valutiamo e acquistiamo Reverso e altri Jaeger-LeCoultre usati da privati. Mandaci foto e dati; la proposta arriva dopo averlo visto.' },
      { q: 'Un Memovox vintage si può vendere?', a: 'Sì, i Jaeger-LeCoultre vintage si valutano: contano originalità del quadrante e funzionamento della sveglia. Va visto dal vivo.' },
    ] },
  { brand: 'Breitling', slug: 'breitling', hero: IMG.banco,
    title: 'Vendere un Breitling usato: Navitimer, Chronomat | Orologi Famosi',
    description: 'Compriamo Breitling usati da privati: Navitimer, Chronomat, Superocean, Avenger, Premier, Emergency, vintage. Valutazione gratuita a Medicina (BO) e Bologna, pagamento immediato con bonifico.',
    lead: 'Il Navitimer con il regolo calcolatore è uno dei cronografi più riconoscibili mai fatti. Breitling ne ha fatti molti altri, dai Chronomat agli Emergency.',
    brief: 'Valutiamo e acquistiamo Breitling usati da privati: Navitimer, Chronomat, Superocean e Superocean Heritage, Avenger, Premier, Top Time, Emergency e i Breitling vintage. Contano referenza, calibro (manifattura B01 o base), condizioni e corredo.',
    collections: [
      { b: 'Navitimer', t: 'B01, automatici, GMT e i Navitimer vintage.' },
      { b: 'Chronomat', t: 'Dagli anni Ottanta a oggi, con il bracciale Rouleaux.' },
      { b: 'Superocean e Avenger', t: 'Subacquei e sportivi.' },
      { b: 'Premier, Top Time, Emergency', t: 'Riedizioni, classici e lo strumento con la radiobalisa.' },
    ],
    matters: ['Referenza e calibro.', 'Bracciale o cinturino originali.', 'Garanzia e revisioni.', 'Sull’Emergency: stato della trasmittente.'],
    faqs: [
      { q: 'Comprate Breitling usati?', a: 'Sì, valutiamo e acquistiamo Breitling usati da privati, moderni e vintage. Si comincia con foto e dati.' },
      { q: 'Quanto vale un Breitling Navitimer usato?', a: 'Dipende da versione, calibro, condizioni e corredo: un B01 recente e un Navitimer vintage sono orologi molto diversi. Prima esame sulle foto, cifra dopo averlo visto.' },
    ] },
  { brand: 'TAG Heuer', slug: 'tag-heuer', hero: IMG.banco,
    title: 'Vendere un TAG Heuer usato: Carrera, Monaco, Heuer | Orologi Famosi',
    description: 'Compriamo TAG Heuer usati da privati: Carrera, Monaco, Aquaracer, Autavia e Heuer vintage. Valutazione gratuita a Medicina (BO) e Bologna, pagamento immediato con bonifico.',
    lead: 'Carrera e Monaco sono legati alle corse e al cinema. E i vecchi Heuer, prima della fusione con TAG, sono tra i cronografi vintage più cercati.',
    brief: 'Valutiamo e acquistiamo TAG Heuer usati da privati: Carrera, Monaco, Aquaracer, Formula 1, Autavia e i cronografi Heuer vintage. Sui moderni contano calibro, condizioni e corredo; sui vintage l’originalità di quadrante e lancette.',
    collections: [
      { b: 'Carrera', t: 'Cronografi e solo tempo, anche Heuer 02 e riedizioni.' },
      { b: 'Monaco', t: 'La cassa quadrata, dai calibri 11 e 12 alle versioni moderne.' },
      { b: 'Aquaracer e Formula 1', t: 'Gli sportivi di tutti i giorni.' },
      { b: 'Heuer vintage', t: 'Carrera, Autavia, Monaco, Camaro, Silverstone degli anni Sessanta e Settanta.' },
    ],
    matters: ['Referenza e calibro.', 'Sui vintage: quadrante, lancette e lunetta originali.', 'Garanzia e revisioni.', 'Bracciale o cinturino originali.'],
    faqs: [
      { q: 'Comprate TAG Heuer usati?', a: 'Sì, valutiamo e acquistiamo TAG Heuer usati da privati, moderni e vintage.' },
      { q: 'Un cronografo Heuer vintage vale molto?', a: 'Alcune referenze sono molto ricercate, ma il valore dipende da originalità e condizioni. Mandaci le foto: ti diciamo se vale la pena vederlo.' },
    ] },
  { brand: 'Hublot', slug: 'hublot', hero: IMG.banco,
    title: 'Vendere un Hublot usato: Big Bang, Classic Fusion | Orologi Famosi',
    description: 'Compriamo Hublot usati da privati: Big Bang, Classic Fusion, Spirit of Big Bang, Square Bang. Valutazione gratuita a Medicina (BO) e Bologna, pagamento immediato con bonifico.',
    lead: 'Hublot ha portato la gomma accanto all’oro e alla ceramica. È un orologio che si nota, e che si valuta guardando bene materiali e cinturini.',
    brief: 'Puoi proporci il tuo Hublot: valutiamo Hublot usati da privati, Big Bang e Big Bang Unico, Classic Fusion, Spirit of Big Bang, Square Bang e le edizioni limitate. Contano referenza, materiale della cassa, cinturini originali, condizioni e corredo.',
    collections: [
      { b: 'Big Bang', t: 'Il cronografo della casa, anche Unico e in edizioni limitate.' },
      { b: 'Classic Fusion', t: 'Più sobrio, solo tempo e cronografo.' },
      { b: 'Spirit of Big Bang e Square Bang', t: 'Le casse a botte e quadrate.' },
    ],
    matters: ['Materiale: acciaio, titanio, ceramica, oro King Gold, carbonio.', 'Cinturini originali e chiusura deployante.', 'Garanzia e scatola.', 'Condizioni della lunetta e delle viti ad H.'],
    faqs: [
      { q: 'Comprate Hublot usati?', a: 'Puoi proporcelo: valutiamo Hublot usati da privati, di persona. Si comincia con foto e dati.' },
      { q: 'Quanto vale un Hublot Big Bang usato?', a: 'Dipende da referenza, materiale, condizioni, cinturini e corredo. Primo esame sulle foto, cifra dopo averlo visto.' },
    ] },
  { brand: 'Vacheron Constantin', slug: 'vacheron-constantin', hero: IMG.scrivania,
    title: 'Vendere un Vacheron Constantin usato: Overseas | Orologi Famosi',
    description: 'Valutiamo Vacheron Constantin usati da privati: Overseas, Patrimony, Traditionnelle, Fiftysix, Historiques. Valutazione riservata e gratuita a Medicina (BO) e Bologna, pagamento con bonifico.',
    lead: 'La manifattura ginevrina in attività ininterrotta dal 1755. Un Vacheron Constantin si valuta con la stessa cura con cui è stato costruito.',
    brief: 'Valutiamo Vacheron Constantin usati da privati: Overseas, Patrimony, Traditionnelle, Fiftysix, Historiques e i modelli vintage. Contano referenza, calibro, condizioni, documenti e revisioni presso la casa.',
    collections: [
      { b: 'Overseas', t: 'Lo sportivo con il bracciale integrato e i cinturini intercambiabili.' },
      { b: 'Patrimony e Traditionnelle', t: 'Gli orologi classici, anche con complicazioni.' },
      { b: 'Fiftysix e Historiques', t: 'Ispirazioni dagli archivi della casa.' },
      { b: 'Vintage', t: 'Orologi classici in oro dagli anni Quaranta in poi.' },
    ],
    matters: ['Referenza e calibro.', 'Punzone di Ginevra, dove previsto.', 'Bracciale e cinturini originali, sull’Overseas.', 'Certificato, garanzia o estratto d’archivio.'],
    faqs: [
      { q: 'Comprate Vacheron Constantin usati?', a: 'Sì, puoi proporci un Vacheron Constantin: lo valutiamo di persona, con riservatezza, a Bologna o a Medicina (BO).' },
      { q: 'Quanto vale un Vacheron Constantin Overseas usato?', a: 'Dipende da referenza, condizioni, bracciale e cinturini, documenti e mercato. Lo vediamo dal vivo per una cifra seria.' },
    ] },
];

/** Orologi veri passati da Orologi Famosi, con il link alla scheda originale del catalogo. */
function shelfFor(b) {
  const c = CATALOGO[b.slug];
  if (!c?.items?.length) return null;
  const sold = c.items.filter((i) => i.sold).length;
  return {
    nav: 'Passati dal nostro tavolo',
    h: `${b.brand} passati dal nostro tavolo`,
    p: `Alcuni ${b.brand} che abbiamo valutato, comprato e rivenduto${sold ? ': quelli segnati «Venduto» hanno già un nuovo proprietario' : ''}. Ogni foto porta alla scheda originale nel catalogo di Orologi Famosi.`,
    items: c.items,
    all: c.catalog, allLabel: `Tutti i ${b.brand} del catalogo, per chi vuole comprare →`,
  };
}

function brandPage(b) {
  const archive = archiveBrandRoute(b.brand);
  const route = `/vendi-${b.slug}/`;
  registerBrandPage(b.brand, route);
  return {
    id: `marchio-${b.slug}`, file: 'Guida.dc.html', route, link: `Vendi${b.slug.replace(/(^|-)(\w)/g, (_, __, c) => c.toUpperCase())}`,
    name: `Landing ${b.brand}`, landing: true, kind: 'landing', brand: b.brand, priority: 0.8,
    modified: b.modified, title: b.title, description: b.description, crumb: `Vendi il tuo ${b.brand} usato`, parent: { name: 'Tutti i marchi', route: R.marchi },
    data: {
      kicker: `Vendi il tuo ${b.brand}`, kickerSub: 'valutazione gratuita a Medicina (BO) e Bologna', crumb: b.brand, parentName: 'Tutti i marchi', parentHref: R.marchi,
      h1: `Vendi il tuo ${b.brand} usato`, lead: b.lead, brief: b.brief, brand: b.brand, hero: b.hero,
      points: ['Valutazione gratuita e senza impegno, fatta di persona da Salvatore.', 'Primo esame a distanza su foto, da tutta Italia.', 'Proposta dopo averlo visto dal vivo, pagamento immediato con bonifico.'],
      sections: [
        { id: 'collezioni', nav: 'Le collezioni', h: `I ${b.brand} che valutiamo`, list: b.collections, note: `Il tuo ${b.brand} non è in elenco? Proponilo lo stesso nella richiesta. Questa pagina è per chi vende: se cerchi un orologio da comprare, il catalogo è su venditaorologiusati.it.` },
        { id: 'valutazione', nav: 'Cosa conta', h: `Cosa conta nella valutazione di un ${b.brand}`, p: ['Ogni orologio si valuta singolarmente, ma su questo marchio guardiamo con particolare attenzione:'], bullets: b.matters },
        { id: 'come', nav: 'Come funziona', h: 'Come funziona',
          list: [
            { b: '1. Ci scrivi', t: `Con la scheda online o su WhatsApp: modello, condizioni, corredo e qualche foto del tuo ${b.brand}.` },
            { b: '2. Primo esame', t: 'Salvatore guarda foto e dati e ti risponde nel canale che preferisci.' },
            { b: '3. Lo vediamo insieme', t: 'Nel negozio di Medicina (BO) o nella sede riservata di Bologna, su appuntamento. La proposta arriva lì, e decidi tu.' },
            { b: '4. Pagamento', t: 'Se accetti, ti paghiamo subito con bonifico sul conto che scegli.' },
          ], note: 'Se sei lontano e non puoi venire, organizziamo noi il ritiro con un corriere specializzato nel trasporto di valori, gratis per te.' },
      ],
      faqs: withMapFaqs(route, [...b.faqs,
        { q: `Dove vendere un ${b.brand} usato in Emilia-Romagna?`, a: `Puoi proporlo a ${FATTI}. Si comincia online con le foto, la verifica e la proposta si fanno dal vivo. Da tutta la regione, e da tutta Italia, il ritiro con corriere specializzato è gratuito se non puoi venire.` },
        { q: 'La valutazione mi obbliga a vendere?', a: 'No. La valutazione è gratuita, a distanza e dal vivo. Dopo aver ascoltato la proposta decidi tu, con calma.' },
      ]),
      examples: b.examples?.length ? b.examples : undefined,
      requestMode: b.examples ? 'foto' : undefined,
      shelf: shelfFor(b),
      related: [...(archive ? [{ href: archive, t: `${b.brand} acquistati`, d: 'Guarda gli esemplari del nostro archivio fotografico.' }] : []), card.valore, card.dove, card.marchi, card.regione],
      ctaH: `Raccontaci il tuo ${b.brand}`,
      ctaP: 'Mandaci qualche foto con la scheda o su WhatsApp. Facciamo un primo esame a distanza e ti rispondiamo noi, senza impegno.',
    },
  };
}

// ------------------------------------------------------------------ tutti i marchi

const ALTRI = [
  { b: 'A. Lange & Söhne', t: 'Lange 1, Saxonia, Datograph, Zeitwerk, Odysseus.' },
  { b: 'Breguet', t: 'Classique, Marine, Type XX, Tradition, Reine de Naples.' },
  { b: 'Blancpain', t: 'Fifty Fathoms, Villeret, Léman.' },
  { b: 'Chopard', t: 'Happy Sport, Alpine Eagle, L.U.C, Mille Miglia.' },
  { b: 'Grand Seiko', t: 'Spring Drive, Hi-Beat, i quadranti Snowflake e le serie stagionali.' },
  { b: 'Ulysse Nardin', t: 'Marine, Diver, Freak.' },
  { b: 'Girard-Perregaux', t: 'Laureato, 1966, Tre Ponti.' },
  { b: 'Piaget', t: 'Polo, Altiplano, Possession.' },
  { b: 'Montblanc', t: '1858, Heritage, Star Legacy.' },
  { b: 'Hermès e Chanel', t: 'Arceau, H08, Cape Cod; J12, Première, Boy·Friend.' },
  { b: 'Richard Mille', t: 'Le referenze RM sportive e da donna.' },
];

const marchiHub = {
  id: 'marchi', file: 'Guida.dc.html', route: R.marchi, link: 'TuttiMarchi', name: 'Tutti i marchi', kind: 'hub', priority: 0.8,
  title: 'Quali orologi usati compriamo: tutti i marchi | Orologi Famosi',
  description: 'Rolex, Patek Philippe, Audemars Piguet, Omega, Cartier, Tudor, Panerai, IWC, Jaeger-LeCoultre, Vacheron Constantin e tutti gli orologi di alta gamma: valutazione gratuita a Medicina (BO) e Bologna.',
  crumb: 'Tutti i marchi',
  data: {
    kicker: 'Tutti i marchi', kickerSub: 'gli orologi che valutiamo', crumb: 'Tutti i marchi', hero: IMG.velluto,
    h1: 'Gli orologi che valutiamo e compriamo',
    lead: 'Lavoriamo ogni giorno con i grandi nomi dell’orologeria, dai Rolex d’acciaio alle complicazioni ginevrine. Qui trovi i marchi che vediamo più spesso e cosa conta per ognuno.',
    brief: 'Valutiamo e compriamo da privati orologi di alta gamma di tutti i principali marchi: Rolex, Patek Philippe, Audemars Piguet, Vacheron Constantin, Omega, Cartier, Tudor, Panerai, IWC, Jaeger-LeCoultre, Breitling, TAG Heuer, Hublot e molti altri. Se il tuo marchio non è in elenco, proponilo lo stesso: lo guarda Salvatore.',
    points: ['Per ogni marchio contano referenza, condizioni, originalità e corredo.', 'La valutazione è gratuita, a distanza e dal vivo.', 'Pagamento immediato con bonifico, se accetti la proposta.'],
    sections: [
      { id: 'pagine', nav: 'I marchi principali', h: 'I marchi con una pagina dedicata', p: ['Per questi marchi abbiamo scritto cosa guardiamo, collezione per collezione.'],
        list: [
          { b: 'Rolex', href: R.rolex, t: 'Submariner, Datejust, GMT-Master II, Daytona, Explorer, anche vintage.' },
          { b: 'Omega', href: R.omega, t: 'Speedmaster, Seamaster, Constellation, De Ville.' },
          { b: 'Cartier', href: R.cartier, t: 'Santos, Tank, Panthère, Ballon Bleu, anche al quarzo.' },

        ] },
      { id: 'alta', nav: 'Alta orologeria', h: 'Alta orologeria: proponi anche questi', p: ['Sono orologi che vediamo meno spesso ma che valutiamo con la stessa cura, di persona e con riservatezza.'], list: ALTRI },
    ],
    faqs: [
      { q: 'Comprate orologi usati di qualsiasi marca?', a: 'Puoi proporre qualsiasi marca di fascia alta. Lavoriamo ogni giorno con Rolex, Omega, Cartier, Tudor e i grandi marchi svizzeri; se il tuo non è in elenco, indicalo lo stesso nella richiesta.' },
      { q: 'Comprate orologi Patek Philippe e Audemars Piguet?', a: 'Sì, puoi proporceli: li valutiamo di persona, con riservatezza, nella sede di Bologna o nel negozio di Medicina (BO).' },
      { q: 'Comprate orologi da donna?', a: 'Sì: Cartier, Rolex, Chopard, Bulgari, Jaeger-LeCoultre e altri. Valgono le stesse regole: foto, primo esame, proposta dopo averlo visto.' },
      { q: 'Comprate orologi d’epoca?', a: 'Sì, anche i vintage. Contano originalità di quadrante e lancette e le condizioni: si verificano dal vivo.' },
    ],
    related: [card.valore, card.dove, card.regione, card.eredita],
  },
};

// ------------------------------------------------------------------ Emilia-Romagna

const PROVINCE = [
  { id: 'bologna', nav: 'Bologna', h: 'Dove vendere un orologio a Bologna',
    p: ['Per una valutazione in città, chiedi un appuntamento con Salvatore Agresta. Indica il giorno e l’orario che preferisci. Ricevi l’indirizzo della sede riservata alla conferma della visita.'],
    list: [
      { b: 'Richiedi una visita a Bologna', href: R.richiesta + '?via=visita&sede=bologna', t: 'Trovi già selezionata la sede di Bologna. Puoi indicare il tuo orario anche senza avere le foto.' },
      { b: 'Visita il negozio a Medicina', href: R.richiesta + '?via=visita&sede=medicina', t: 'Via Licurgo Fava 421, Centro Commerciale Medici. Se conservi scatola, garanzia o maglie aggiuntive, portale con te.' }
    ] },
  { id: 'imola', nav: 'Imola', h: 'Da Imola al negozio di Medicina',
    p: ['Da Imola, Castel Guelfo o Dozza puoi mandare la foto del quadrante prima di metterti in viaggio. Salvatore ti indica se serve vedere anche il retro, il bracciale o i documenti.'],
    list: [
      { b: 'Chiedi un appuntamento a Medicina', href: R.richiesta + '?via=visita&sede=medicina', t: 'Il lunedì il negozio apre nel pomeriggio. Da martedì a sabato puoi proporre anche la mattina.' },
      { b: 'Percorso da Imola', href: 'https://www.google.com/maps/dir/?api=1&origin=Imola&destination=Via+Licurgo+Fava+421+Medicina+BO', t: 'Apri le indicazioni per il negozio in Via Licurgo Fava 421.' }
    ] },
  { id: 'ferrara', nav: 'Ferrara', h: 'Valutazione da Ferrara e provincia',
    p: ['Se abiti a Ferrara, Cento o Argenta, puoi iniziare con le immagini da casa e decidere dopo il primo esame se venire a Medicina o a Bologna. Se l’orologio interessa e non puoi spostarti, puoi concordare un ritiro gratuito con corriere specializzato.'],
    list: [
      { b: 'Invia le foto da Ferrara', href: R.richiesta + '?via=foto', t: 'Una foto frontale è sufficiente per iniziare. Per una collezione, aggiungi uno scatto di insieme.' },
      { b: 'Come concordare il ritiro', href: R.lontano + '#ritiro', t: 'Chiarisci con Salvatore le modalità di trasporto e di eventuale restituzione prima di preparare il pacco.' }
    ] },
  { id: 'ravenna', nav: 'Ravenna', h: 'Ravenna e la Romagna bassa', p: ['Da Ravenna, Lugo, Faenza, Massa Lombarda, Conselice, Bagnacavallo e Cervia il primo esame si fa a distanza. Per la verifica dal vivo il negozio di Medicina (BO) è la sede più vicina; in alternativa c’è il ritiro con corriere specializzato, gratuito.'] },
  { id: 'forli-cesena', nav: 'Forlì-Cesena', h: 'Forlì e Cesena', p: ['Da Forlì, Cesena, Cesenatico e dal resto della provincia si comincia con le foto. Se l’orologio ci interessa, ci vediamo a Medicina (BO) o a Bologna su appuntamento, oppure lo ritiriamo noi con un corriere specializzato.'] },
  { id: 'rimini', nav: 'Rimini', h: 'Rimini e la riviera', p: ['Da Rimini, Riccione, Cattolica, Santarcangelo e dalla Valmarecchia vale lo stesso percorso: primo esame a distanza, poi verifica dal vivo a Medicina (BO) o a Bologna, oppure ritiro con corriere specializzato nel trasporto di valori, gratis per te.'] },
  { id: 'modena', nav: 'Modena', h: 'Da Modena, Carpi e Sassuolo',
    p: ['Se passi da Bologna per lavoro, puoi proporre a Salvatore un giorno e una fascia oraria per vedere l’orologio nella sede riservata. Aspetta la conferma della visita prima di partire.'],
    list: [
      { b: 'Proponi un orario a Bologna', href: R.richiesta + '?via=visita&sede=bologna', t: 'La sede è su appuntamento. Puoi modificare la tua preferenza nella scheda.' },
      { b: 'Fai valutare l’orologio da Modena', href: R.lontano, t: 'Se preferisci restare a casa, verifica prima con Salvatore se è possibile organizzare il ritiro.' }
    ] },
  { id: 'reggio-emilia', nav: 'Reggio Emilia', h: 'Reggio Emilia e provincia', p: ['Da Reggio Emilia, Scandiano, Correggio, Guastalla e dall’Appennino reggiano il primo esame si fa sulle foto. Poi appuntamento a Bologna o a Medicina (BO), oppure ritiro con corriere specializzato, gratuito.'] },
  { id: 'parma', nav: 'Parma', h: 'Parma e provincia', p: ['Da Parma, Fidenza, Salsomaggiore e dalla provincia si comincia online. Se non vuoi fare la strada fino a Bologna, organizziamo noi il ritiro con un corriere specializzato nel trasporto di valori, gratis per te; la proposta arriva dopo che Salvatore ha visto l’orologio.'] },
  { id: 'piacenza', nav: 'Piacenza', h: 'Piacenza e provincia', p: ['Anche da Piacenza, Castel San Giovanni e Fiorenzuola il percorso è lo stesso: foto e dati a distanza, poi verifica dal vivo a Bologna o a Medicina (BO), oppure ritiro con corriere specializzato, gratis per te.'] },
];

const regione = {
  id: 'emilia-romagna', file: 'Guida.dc.html', route: R.regione, link: 'EmiliaRomagna', name: 'Emilia-Romagna', kind: 'guide', modified: '2027-01-02', priority: 0.8,
  title: 'Vendere un orologio usato in Emilia-Romagna | Orologi Famosi',
  description: 'Valutazione gratuita a Bologna su appuntamento o in negozio a Medicina. Come iniziare da Imola, Modena e Ferrara e quando concordare il ritiro.',
  crumb: 'Emilia-Romagna', about: ['Emilia-Romagna', 'vendere orologio Bologna', 'compro orologi Emilia-Romagna'],
  data: {
    kicker: 'Emilia-Romagna', kickerSub: 'da Piacenza a Rimini', crumb: 'Emilia-Romagna', hero: IMG.scrivania,
    h1: 'Vendere un orologio usato in Emilia-Romagna',
    lead: 'Invia una foto da casa o scegli dove incontrare Salvatore. A Bologna riceviamo su appuntamento, a Medicina trovi il negozio in Via Licurgo Fava 421.',
    updated: 'gennaio 2027', requestMode: 'foto', requestLabel: 'Invia una foto',
    brief: 'Da Imola, Ferrara, Modena e dalle altre province puoi richiedere un primo esame gratuito a distanza. Per la proposta di acquisto Salvatore verifica l’orologio dal vivo. Se accetti, ricevi il pagamento con bonifico.',
    points: ['Negozio: Via Licurgo Fava 421, Medicina (BO), presso il Centro Commerciale Medici.', 'Bologna: sede riservata, solo su appuntamento.', 'Orari del negozio: lunedì 15–19, da martedì a sabato 9:30–13 e 15:30–19.'],
    sections: [
      { id: 'come', nav: 'Come funziona', h: 'Come funziona, da qualsiasi città',
        list: [
          { b: '1. Da casa', t: 'Scheda online o WhatsApp al 379 154 9804: marca, modello, foto, corredo.' },
          { b: '2. Primo esame', t: 'Salvatore guarda foto e dati e ti risponde nel canale che preferisci.' },
          { b: '3. Dal vivo', t: 'A Medicina (BO) o a Bologna su appuntamento. Oppure ritiro con corriere specializzato, gratuito.' },
          { b: '4. Proposta e pagamento', t: 'La proposta arriva dopo la verifica. Se accetti, bonifico immediato.' },
        ] },
      ...PROVINCE,
    ],
    faqs: [
      { q: 'Dove vendere un orologio usato in Emilia-Romagna?', a: `Puoi proporlo a ${FATTI}. Si comincia online da qualsiasi provincia; la verifica si fa dal vivo oppure con il ritiro gratuito tramite corriere specializzato.` },
      { q: 'Chi compra Rolex usati a Modena, Parma o Reggio Emilia?', a: 'Orologi Famosi valuta e compra Rolex e altri orologi di alta gamma anche da chi vive nell’Emilia occidentale: il primo esame si fa sulle foto, poi ci vediamo a Bologna o organizziamo noi il ritiro con un corriere specializzato, gratis per te.' },
      { q: 'Vendere un orologio a Rimini o Riccione: come si fa?', a: 'Ci mandi foto e dati con la scheda o su WhatsApp. Se l’orologio ci interessa, scegli se venire a Medicina (BO) o a Bologna, oppure lo ritiriamo noi con un corriere specializzato nel trasporto di valori.' },
      { q: 'Devo per forza venire a Bologna?', a: 'No. Se non puoi venire, organizziamo noi il ritiro con un corriere specializzato nel trasporto di valori, gratis per te. La proposta arriva dopo che Salvatore ha visto l’orologio.' },
      { q: 'Il ritiro con corriere è assicurato?', a: 'Usiamo un corriere specializzato nel trasporto di valori, e il ritiro è gratuito per te. I dettagli te li diamo quando organizziamo la spedizione.' },
      { q: 'Si può vendere da fuori regione?', a: 'Sì, da tutta Italia: il primo esame è a distanza e il ritiro con corriere specializzato è gratuito se non puoi venire.' },
    ],
    related: [card.dove, card.valore, card.lontano, card.sicuro],
  },
};

// ------------------------------------------------------------------ indice delle guide

const hub = {
  id: 'guide', file: 'Guida.dc.html', route: R.guide, link: 'Guide', name: 'Guide', kind: 'hub', priority: 0.8, modified: '2026-12-28',
  title: 'Guide per vendere un orologio usato | Orologi Famosi',
  description: 'Le guide di Orologi Famosi per vendere un orologio usato: valutazione, referenza, documenti, ritiro da tutta Italia, collezioni, permuta e pagamento.',
  crumb: 'Guide',
  data: {
    kicker: 'Guide', kickerSub: 'valutare e vendere', crumb: 'Guide', hero: IMG.movimento,
    h1: 'Come vendo il mio orologio?',
    lead: 'Scegli da dove partire: capire quale orologio hai, preparare le foto o decidere come venderlo.',
    brief: 'Orologi Famosi valuta e acquista orologi usati da privati. Salvatore Agresta esamina le foto, poi verifica l’orologio di persona prima dell’eventuale offerta. Puoi cominciare anche se non conosci il modello, ti manca il corredo o abiti lontano.',
    points: [],
    sections: [
      { id: 'elenco', nav: 'Partire dalle foto', h: 'Che orologio ho e quanto può valere?',
        list: [card.identifica, card.valore, card.datejust, card.submariner, card.gmt, card.speedmaster, card.blackBay, card.santos, card.foto, card.marchi, card.archivio].map(({ t, href, d }) => ({ b: t, href, t: d })) },
      { id: 'situazioni', nav: 'Corredo e condizioni', h: 'Se è ereditato, vintage, fermo o senza documenti',
        list: [card.eredita, card.corredo, card.fermo, card.vintage, card.oro].map(({ t, href, d }) => ({ b: t, href, t: d })) },
      { id: 'vendita', nav: 'Scegliere come vendere', h: 'Dove vendo, come avviene il ritiro e quando incasso?',
        list: [card.dove, card.lontano, card.regione, card.sicuro, card.permuta, card.collezione].map(({ t, href, d }) => ({ b: t, href, t: d })) },
    ],
    updated: 'dicembre 2026',
  },
};

function guidePage(g) {
  return {
    id: `guida-${g.slug}`, file: 'Guida.dc.html', route: g.route, link: g.link, name: g.data.h1, kind: 'guide', priority: 0.7,
    title: g.title, description: g.description, crumb: g.crumb, parent: { name: 'Guide', route: R.guide }, about: g.about,
    published: g.published, modified: g.modified || g.published,
    data: {
      ...g.data, crumb: g.crumb, parentName: 'Guide', parentHref: R.guide, hero: g.hero,
      updated: (g.modified || g.published)?.startsWith('2027-01') ? 'gennaio 2027' : (g.modified || g.published ? 'dicembre 2026' : undefined),
      faqs: withMapFaqs(g.route, g.data.faqs || []),
    },
  };
}

regione.data.faqs = withMapFaqs(R.regione, regione.data.faqs);

const valuationPage = expand({ brands, IMG, guide, R, hub, card });
addComparisons({ brands, IMG, guide, R, hub, card });
addModelGuides({ brands, guide, R, hub, card });
const matches = new Map();
// A reference can be offered from the archive only if it was selected for a page.
// A model comparison takes precedence over the generic brand page.
for (const b of brands) {
  for (const ex of b.examples || []) matches.set(ex.href, { request: ex.request, label: ex.label });
}
for (const g of guide) {
  for (const ex of g.data.examples || []) matches.set(ex.href, { request: ex.request, label: ex.label, route: g.route });
}
const finder = finderIndex(R.richiesta, matches);
guide.find(g => g.route === R.identifica).data.finder = finder;
valuationPage.data.sections[0].list.push({
  b: 'Cerca il modello tra le foto', href: R.identifica + '#cerca',
  t: 'Inserisci la sigla sulla garanzia o il nome sul quadrante e confronta gli esemplari del nostro archivio.'
});
marchiHub.modified = '2027-01-02';
marchiHub.data.sections[0].list.push(...brands.map(b => ({
  b: b.brand, href: '/vendi-' + b.slug + '/', t: b.collections.map(c => c.b).join(', ') + '.'
})));
export const CONTENT_PAGES = [
  valuationPage,
  hub, ...guide.map(guidePage), regione, marchiHub, ...brands.map(brandPage),
  ...archivePages({ routes: R, matches, hero: IMG.movimento, brandGuides: new Map([
    ['rolex', { href: R.datejust, t: 'Valutare un Rolex Datejust', d: 'Sei Datejust a confronto.' }],
    ['omega', card.speedmaster],
    ['cartier', card.santos],
    ...brands.map(brand => [brand.slug, brand.slug === 'tudor' ? card.blackBay : { href: `/vendi-${brand.slug}/`, t: `Valutare un ${brand.brand}`, d: 'Quali dettagli verificare prima di proporre il tuo.' }]),
  ]) }),
];
export const CONTENT_ROUTES = R;

export const HERO_ALT = ALT;

/** Testo semplice di tutte le pagine di contenuto, per llms-full.txt. */
export function llmsFull(site) {
  const out = ['# Orologi Famosi · testo completo delle guide e delle pagine marchio', ''];
  for (const p of CONTENT_PAGES) {
    const d = p.data;
    out.push(`## ${d.h1}`, `${site}${p.route}`, '', d.lead, '', d.brief, '');
    for (const ex of d.examples || []) out.push(`- [${ex.alt}](${ex.href})`);
    for (const pt of d.points || []) out.push(`- ${pt}`);
    for (const sec of d.sections || []) {
      out.push('', `### ${sec.h}`);
      for (const para of sec.p || []) out.push(para);
      for (const li of sec.list || []) out.push(`- ${li.href ? `[${li.b}](${new URL(li.href, site).href})` : li.b}: ${li.t}`);
      for (const b of sec.bullets || []) out.push(`- ${b}`);
      for (const r of sec.table?.rows || []) out.push(`- ${r.k}: ${r.v.join(' · ')}`);
      if (sec.note) out.push(sec.note);
    }
    if (d.shelf?.items?.length) { out.push('', `### ${d.shelf.h}`); for (const w of d.shelf.items) out.push(`- ${w.t}${w.sold ? ' (venduto)' : ''}: ${w.href}`); }
    for (const group of d.archive?.links || []) out.push(`- [${group.name}](${site}${group.href}) · ${group.count}`);
    for (const group of d.archive?.groups || []) {
      out.push('', `### ${group.name}`);
      for (const watch of group.watches) out.push(`- [${watch.title}](${watch.href})${watch.facts ? ` · ${watch.facts}` : ''}`);
    }
    if (d.faqs?.length) { out.push('', '### Domande frequenti'); for (const f of d.faqs) out.push(`- ${f.q} ${f.a}`); }
    out.push('', '');
  }
  return out.join('\n');
}
