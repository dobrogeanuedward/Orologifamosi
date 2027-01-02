import { referenceExamples, archiveBrandRoute } from './archivio.js';

const date = '2027-01-02';
const service = { href: '/valutazione-orologi/', t: 'Valutazione gratuita da foto', d: 'Invia le immagini a Salvatore e scopri cosa si può capire prima della verifica dal vivo.' };

// Each example is an archive ID paired with the model to carry into the form.
// Keep ambiguous references out of the one-click match.
const profiles = [
  ['Longines', 'longines', [[183,'Conquest'],[153,'Conquest Chronograph'],[161,'Legend Diver'],[207,'Legend Diver'],[162,'Spirit Zulu Time'],[209,'Master Collection']],
    'Due Legend Diver del 2026 misurano 39 e 42 mm. Per capire quale hai al polso partiamo dal codice sulla garanzia e dalla misura della cassa.',
    [['Conquest','Il Conquest blu L38304926 e il cronografo Ski Edition hanno quadranti e funzioni diverse. Fotografa anche il lato dei pulsanti.'],
     ['Legend Diver','Confronta le due casse del nostro archivio e indica quali cinturini hai conservato.'],
     ['Spirit Zulu Time','Mostraci la scala delle 24 ore e la lancetta del secondo fuso.'],
     ['Master Collection','Per le versioni con fasi lunari serve una foto nitida della parte bassa del quadrante.']],
    'La referenza Longines ha i punti sulla garanzia. Li tolgo?', 'Copiala come la leggi, compresi gli zeri. Se un carattere è consumato, allega il dettaglio del documento con i dati personali coperti.'],
  ['Hamilton','hamilton',[[43,'Khaki Field Auto Chrono'],[42,'American Classic Intra-Matic'],[44,'Ventura'],[49,'Pan Europ']],
    'Un Ventura si riconosce dalla sagoma. Per distinguere due Khaki Field, invece, ci aiuta soprattutto il retro. Cerca una sigla che comincia per H e fotografala per intero.',
    [['Khaki Field','Il nostro H71706830 è un cronografo da 44 mm. Mostra pulsanti, corona e anse così possiamo confrontarlo con il tuo.'],
     ['Ventura','Inquadra la cassa triangolare dalla punta al lato della corona e il punto in cui si innesta il cinturino.'],
     ['Intra-Matic e Pan Europ','Fotografa i contatori o le finestre del calendario. Specifica se conservi la fibbia Hamilton.']],
    'Ho sostituito il cinturino del Ventura. Serve quello vecchio?', 'Se lo hai ancora, fotografalo a parte con la fibbia. Puoi inviare la richiesta anche con il cinturino attuale.'],
  ['Seiko','seiko',[[40,'PADI'],[41,'Prospex']],
    'Sul fondello del tuo Seiko puoi leggere un codice diverso da quello sul cartellino. Mandaci entrambi. Nel nostro archivio trovi un PADI SRPK01K1 e un Prospex SPB333J1.',
    [['PADI','Riprendi la lunetta intera, il quadrante e la chiusura. Se hai cambiato inserto o vetro, scrivilo nella scheda.'],
     ['Prospex','Se hai un’edizione limitata, fotografa anche la dicitura sul retro e la confezione dedicata.'],
     ['Presage','Una foto leggermente inclinata alla luce naturale rende visibili trama e finitura del quadrante.']],
    'Posso proporre un Seiko modificato?', 'Descrivi quali parti sono state cambiate e se conservi quelle originali. Salvatore esamina il singolo esemplare prima di dirti se è interessato.'],
  ['Mido','mido',[[143,'Multifort TV Big Date'],[208,'Multifort TV Big Date'],[83,'Ocean Star Decompression Worldtimer']],
    'Il Multifort TV Big Date blu e quello verde nel nostro archivio hanno la stessa misura. Sulla garanzia i codici si distinguono per tre cifre, 041 per il blu e 091 per il verde.',
    [['Multifort TV Big Date','Mostra il datario in alto e i quattro angoli della cassa. Una foto della chiusura aiuta a identificare il bracciale.'],
     ['Ocean Star','Per il Decompression Worldtimer riprendi la scala colorata e le scritte lungo il bordo. Includi eventuali cinturini del set.']],
    'Come rendo leggibile il colore del Multifort?', 'Scatta vicino a una finestra senza flash e aggiungi una seconda foto con il polso appena inclinato. Lascia disattivati i filtri.'],
  ['Zenith','zenith',[[66,'Defy Skyline Skeleton']],
    'Nel Defy Skyline Skeleton che abbiamo acquistato si vede il movimento già dal davanti. Per riconoscere il tuo Zenith ci interessano anche i dettagli sul retro e la configurazione del bracciale.',
    [['Defy','Mostra lunetta, spigoli della cassa e attacchi. Indica se hai anche il secondo cinturino.'],
     ['Chronomaster','Fotografa la disposizione dei contatori e la scala sul bordo del quadrante.'],
     ['El Primero','Se leggi solo El Primero, trascrivi anche le altre scritte e cerca la referenza sulla garanzia.']],
    'Come fotografo un quadrante scheletrato?', 'Appoggia l’orologio su un fondo uniforme e opaco. Cerca un angolo in cui le lancette si distinguono dai ponti sottostanti.'],
  ['Bulgari','bulgari',[[65,'Diagono'],[156,'Aluminium']],
    'Se sul quadrante leggi BVLGARI sei nella pagina giusta. Per il primo confronto trovi qui un Diagono in acciaio e un Aluminium con due codici di cassa diversi.',
    [['Diagono','Mostraci la scritta sulla lunetta, la corona e il raccordo con il bracciale.'],
     ['Aluminium','Una vista laterale aiuta a leggere lo stato degli snodi e dei tratti in caucciù.'],
     ['Octo e Serpenti','Per Octo riprendi le superfici della cassa in luce radente. Per Serpenti includi il bracciale per intero nella sua forma naturale.']],
    'Il caucciù del mio Bulgari è segnato. Lo cambio prima?', 'Mandaci una foto ravvicinata così com’è e indica eventuali ricambi già acquistati. Puoi chiedere il primo esame prima di sostenere altre spese.'],
  ['Oris','oris',[[191,'Divers Sixty-Five Chronograph']],
    'Il Divers Sixty-Five passato dal nostro tavolo ha due pulsanti accanto alla corona. Se il tuo ne è privo, mostra il fianco della cassa e il quadrante per individuare la variante.',
    [['Divers Sixty-Five','Fotografa profilo del vetro, lunetta e indici. Per un cronografo indica eventuali problemi già notati nell’azzeramento.'],
     ['Aquis','Inquadra le prime maglie da entrambi i lati della cassa e la chiusura aperta.'],
     ['Big Crown','Per un Pointer Date lascia visibile la scala delle date lungo il bordo.']],
    'Sulla carta Oris ci sono più gruppi di cifre. Quali servono?', 'Fotografa la riga della referenza per intero, con gli spazi. Se il codice è poco leggibile aggiungi una foto del fondello.'],
  ['Baume & Mercier','baume-mercier',[[38,'Classima']],
    'Il Classima 10597 del nostro archivio misura 39 mm. Per confrontarlo con il tuo servono anche il profilo e il retro, dove possiamo leggere le indicazioni sui materiali.',
    [['Classima','Fotografa le incisioni esterne della cassa e il quadrante in luce naturale.'],
     ['Riviera','Riprendi gli angoli della lunetta e il raccordo del bracciale.'],
     ['Clifton e Hampton','Per le casse rettangolari indica altezza e larghezza se riportate sulla documentazione.']],
    'Il mio Classima è color oro. Come indico il materiale?', 'Se non lo conosci, lascia il dato aperto e allega una foto dei punzoni visibili. Il colore da solo può trarre in inganno.'],
  ['Franck Muller','franck-muller',[[219,'Casablanca']],
    'Un Casablanca visto frontalmente può sembrare più grande in foto. Per confrontare il tuo con il 2852 del nostro archivio ci aiuta una vista di lato che mostri la curvatura della cassa.',
    [['Casablanca','Fotografa i numeri del quadrante, le lancette e la firma. Mostra separatamente la fibbia.'],
     ['Cintrée Curvex','Riprendi la cassa di profilo e l’intero fondello, mantenendo leggibili le sigle accanto alle cifre.']],
    'Basta il numero 2852 per ricevere una proposta?', 'È un punto di partenza. Per identificare la configurazione guardiamo anche quadrante, materiale e misura. La proposta segue la verifica di persona.'],
  ['Eberhard','eberhard',[[203,'Extra-Fort']],
    'Il nostro Extra-Fort porta la sigla 31951CP. Se sulla tua garanzia trovi lettere dopo le cifre, riportale insieme al numero e aggiungi una foto del quadrante.',
    [['Extra-Fort','Mostra la disposizione dei contatori e il profilo dei pulsanti. Segnala eventuali interventi sul quadrante.'],
     ['Chrono 4','Inquadra tutta la fila dei contatori e indica se hai notato una lancetta fuori posizione a riposo.']],
    'Ho un cronografo Eberhard di famiglia fermo. Devo farlo ripartire?', 'Per il primo esame bastano foto e una descrizione di quello che sai. Se i comandi oppongono resistenza, evita di forzarli.'],
  ['Maurice Lacroix','maurice-lacroix',[],
    'Per un AIKON con bracciale in acciaio guardiamo insieme cassa, lunetta e maglie. Nell’archivio trovi un esemplare da 42 mm acquistato da Salvatore.',
    [['AIKON','Mostraci i rilievi della lunetta e il punto di innesto del bracciale. Indica quante maglie hai tolto e conservato.'],
     ['Pontos','Fotografa la posizione del datario e, sul cronografo, il lato con i pulsanti.']],
    'Come posso indicare la misura del bracciale AIKON?', 'Se conosci la circonferenza del polso, scrivila nella scheda. Metti le maglie sciolte accanto alla chiusura e fotografale insieme.'],
];

const comparisons = [
  ['iwc','Portoghese','Portugieser Chronograph','iwc-portugieser',[188,190,225],
    'IWC Portoghese e Portugieser sono due nomi che trovi per la stessa famiglia. In archivio abbiamo due IW371401 di anni diversi e un IW371446. Tutti e tre misurano 41 mm.',
    'IW371401 oppure IW371446?',
    'Leggi le ultime due cifre dopo IW3714. Confronta il colore delle lancette e dei numeri nelle foto, poi cerca il codice sulla carta. Se il colore cambia con la luce, mandaci un secondo scatto inclinato.',
    'Due IW371401 hanno lo stesso valore?',
    'I nostri esemplari sono del 2000 e del 2010. A parità di sigla chiediamo quando è stato revisionato il cronografo, se c’è una fattura e se la fibbia è quella fornita con l’orologio.'],
  ['tag-heuer','Monaco','Monaco','tag-heuer-monaco',[26,86,117,246],
    'Una cassa quadrata e il quadrante blu possono portarti a più di un TAG Heuer Monaco. Inizia da un dettaglio che si vede anche senza documenti. Da che lato si trova la corona?',
    'Gulf, McQueen e Calibre 17',
    'Con il 12 in alto, fotografa entrambi i lati. Nel nostro archivio la versione Gulf è la CBL2115.FC6494, la Steve McQueen è la CAW211P.FC6356 e il Calibre 17 è il CW2113.FC6183. Confronta anche i contatori e la posizione della data.',
    'Sul retro manca la parte dopo il punto. Cosa scrivo?',
    'Trascrivi solo ciò che leggi e allega una foto della chiusura. Se sulla garanzia compare una sigla più lunga, includila in un secondo scatto.'],
  ['tudor','Pelagos','Pelagos','tudor-pelagos',[142,21,85],
    'Pelagos 39, LHD e FXD hanno tre indizi facili da fotografare. Guarda la posizione della corona, come passa il cinturino e la misura indicata sui documenti.',
    'Quale Pelagos hai al polso?',
    'Il 25407N è il 39 mm. Nel 25610TNL la corona è a sinistra. Sul nostro FXD 25707B il cinturino passa attraverso barre fisse. Per farci vedere il sistema basta fotografare il retro, senza smontare nulla.',
    'Ho solo il cinturino in tessuto. Manca il bracciale?',
    'Prima va identificata la versione. Sul modello FXD la configurazione degli attacchi è diversa da quella del Pelagos 39. Mostraci i cinturini che hai e la referenza sulla garanzia.'],
  ['longines','Legend Diver','Legend Diver','longines-legend-diver',[161,207],
    'Metti a confronto due Longines Legend Diver del 2026. Uno ha una cassa in acciaio da 39 mm, l’altro misura 42 mm e combina bronzo e titanio.',
    'Il diametro e il materiale cambiano il confronto',
    'La scheda L3.764.4.90.7 documenta il 39 mm. Per il 42 mm in archivio trovi la sigla L37741502. Inquadra entrambe le corone, il profilo e il retro. Se prendi la misura a mano, escludi le corone.',
    'Come mostro la patina del bronzo?',
    'Fotografa la cassa alla luce di una finestra, prima di pulirla o lucidarla. Aggiungi un dettaglio delle zone dove il colore è cambiato e indica eventuali trattamenti precedenti.'],
];

export function expand({ brands, IMG, guide, R, hub, card }) {
  for (const [brand,slug,refs,lead,lines,q,a] of profiles) {
    const collections = lines.map(([b,t]) => ({ b,t }));
    brands.push({
      brand, slug, hero: IMG.mano, lead, collections, modified: date,
      title: 'Vendere un ' + brand + ' usato | Valutazione gratuita',
      description: 'Valutazione gratuita del tuo ' + brand + ' da foto. ' + lines.map(l => l[0]).join(', ') + '. Proponi il tuo orologio a Salvatore Agresta.',
      brief: 'Per proporci un ' + brand + ' puoi iniziare con una foto. Se conosci già la referenza, riportala nella scheda. Altrimenti la cerchiamo insieme prima della verifica a Medicina o Bologna.',
      matters: ['Configurazione del ' + lines[0][0] + ' o della tua specifica collezione, inclusi i componenti sostituiti.', 'Stato della cassa e del movimento, interventi documentati e accessori conservati.'],
      faqs: [{q,a}], examples: refs.flatMap(([id,model]) => referenceExamples(brand,model,[id])),
    });
  }
  const modelLinks = [];
  for (const [slug,collection,model,key,ids,lead,h,details,q,a] of comparisons) {
    const parent = brands.find(b => b.slug === slug);
    const brand = parent.brand;
    const name = brand + ' ' + model;
    const route = R.guide + 'valutare-' + key + '/';
    const title = 'Valutazione ' + name + ' usato';
    
    const entry = parent.collections.find(c => c.b === collection);
    if (!entry) throw Error('Collezione mancante: ' + collection);
    entry.href = route;
    parent.modified = date;
    modelLinks.push({ b: name, href: route, t: h });
    guide.push({
      slug: key, route, link: 'Guida' + key.replace(/(^|-)(.)/g, (_,x,c) => c.toUpperCase()),
      hero: parent.hero, published: date, title: title + ' | Orologi Famosi',
      description: h + ' Confronta le foto dei nostri acquisti e mostra il tuo ' + name + ' a Salvatore per una prima valutazione gratuita.',
      crumb: name, about: [name,collection,brand],
      data: {
        kicker: name, kickerSub: 'Referenze a confronto', h1: title, lead, brand, model,
        brief: 'Se il codice coincide, scegli «È la mia referenza» per riportarlo nella richiesta. Se hai un dubbio, puoi mandare direttamente le tue immagini a Salvatore.',
        requestMode: 'foto', requestLabel: 'Valuta il tuo ' + collection,
        chatPrompt: 'Buongiorno Salvatore, vorrei una valutazione del mio ' + name + '. Posso inviarti le foto?',
        examples: referenceExamples(brand,model,ids),
        sections: [{ id:'dettagli', nav:'Come riconoscerlo', h, p:[details] },
          { id:'corredo', nav:'Prima di vendere', h:q, p:[a], note:'Il prezzo di un esemplare in vendita comprende anche i servizi del rivenditore. Per una proposta di acquisto Salvatore verifica il tuo orologio di persona.' }],
        related: [{href:'/vendi-' + slug + '/',t:'Vendere un ' + brand,d:'Esplora le altre collezioni.'},
          {href:archiveBrandRoute(brand),t:'Archivio ' + brand,d:'Vedi gli altri acquisti documentati.'},service],
      },
    });
  }
  hub.data.sections.splice(1,0,{id:'confronti',nav:'Referenze',h:'Confronta le referenze con le foto',list:modelLinks});
  hub.data.sections[0].list.unshift({b:service.t,href:service.href,t:service.d});
  hub.modified = date;
  hub.data.updated = 'gennaio 2027';
  for (const g of guide.filter(g => [R.valore,R.foto,R.lontano,R.permuta,R.identifica,R.dove].includes(g.route))) {
    g.data.related = [service,...(g.data.related || [])];
    g.modified = date;
  }
  return {
    id:'valutazione-orologi', file:'Guida.dc.html', route:service.href, link:'ValutazioneOrologi',
    kind:'landing', landing:true, brand:null, priority:0.9, modified:date, name:service.t, crumb:'Valutazione gratuita',
    title:'Valutazione gratuita orologi usati online | Orologi Famosi',
    description:'Invia una foto del tuo orologio a Salvatore Agresta. Primo esame online gratuito da tutta Italia, senza impegno. Verifica a Medicina o Bologna su appuntamento.',
    data:{
      hero:IMG.banco, kicker:'Orologi Famosi', kickerSub:'Da tutta Italia', crumb:'Valutazione gratuita',
      h1:'Valutazione gratuita del tuo orologio online',
      lead:'Scatta una foto del quadrante e mandala a Salvatore Agresta. Puoi cominciare anche se hai ereditato l’orologio e non sai quale modello sia.',
      brief:'Salvatore esamina le immagini per identificare la versione e ti indica quali dettagli servono ancora. Per formulare una proposta di acquisto verifica l’orologio dal vivo. Decidi tu se vendere.',
      requestMode:'foto', requestLabel:'Invia la prima foto',
      points:['Primo esame gratuito da tutta Italia.', 'Nessun obbligo di vendita.'],
      sections:[
        {id:'foto',nav:'Le foto',h:'Che cosa si può capire da una foto?',list:[
          {b:'Quadrante',t:'Una vista frontale mostra firma, indici, lancette e funzioni. Tieni il telefono parallelo al vetro e spostati finché scompare il riflesso.'},
          {b:'Retro e profilo',t:'Le scritte esterne ci aiutano a risalire alla versione. Una vista laterale mostra anche urti e segni sulle anse. Lascia la cassa chiusa.'},
          {b:'Garanzia e accessori',t:'Se li hai, aggiungi il codice del modello, le maglie tolte e i documenti di revisione. Copri nome, indirizzo e dati personali.'}],
          note:'Le fotografie da sole non permettono di certificare autenticità e stato del movimento.'},
        {id:'modello',nav:'Esempi',h:'Quanto cambia tra due orologi simili?',list:modelLinks},
        {id:'incontro',nav:'La proposta',h:'Dalla richiesta alla proposta di acquisto',
          p:['Indica come preferisci essere ricontattato. Se vuoi proseguire, puoi incontrare Salvatore in negozio a Medicina (BO) o nella sede riservata di Bologna su appuntamento.',
             'Se abiti lontano, concorda prima il ritiro con Salvatore. Un corriere specializzato trasporta l’orologio per la verifica. Se accetti la proposta, ricevi il pagamento con bonifico.']},
      ],
      faqs:[{q:'Quanto costa far valutare un orologio per venderlo?',a:'Il primo esame e la valutazione per l’acquisto sono gratuiti anche se decidi di tenere l’orologio.'},
        {q:'Posso chiedere una valutazione senza scatola e garanzia?',a:'Sì. Indica cosa manca e mostra le incisioni esterne leggibili. Se conosci la storia dell’orologio, aggiungila alla richiesta.'}],
      related:[card.marchi,card.valore,card.foto,card.lontano],
      ctaH:'Hai già una foto?', ctaP:'Parti dal quadrante. Per il modello e la referenza ti aiuta Salvatore.',
    },
  };
}
