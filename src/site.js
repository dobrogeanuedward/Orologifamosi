/** Configurazione del sito: indirizzi, pagine, dati dell'attività (fonte: tavole di design). */

export const SITE = (process.env.SITE_URL || 'https://www.orologifamosi.com').replace(/\/$/, '');

/**
 * URL proposti nel contratto (allegato 02), da confermare con il gestore del sito.
 * La pagina della richiesta e quella su Salvatore sono di supporto alle 4 landing.
 */
export const LINKS = {
  Main: '/vendi-orologio/',
  Mobile: '/vendi-orologio/',
  Rolex: '/vendi-rolex/',
  RolexMobile: '/vendi-rolex/',
  Omega: '/vendi-omega/',
  Cartier: '/vendi-cartier/',
  Richiesta: '/vendi-orologio/richiesta/',
  RichiestaMobile: '/vendi-orologio/richiesta/',
  Salvatore: '/vendi-orologio/salvatore-agresta/',
  SalvatoreMobile: '/vendi-orologio/salvatore-agresta/',
  Contatti: '/vendi-orologio/contatti/',
  ContattiMobile: '/vendi-orologio/contatti/',
};

export const PAGES = [
  { id: 'generale', modified: '2027-01-02', file: 'Main.dc.html', route: LINKS.Main, name: 'Landing generale', landing: true, kind: 'landing', brand: null, priority: 1.0, title: 'Orologi Famosi | Acquisto orologi usati a Bologna e Medicina', description: "Vendi il tuo orologio. Valutazione gratuita da foto. Salvatore Agresta acquista da privati a Medicina e Bologna, con ritiro concordato in tutta Italia." },
  { id: 'rolex', modified: '2026-12-28', file: 'Rolex.dc.html', route: LINKS.Rolex, name: 'Landing Rolex', landing: true, kind: 'landing', brand: 'Rolex', priority: 0.9, title: 'Vendere un Rolex a Bologna | Valutazione gratuita', description: 'Invia una foto del tuo Rolex, anche senza scatola o garanzia. Salvatore lo verifica a Medicina (BO) o a Bologna su appuntamento. Se accetti, bonifico immediato.' },
  { id: 'omega', modified: '2026-12-12', file: 'Omega.dc.html', route: LINKS.Omega, name: 'Landing Omega', landing: true, kind: 'landing', brand: 'Omega', priority: 0.9, title: 'Vendere un Omega usato: Speedmaster, Seamaster | Orologi Famosi', description: "Vuoi vendere uno Speedmaster o un Seamaster? Scopri quali foto e dati servono e chiedi a Salvatore una valutazione gratuita a Medicina (BO) o a Bologna.", ogImage: 'media/omega-seamaster-poster.jpg' },
  { id: 'cartier', modified: '2026-12-09', file: 'Cartier.dc.html', route: LINKS.Cartier, name: 'Landing Cartier', landing: true, kind: 'landing', brand: 'Cartier', priority: 0.9, title: 'Vendere un Cartier usato: Santos, Tank, Panthère | Orologi Famosi', description: "Fai valutare il tuo Cartier usato da Salvatore Agresta. Santos, Tank, Panthère e altri modelli: inizia con foto e referenza, anche senza scatola.", ogImage: 'media/cartier-film-poster.jpg' },
  { id: 'salvatore', modified: '2026-12-09', file: 'Salvatore.dc.html', route: LINKS.Salvatore, name: 'Chi è Salvatore', kind: 'about', title: 'Salvatore Agresta, chi valuta il tuo orologio | Orologi Famosi', description: 'Salvatore Agresta guida Orologi Famosi a Medicina (BO): una famiglia di gioiellieri, trent’anni di esperienza e ogni orologio valutato di persona.', ogType: 'profile', priority: 0.6 },
  { id: 'contatti', modified: '2027-01-02', file: 'Contatti.dc.html', route: LINKS.Contatti, name: 'Contatti', kind: 'contact', title: 'Contatti · Orologi Famosi, Medicina (BO) e Bologna', description: 'Contatti di Orologi Famosi: WhatsApp e telefono 379 154 9804, email info@venditaorologiusati.it, negozio a Medicina (BO) in Via Licurgo Fava 421 e sede riservata a Bologna su appuntamento.', priority: 0.7 },
  // Pagina di servizio: la richiesta non va nei risultati di ricerca, ma i link si seguono.
  { id: 'richiesta', file: 'Richiesta.dc.html', route: LINKS.Richiesta, name: 'Richiesta di valutazione', kind: 'form', description: 'Richiedi la valutazione del tuo orologio a Orologi Famosi: scheda guidata, solo foto o contatto diretto. Risponde Salvatore Agresta, senza impegno.', index: false },
];

/** Dati dell'attività come compaiono nelle tavole (piè di pagina, contatti, Chi è Salvatore). */
export const BUSINESS = {
  name: 'Orologi Famosi',
  legalName: 'Orologi Famosi di Salvatore Agresta',
  vatID: 'IT03955231208',
  founder: 'Salvatore Agresta',
  foundingDate: '2018',
  telephone: '+39 379 154 9804',
  email: 'info@venditaorologiusati.it',
  whatsapp: 'https://wa.me/393791549804',
  catalog: 'https://www.venditaorologiusati.it/',
  address: { streetAddress: 'Via Licurgo Fava 421', postalCode: '40059', addressLocality: 'Medicina', addressRegion: 'BO', addressCountry: 'IT' },
  maps: 'https://www.google.com/maps?cid=9961046583457619943',
  /** Orari della scheda Google (novembre 2026). Se cambiano lì, vanno cambiati qui e nelle tavole. */
  hours: [
    { days: ['Monday'], opens: '15:00', closes: '19:00' },
    { days: ['Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], opens: '09:30', closes: '13:00' },
    { days: ['Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], opens: '15:30', closes: '19:00' },
  ],
  sameAs: ['https://www.google.com/maps?cid=9961046583457619943', 'https://www.orologifamosi.com/vendi-orologio/', 'https://www.facebook.com/OROLOGIFAMOSI/', 'https://www.instagram.com/orologifamosi/', 'https://www.tiktok.com/@of_salvatore', 'https://www.ebay.it/str/orologifamosi', 'https://www.subito.it/utente/8733272'],
  rating: { value: 4.9, count: 217, checked: '28/12/2026' },
  /** Coordinate del Centro Commerciale Medicì (OpenStreetMap), dove c'è il negozio della scheda Google. */
  geo: { lat: 44.47945, lng: 11.63667 },
  /** Immagini caricate nelle tavole: logotipo e foto del negozio con Salvatore. */
  logo: '54ed4d47b650ffe1a2acbdd50264c742',
  photos: ['50b9506a6dba33845dd4eb44b593e14c', '4f2c3f4cebf45e40d1f843402dc03637', '3462b80a02bb0c690611f865bcf09190'],
  brands: ['Rolex', 'Omega', 'Cartier', 'Tudor', 'TAG Heuer', 'Breitling', 'IWC', 'Jaeger-LeCoultre', 'Zenith', 'Longines', 'Bulgari', 'Franck Muller', 'Baume & Mercier', 'Oris', 'Hamilton', 'Seiko', 'Mido', 'Eberhard', 'Maurice Lacroix', 'Patek Philippe', 'Audemars Piguet', 'Vacheron Constantin', 'Panerai', 'Hublot'],
  // Medicina è la sede reale; Bologna e i comuni limitrofi sono bacini di provenienza (allegato 02).
  areaServed: ['Medicina', 'Bologna', 'Imola', 'Ferrara', 'Modena', 'Castel San Pietro Terme', 'Castel Guelfo di Bologna', 'Dozza', 'Mordano', 'Ozzano dell\'Emilia', 'San Lazzaro di Savena', 'Budrio', 'Castenaso', 'Granarolo dell\'Emilia', 'Lugo', 'Massa Lombarda', 'Conselice', 'Castel Bolognese', 'Bagnara di Romagna'],
};
