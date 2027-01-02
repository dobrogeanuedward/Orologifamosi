import { archiveBrandRoute, referenceExamples } from './archivio.js';

// Solo gli id dell'archivio degli acquisti possono generare un pulsante di conferma.
// I modelli citati come confronto nelle fonti dei produttori restano esempi editoriali.
const models = [
  {
    key: 'seiko-prospex', brand: 'Seiko', model: 'Prospex', collections: ['PADI', 'Prospex'],
    title: 'Seiko Prospex usato | Come leggere i codici sul fondello',
    h1: 'Quale Seiko Prospex hai?',
    description: 'Sul fondello del tuo Seiko leggi 4R36 o 6R35? Confronta il PADI SRPK01K1 e il Save the Ocean SPB333J1. Puoi chiedere una valutazione anche senza cartellino.',
    lead: 'Hai girato l’orologio e il codice inciso sul retro è diverso da quello sul cartellino? Puoi aver trovato due informazioni utili sullo stesso Seiko.',
    brief: 'Il codice calibro e cassa sul fondello aiuta a circoscrivere la ricerca. Il cartellino può riportare la referenza commerciale. Se leggi solo 4R36 sai quale movimento cercare, ma diversi modelli lo montano.',
    examples: [[40, 'Prospex PADI'], [41, 'Prospex Save the Ocean']],
    focus: 'Dal codice del movimento alla referenza sul cartellino.',
    sections: [
      {id:'calibro',nav:'I due codici',h:'4R36 o 6R35 sul retro?',p:[
        'Nel PADI SRPK01K1 del nostro archivio trovi il calibro 4R36. Sul quadrante puoi leggere insieme il giorno della settimana e la data. Il Save the Ocean SPB333J1 monta invece il 6R35 e mostra la data.',
        'Se hai solo il fondello, fotografa per intero le due parti del codice separate dal trattino. Se conservi il cartellino, aggiungi la foto della sigla che comincia per SRP o SPB, comprese le ultime lettere.'
      ]},
      {id:'versione',nav:'Le due versioni',h:'Riconosci i dettagli del tuo Prospex',list:[
        {b:'Seiko Prospex PADI SRPK01',href:'https://www.seikowatches.com/it-it/products/prospex/srpk01',t:'Nella scheda Seiko puoi confrontare la grafica del quadrante, gli indici e la posizione del calendario.'},
        {b:'Seiko Prospex SPB333J1',href:'https://www.seikowatches.com/it-it/products/prospex/special/110th_savetheocean/',t:'La pagina Seiko dedicata al 110° anniversario mostra la trama del quadrante e la dotazione di questa edizione limitata.'}
      ]},
      {id:'modifiche',nav:'Ricambi',h:'Hai cambiato vetro, lunetta o bracciale?',p:['Appoggia i componenti che hai conservato accanto all’orologio. Una foto della chiusura e una del profilo della cassa aiutano Salvatore a capire che cosa è montato oggi e che cosa fa parte del corredo.']}
    ],
    faq:['Posso proporre un Seiko senza sapere il codice commerciale?', 'Sì. Inizia dalla foto del quadrante e da una del fondello. Lascia vuota la referenza se hai soltanto il numero di calibro.']
  },
  {
    key:'hamilton-cronografi', brand:'Hamilton', collections:['Khaki Field'],
    label:'Hamilton Khaki Field e Intra-Matic',
    title:'Hamilton usato | Khaki Field Auto Chrono e Intra-Matic H',
    h1:'Quale cronografo Hamilton hai?',
    description:'Confronta due Hamilton acquistati da Salvatore. Trova la referenza H71706830 o H38429130 e scopri quali dettagli servono per far valutare il tuo cronografo.',
    lead:'Due cronografi Hamilton del 2023, uno automatico e l’altro a carica manuale. Un dettaglio sulla garanzia aiuta a capire quale hai al polso.',
    brief:'Su entrambi trovi una sigla che comincia per H. H71706830 e H38429130 identificano gli orologi. H-21 e H-51 sono invece i codici dei movimenti. Se sulla ricevuta di revisione trovi solo il calibro, conserva anche la foto del quadrante.',
    examples:[[43,'Khaki Field Auto Chrono'],[42,'Intra-Matic Chronograph H']],
    focus:'Le sigle dei due calibri e le referenze sulla garanzia.',
    sections:[
      {id:'versioni',nav:'I due cronografi',h:'Khaki Field o Intra-Matic H?',list:[
        {b:'Khaki Field Auto Chrono H71706830',href:'https://www.hamiltonwatch.com/it-it/h71706830-khaki-field-auto-chrono.html',t:'Il Khaki Field in foto ha cassa da 44 mm e calibro automatico H-21. Fotografa insieme la scala delle ore e i contatori.'},
        {b:'Intra-Matic Chronograph H H38429130',href:'https://www.hamiltonwatch.com/it-it/h38429130-american-classic-intra-matic-chronograph-h.html',t:'Questo esemplare da 40 mm monta il calibro H-51 a carica manuale. La dicitura completa permette di distinguerlo dagli Intra-Matic automatici.'}
      ]},
      {id:'pulsanti',nav:'I pulsanti',h:'Cosa mostrare oltre al quadrante',p:['Fotografa il fianco con la corona e i due pulsanti. Se sai già che una lancetta del cronografo resta fuori dallo zero dopo l’azzeramento, riferiscilo a Salvatore. Puoi mandare l’orologio in foto anche se è fermo.']},
      {id:'bracciale',nav:'Fibbia e bracciale',h:'Quale cinturino era montato all’acquisto?',p:['Se alterni un cinturino in pelle e un bracciale in acciaio, mettili entrambi nella foto insieme alla fibbia e alle maglie tolte. Indica quale hai ricevuto con l’orologio.']}
    ],
    faq:['Sul mio Hamilton leggo Intra-Matic ma il codice cambia. Quale scelgo?', 'Invia la foto del tuo esemplare con il codice che leggi sulla garanzia. Seleziona un esempio solo quando la referenza coincide per intero.']
  },
  {
    key:'zenith-defy-skyline', brand:'Zenith', model:'Defy Skyline', collections:['Defy'],
    title:'Zenith Defy Skyline usato | Riconoscere la versione Skeleton',
    h1:'Defy Skyline o Skeleton?',
    description:'Confronta il tuo Zenith con il Defy Skyline Skeleton da 41 mm in archivio. Guarda il contatore, la referenza e gli attacchi del bracciale prima di venderlo.',
    lead:'Sul tuo Zenith il piccolo contatore è in basso o a sinistra? Guarda dove si trova e confronta le cifre subito dopo la barra sulla garanzia.',
    brief:'Due Defy Skyline in acciaio da 41 mm possono avere un codice quasi identico. Nello Skeleton che abbiamo acquistato la sigla finisce in /79.I001. Sul modello a quadrante nero pieno che confrontiamo qui finisce in /21.I001.',
    examples:[[66,'Defy Skyline Skeleton']],
    focus:'La posizione del contatore e le cifre dopo la barra.',
    sections:[
      {id:'contatore',nav:'Il contatore',h:'A ore 6 o a ore 9?',p:[
        'Nel Defy Skyline Skeleton 03.9300.3620/79.I001 puoi vedere il movimento attraverso il quadrante. Il contatore del decimo di secondo è a ore 6. Nella versione 03.9300.3620/21.I001 il quadrante è pieno e il contatore si trova a ore 9.',
        'Questi indizi valgono per le due referenze indicate. Per altre varianti della famiglia Defy, conserva anche le cifre iniziali e il codice del bracciale.'
      ],list:[{b:'Defy Skyline Skeleton sul sito Zenith',href:'https://www.zenith-watches.com/it_it/product/defy-skyline-03-9300-3620-79-i001',t:'Confronta il disegno del quadrante con le immagini della manifattura.'}]},
      {id:'cassa',nav:'Le finiture',h:'Come rendere visibili gli spigoli della cassa',p:['Fai una foto frontale e una di tre quarti vicino a una finestra. Lascia che la luce scorra sulla lunetta per mostrare il passaggio tra le superfici lucide e satinate. Lascia visibili anche i piccoli segni.']},
      {id:'attacchi',nav:'Gli accessori',h:'Hai anche il cinturino di ricambio?',p:['Fotografa il punto in cui il bracciale si unisce alla cassa. Se hai un secondo cinturino, la chiusura o maglie aggiuntive, mettili accanto alla scatola. Puoi lasciare montato il bracciale.']}
    ],
    faq:['Basta scrivere El Primero nella richiesta?', 'È un primo indizio sul movimento. Per distinguere la versione del Defy, invia anche il quadrante e la referenza completa, se la conosci.']
  },
  {
    key:'breitling-colt',brand:'Breitling',model:'Colt',collections:['Colt'],
    title:'Breitling Colt usato | Valutazione del cronografo A73380',
    h1:'Riconosci il tuo Breitling Colt?',
    description:'Guarda il Colt A73380 del 2009 acquistato da Salvatore. Come leggere la referenza e quali dettagli inviare se il tuo Breitling è fermo o senza garanzia.',
    lead:'Hai un Breitling con tre contatori ma sulla garanzia leggi solo una sigla? Confronta il fondello e il quadrante con il Colt A73380 del nostro archivio.',
    brief:'Il Colt A73380 fotografato è un cronografo al quarzo. La sigla A73380 permette di circoscrivere la versione. Per valutare il tuo esemplare contano anche quadrante, bracciale, condizioni e manutenzione.',
    examples:[[106,'Colt SuperQuartz']],
    focus:'La sigla A73380 e il corredo di un Colt al quarzo.',
    sections:[
      {id:'sigla',nav:'La sigla',h:'Dove cercare A73380',p:['Controlla la referenza sulla garanzia e le iscrizioni esterne del fondello. Se sul documento trovi altre lettere oltre ad A73380, conserva il codice per intero. Fotografa anche il quadrante per confrontare contatori e datario.']},
      {id:'fermo',nav:'Se è fermo',h:'Il cronografo si è fermato nel cassetto?',p:['Se conosci la data dell’ultima sostituzione della pila, dilla a Salvatore. Se hai un documento di assistenza, fotografalo coprendo i dati personali. Puoi partire così, anche se la causa del fermo è ancora da verificare.']},
      {id:'bracciale',nav:'Bracciale e lunetta',h:'La foto che aiuta a leggere l’usura',p:['Appoggia il Colt di lato, con il bracciale aperto. Inquadra i rilievi della lunetta e la zona degli attacchi, poi mostra la chiusura e le maglie disponibili. Se monti un cinturino in gomma, indica se conservi anche il bracciale.']}
    ],
    faq:['Posso far valutare un Breitling Colt al quarzo?', 'Sì. Abbiamo già acquistato il Colt SuperQuartz in foto. Per valutare il tuo, Salvatore verifica la versione e le condizioni del singolo orologio.']
  },
  {
    key:'panerai-luminor-radiomir',brand:'Panerai',collections:['Luminor e Luminor Marina','Radiomir'],
    label:'Panerai Luminor e Radiomir',
    title:'Panerai usato | Come riconoscere Luminor e Radiomir dal PAM',
    h1:'Quale Panerai hai?',
    description:'Dove cercare il codice PAM e come confrontare Luminor Marina e Radiomir Officine. Prepara le foto per la valutazione gratuita del tuo Panerai usato.',
    lead:'Guarda il fianco della cassa. La forma della corona è il primo indizio. Per risalire alla versione precisa cerca poi una sigla che comincia per PAM.',
    brief:'Controlla la garanzia, il cartellino o la fattura di acquisto. Riporta il codice PAM completo, compresi gli zeri. Se trovi solo numeri incisi sul fondello, lasciali come sono e manda la foto del retro insieme al quadrante.',
    focus:'Il codice PAM sui documenti e la forma della corona.',
    sections:[
      {id:'esempi',nav:'Due esempi Panerai',h:'Luminor Marina o Radiomir Officine?',p:['Usiamo due modelli del catalogo ufficiale Panerai per mostrare come si leggono le differenze. Clicca sul nome per vedere le foto della manifattura.'],list:[
        {b:'Luminor Marina PAM03312',href:'https://www.panerai.com/it/it/collections/watch-collection/luminor/pam03312-luminor-marina.html',t:'Cassa da 44 mm e ponte sulla corona. Visti di fronte, i piccoli secondi sono a ore 9 e la data a ore 3.'},
        {b:'Radiomir Officine PAM01385',href:'https://www.panerai.com/it/it/focus/radiomir-officine-pam01385.html',t:'In questa versione da 45 mm la corona ha una forma conica. Sul quadrante marrone si distinguono i numeri 12 e 6.'}
      ]},
      {id:'foto',nav:'La vista laterale',h:'Perché serve anche una foto di lato?',p:['Il quadrante da solo può far sembrare simili due versioni. Riprendi in un unico scatto il profilo della cassa, la corona e le anse. Se vedi un ponte con la leva, lascialo nella sua posizione.']},
      {id:'corredo',nav:'Il corredo',h:'Cosa mettere accanto al Panerai',p:['Disponi su un piano cinturini, fibbie e accessori che hai conservato. Aggiungi la foto della garanzia aperta sulla referenza e copri i dati personali. Se hai cambiato cinturino, indica quale avevi ricevuto insieme all’orologio.']}
    ],
    faq:['Ho solo il numero di serie sul retro. Posso iniziare?', 'Sì. Invia le foto del quadrante e del fianco. Lascia vuoto il campo della referenza finché non hai identificato il codice PAM.']
  }
];

export function addModelGuides({ brands, guide, R, hub, card }) {
  const links = hub.data.sections.find(s => s.id === 'confronti').list;
  for (const article of models) {
    const { brand, model, key, label, title, description, h1, lead, brief, focus, sections, faq } = article;
    const parent = brands.find(b => b.brand === brand);
    const name = label || brand + ' ' + model;
    const route = R.guide + 'valutare-' + key + '/';
    const examples = article.examples?.flatMap(([id, version]) => referenceExamples(brand, version, [id]));
    if (brand === 'Breitling') {
      parent.collections.push({ b: 'Colt', t: 'Cronografi al quarzo e altre versioni.' });
      parent.examples = examples;
    }
    for (const collection of article.collections) {
      const row = parent.collections.find(c => c.b === collection);
      if (!row || row.href) throw Error('Verifica collezione ' + collection);
      row.href = route;
    }
    parent.modified = '2027-01-02';
    links.push({ b: name, href: route, t: focus });
    const archive = archiveBrandRoute(brand);
    guide.push({
      slug: key, link: 'Guida' + key.replace(/(^|-)(.)/g, (_,x,c) => c.toUpperCase()),
      route, title, description, hero: parent.hero, published: '2027-01-02', crumb: name,
      about: [name, ...(examples || []).map(ex => ex.ref)],
      data: {
        kicker: 'Valutazione ' + brand, kickerSub: 'Modelli e referenze', h1, lead, brief,
        brand, model, examples, sections, requestMode: 'foto', requestLabel: 'Valuta il tuo ' + brand,
        chatPrompt: 'Buongiorno Salvatore, vorrei una valutazione del mio ' + brand + (model ? ' ' + model : '') + '. Posso mandarti una foto?',
        faqs: [{ q:faq[0], a:faq[1] }],
        related: [{ href:'/vendi-' + parent.slug + '/', t:'Vendere un ' + brand, d:'Come funziona la valutazione gratuita.' },
          ...(archive ? [{ href:archive, t:'Archivio ' + brand, d:'Le foto degli orologi acquistati da Salvatore.' }] : []),
          card.identifica, card.lontano],
        ctaH:'Vuoi vendere il tuo ' + brand + '?',
        ctaP:'Mandaci una foto. Salvatore ti ricontatta per il primo esame gratuito. La proposta di acquisto arriva dopo la verifica dal vivo.'
      }
    });
  }
}
