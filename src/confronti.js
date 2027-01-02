import { archiveBrandRoute, referenceExamples } from './archivio.js';

// Labels and observations refer to specific photographed purchases, not a price list.
const models = [
  {
    brand: 'Mido', model: 'Multifort TV Big Date', key: 'mido-multifort-tv-big-date', collection: 'Multifort TV Big Date',
    heading: 'Mido Multifort TV Big Date blu o verde?',
    lead: 'A parità di misura, tre cifre della referenza distinguono i due Multifort che abbiamo acquistato. Sulla garanzia, cerca il gruppo che precede gli ultimi due zeri.',
    rows: [[143, 'Multifort TV Big Date', 'Blu · 041'], [208, 'Multifort TV Big Date', 'Verde · 091']],
    column: 'Quadrante',
    focus: 'Dove leggere 041 e 091',
    detail: 'Nel codice M049.526.11.041.00 il gruppo 041 corrisponde al quadrante blu in foto. Nel secondo esempio, M049.526.11.091.00, il gruppo 091 accompagna il verde. Conserva anche le altre cifre per distinguere la configurazione completa.',
    ask: 'Come fotografare il quadrante se sembra quasi nero?',
    answer: 'Tieni il telefono parallelo al vetro vicino a una finestra. Scatta una seconda foto inclinando il polso, così si vede il colore intorno al grande datario. Includi i quattro angoli della cassa e la prima maglia del bracciale.'
  },
  {
    brand: 'Tudor', model: 'Ranger', key: 'tudor-ranger', collection: 'Ranger e Heritage',
    heading: 'Tudor Ranger, cosa cambia tra due 79950?',
    lead: 'Abbiamo acquistato due Ranger 79950 in acciaio da 39 mm, uno del 2022 e uno del 2023. Se hai la stessa referenza, per il confronto più utile metti sul tavolo anche ciò che hai tolto dal polso.',
    rows: [[23,'Ranger','Acciaio'],[33,'Ranger','Acciaio'],[251,'Ranger','Dune White']],
    focus: 'La sigla completa del Ranger',
    detail: 'Il terzo esemplare è il Dune White del 2026. La sua scheda riporta M79950-0008. Se sulla tua carta vedi una lettera iniziale o un suffisso dopo il trattino, copiali insieme alle cifre. La sola misura non distingue questi tre Ranger.',
    ask: 'Ho alternato bracciale e cinturino. Quale fotografo?',
    answer: 'Mostra prima l’orologio come lo porti oggi. In una seconda foto metti bracciale, cinturino, fibbia e maglie di ricambio vicini. Indica cosa faceva parte del corredo al momento dell’acquisto.',
  },
  {
    brand: 'Tudor', model: 'Royal', key: 'tudor-royal', collection: 'Royal',
    heading: 'Tudor Royal da 38 o 41 mm',
    lead: 'Il Royal color salmone del nostro archivio misura 38 mm e porta il codice 28500. Sul 28600 blu da 41 mm, oltre alla data, trovi il giorno della settimana in alto.',
    rows: [[155,'Royal','Salmone'],[103,'Royal','Blu, giorno e data']],
    focus: 'Data, giorno e indici sul quadrante',
    detail: 'Tieni il 12 in alto e inquadra il quadrante fino al bordo della lunetta. Sul 28600 che vedi qui la finestra del giorno occupa la parte superiore. Lascia leggibili anche gli indici, soprattutto se la tua versione monta pietre.',
    ask: 'Quanto incide un bracciale già accorciato?',
    answer: 'Per capire quali parti sono presenti ci servono una vista del bracciale disteso, una della chiusura e il numero delle maglie sciolte. Se non le trovi, indica a quale polso si adatta adesso.',
  },
  {
    brand: 'Longines', model: 'Conquest', key: 'longines-conquest', collection: 'Conquest',
    heading: 'Longines Conquest blu, nero e cronografo',
    lead: 'Due Conquest blu da 41 mm sembrano identici a una prima occhiata. In archivio uno è registrato come L38304926 e l’altro come L3.830.4.92.9. Anche dopo aver tolto i punti, cambia l’ultima cifra.',
    rows: [[183,'Conquest','Blu'],[184,'Conquest','Nero'],[226,'Conquest','Blu'],[153,'Conquest Chronograph','Ski Edition']],
    focus: 'Perché serve anche l’ultima cifra',
    detail: 'Una foto frontale può confermare il colore, ma da sola lascia aperta la scelta fra le due versioni blu. Cerca sulla garanzia il codice completo e confronta l’attacco del cinturino con le foto. Sul cronografo Ski Edition da 42 mm mostra anche i pulsanti accanto alla corona.',
    ask: 'La carta riporta una referenza più lunga del fondello. Quale uso?',
    answer: 'Riporta il codice della carta e aggiungi un dettaglio del fondello alla scheda. Se hai cambiato bracciale, scrivi quale montava il Conquest all’acquisto.',
  },
  {
    brand: 'IWC', model: 'Pilot’s Watch', key: 'iwc-pilot', collection: 'Pilot’s Watch',
    heading: 'IWC Pilot, dal Fliegerchronograph al Mark XVIII',
    lead: 'Sotto il nome Pilot si incontrano orologi molto diversi. Sul nostro tavolo sono passati un cronografo da 36 mm del 1993, un Mark XVIII da 40 mm e un cronografo blu da 43 mm.',
    rows: [[233,'Fliegerchronograph','Mecaquartz'],[210,'Pilot’s Watch Mark XVIII','Automatico'],[154,'Pilot’s Watch Chronograph','Automatico']],
    column: 'Movimento',
    focus: 'Il dettaglio che distingue il 3741',
    detail: 'La scheda del nostro 3741 riporta il calibro 631, con base al quarzo e modulo cronografico meccanico. Se il tuo è fermo, una vecchia ricevuta del cambio pila può essere un indizio utile. Per gli altri due esemplari confronta prima le sigle IW327009 e IW378003.',
    ask: 'Sul mio IWC leggo solo quattro cifre. Aggiungo IW?',
    answer: 'Trascrivi la sigla così come appare sui documenti. Se leggi un altro codice sul retro, allega anche quello in foto. Per la richiesta iniziale lascia la cassa chiusa.',
  },
  {
    brand: 'Omega', model: 'Seamaster', key: 'omega-seamaster',
    heading: 'Omega Seamaster, Diver 300M, GMT o cronografo?',
    lead: 'La scritta Seamaster compare su tutti e tre gli orologi qui sotto. Per capire quale confrontare con il tuo, guarda le lancette al centro, i piccoli contatori e la scala sul bordo.',
    rows: [[30,'Seamaster Diver 300M','Acciaio'],[206,'Seamaster GMT','Acciaio'],[218,'Seamaster Chronograph','Titanio']],
    column: 'Cassa',
    focus: 'Quando due Seamaster hanno la stessa misura',
    detail: 'Il GMT 2534.50.00 e il cronografo in titanio 2298.80.00 misurano entrambi 41 mm. Sul primo cerca la scala delle 24 ore. Sul secondo osserva i contatori e fotografa i pulsanti. Il Diver 300M da 42 mm ha una referenza più lunga, 210.32.42.20.04.001.',
    ask: 'Ho usato il Seamaster in acqua. Quali documenti possono servire?',
    answer: 'Se hai la ricevuta dell’ultima prova di impermeabilità o di una revisione, fotografane data e interventi. Segnala eventuali infiltrazioni passate. Non serve fare una prova in acqua per inviarci la scheda.',
  },
  {
    brand: 'Cartier', model: 'Tank', key: 'cartier-tank',
    heading: 'Cartier Tank Must, Solo e Française',
    lead: 'Il Tank Solo e il Tank Must possono sembrare molto simili in una fotografia ritagliata. Lascia visibili corona, anse e cinturino. Sul Tank Française mostra anche come il bracciale si unisce alla cassa.',
    rows: [[64,'Tank Solo','Quarzo'],[92,'Tank Must','Quarzo'],[149,'Tank Must','Quarzo'],[180,'Tank Française','Automatico']],
    column: 'Movimento',
    focus: 'Una o due misure sulla scheda?',
    detail: 'Le due schede Tank Must riportano 29,5 × 22 e 33,7 × 25,5 mm. Se sulla tua ricevuta trovi una sola misura, indica se si tratta di altezza o larghezza. Sui nostri esemplari la sigla WSTA0051 distingue il più piccolo dal WSTA0052.',
    ask: 'Il Tank è fermo da anni. Compro subito una pila?',
    answer: 'Mandaci prima una foto del retro. I tre esemplari al quarzo in tabella hanno esigenze diverse dal Française automatico 2302. Scrivi da quanto tempo è fermo e se hai ricevute di manutenzione.',
  },
  {
    brand: 'Rolex', model: 'Explorer', key: 'rolex-explorer',
    heading: 'Rolex Explorer ed Explorer II a confronto',
    lead: 'Sul nostro Explorer 124270 da 36 mm i numeri 3, 6 e 9 aiutano a riconoscere il quadrante. Sull’Explorer II 16570 i primi indizi sono la lunetta con le 24 ore e la data.',
    rows: [[72,'Explorer','Acciaio'],[111,'Explorer','Acciaio'],[101,'Explorer II','Polar'],[242,'Explorer II','Nero']],
    focus: 'Due quadranti per la stessa referenza',
    detail: 'Nel nostro archivio il 16570 del 1991 ha il quadrante chiaro, quello del 2006 lo ha nero. Una referenza può quindi corrispondere a esemplari visivamente diversi. Sul modello a tre lancette confronta anche la misura, 36 mm per il 124270 e 39 per il 214270.',
    ask: 'Serve togliere il bracciale per leggere il codice?',
    answer: 'Puoi iniziare con le foto del quadrante, della lunetta e della chiusura. Se non hai i documenti lascia il campo della referenza vuoto. Salvatore la verificherà con l’orologio in mano.',
  },
  {
    brand: 'Rolex', model: 'Air-King', key: 'rolex-air-king',
    heading: 'Rolex Air-King da 34 e 40 mm',
    lead: 'Una lettera distingue il 14000 dal 14000M. In archivio entrambi misurano 34 mm, come il 114200. Il 126900 del 2025 arriva a 40 mm.',
    rows: [[182,'Air-King','Acciaio'],[241,'Air-King','Quadrante nero'],[129,'Air-King','Quadrante argentato'],[160,'Air-King','Con corredo']],
    focus: 'Come riconoscere il proprio Air-King',
    detail: 'Cerca sulla garanzia la M subito dopo 14000. In mancanza della carta, fotografa in luce diffusa il quadrante fino alla minuteria esterna e includi la parte finale del bracciale. Se hai un 126900, riprendi anche le protezioni ai lati della corona.',
    ask: 'La scatola riporta un codice diverso. Lo inserisco nella scheda?',
    answer: 'Tienilo separato da quello dell’orologio. Puoi inviare una foto dell’etichetta della scatola insieme al quadrante e alla garanzia. Indica se hai ricevuto gli accessori in un secondo momento.',
  },
];

export function addComparisons({ brands, IMG, guide, R, hub, card }) {
  const section = hub.data.sections.find(s => s.id === 'confronti');
  const links = section.list = [...section.list];
  for (const item of models) {
    const { brand, model, key, heading, lead, rows, focus, detail, ask, answer } = item;
    const name = brand + ' ' + model;
    const route = R.guide + 'valutare-' + key + '/';
    const examples = rows.flatMap(([id, label]) => referenceExamples(brand, label, [id]));
    const brandPage = brands.find(b => b.brand === brand);
    const brandHref = brandPage ? '/vendi-' + brandPage.slug + '/' : R[brand.toLowerCase()];
    if (!brandHref) throw Error('Pagina marchio mancante per ' + name);
    if (item.collection) {
      const col = brandPage.collections.find(c => c.b === item.collection);
      if (!col) throw Error('Collezione mancante per ' + name);
      col.href = route;
      col.t = 'Confronta ' + examples.length + ' esemplari acquistati da Salvatore.';
      brandPage.modified = '2027-01-02';
    }
    links.push({ b: name, href: route, t: focus });
    guide.push({
      slug: key, route, link: 'Guida' + key.replace(/(^|-)(.)/g, (_,x,c) => c.toUpperCase()),
      hero: brandPage?.hero || IMG.mano, published: '2027-01-02',
      title: 'Valutazione ' + name + ' usato | Foto e referenze',
      description: heading + (heading.endsWith('?') ? ' ' : '. ') + 'Confronta foto, misure e referenze. Chiedi a Salvatore una valutazione gratuita da foto.',
      crumb: name, about: [name, ...examples.map(ex => ex.ref)],
      data: {
        kicker: 'Valutazione ' + name, kickerSub: 'Archivio degli acquisti', h1: heading, lead,
        brand, model, requestMode: 'foto', requestLabel: 'Valuta il tuo ' + model,
        chatPrompt: 'Buongiorno Salvatore, vorrei vendere il mio ' + name + '. Posso inviarti le foto?',
        brief: 'Le misure e gli anni si riferiscono agli esemplari fotografati. Se il tuo ' + model + ' è diverso, inviaci una foto senza scegliere una referenza. Il primo esame è gratuito.',
        examples,
        sections: [
          { id: 'confronto', nav: 'Misure e codici', h: 'Le referenze in archivio',
            table: { head: ['Referenza', 'Anno', 'Misura', item.column || 'Dettaglio'], rows: examples.map((ex,i) => ({
              k: ex.ref, v: [ex.year, ex.size, rows[i][2]]
            })) } },
          { id: 'versione', nav: 'La versione', h: focus, p: [detail] },
          { id: 'richiesta', nav: 'Prima di vendere', h: ask, p: [answer] },
        ],
        related: [{href:brandHref, t:'Vendere un ' + brand,d:'Scopri le altre collezioni.'},
          {href:archiveBrandRoute(brand), t:'Archivio ' + brand,d:'Cerca una versione diversa.'},card.foto,card.lontano],
      },
    });
  }
}
