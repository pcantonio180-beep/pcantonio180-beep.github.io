/* TESTI DA CAMBIARE A MANO.
   Antonio: qui dentro ci sono la dedica, i buoni e le frasi. Cambia solo le parole tra le virgolette.
   Il link è pubblico: niente cognomi e niente nomi di professori. */
'use strict';

const DEDICA = {
  titolo: 'Per Lorenzo',
  testo: 'Questo è Filippo. È gonfio, è gasato e da oggi è un problema tuo. Dagli da mangiare, fallo allenare e non fargli perdere aura.',
  firma: 'Antonio',
};

/* Ogni buono si sblocca quando Lorenzo ha guadagnato in tutto quell'aura. */
const BUONI = [
  { id: 'caffe',   aura: 400,   titolo: 'Un caffè da Nonna Bar',      nota: 'Paga Antonio. Il cornetto è a parte.' },
  { id: 'panino',  aura: 1500,  titolo: 'Un panino',                  nota: 'Vale come colazione o come pranzo.' },
  { id: 'appunti', aura: 3500,  titolo: 'Appunti di una lezione',     nota: 'A scelta tua, anche il giorno prima del compito.' },
  { id: 'pizza',   aura: 7000,  titolo: 'Una pizza insieme',          nota: 'Filippo resta a casa.' },
  { id: 'jolly',   aura: 14000, titolo: 'Buono jolly',                nota: 'Chiedi una cosa ad Antonio. Non può dire di no (quasi).' },
];

/* Frasi che Filippo dice quando lo tocchi. Molte arrivano dalle lezioni. */
const FRASI = {
  classe: [
    'Il bro fa il touch con le due dita.',
    'Si vedono ma non si vedono.',
    'È un basalto. È nero, cioè scuro.',
    'I miei panini sono anche il pranzo.',
    'Ho due panini: uno per la colazione, l’altro per il pranzo.',
    'Però io non faccio colazione.',
    'Diorite: il materiale più utile del gioco.',
    'Qua dentro nessuno studia. Cioè, nessuno.',
    'Ma che nebbia, ma che Milano!',
    'Secondo me è più basalto.',
    'Due minuti ancora, ragazzi.',
    'Raga, senti a me adesso.',
  ],
  contento: ['Gasa.', 'Sto troppo gasato, fra.', 'Aura più mille.', 'Guarda che petto.', 'Vai vai vai.', 'Non sono grasso. Sono gonfio.'],
  triste: ['Mi sto sgonfiando.', 'Aura meno mille.', 'Neanche un cornetto?', 'Non gasa.'],
  fame: ['Fra, ho fame.', 'Portami da Nonna Bar.', 'Vedo briciole ovunque.'],
  notte: ['Zzz… panini…', 'Fra, è notte.', 'Dormi, che domani c’è scienze.'],
  gasa: ['Gasa!', 'Ancora!', 'Di più!', 'Oh!', 'Senti che petto!', 'Non ti fermare!'],
  pericolo: ['Fra… piano…', 'Mi sento strano…', 'Sto per volare…'],
  vai: ['VAI!', 'Aura pura.', 'Troppa aura.', 'Hai visto chi sono?', 'Gasa, vai!'],
  scoppio: ['Nooo, l’aura!', 'Mi sono sgonfiato davanti a tutti.', 'Fai finta di niente.'],
  scarico: ['Sono scarico. Serve un caffè.'],
  pieno: ['Un altro panino e non passo dalla porta.', 'Basta, rotolo.'],
  tornato: ['Oh, sei tornato. Ti stavo quasi per sostituire.', 'Dove stavi? Ho perso il petto.'],
};

const FRASI_NONNA_BAR = ['Mangia, che sei sciupato.', 'Il secondo panino è il pranzo.', 'Oggi il cornetto è caldo.', 'Ma quanto sei gonfio, bello di nonna.', 'La gassosa gasa.', 'Si paga in aura, eh.'];

const FRASI_NONNA_SCIENZE = {
  inizio: ['Domandina!', 'Vieni alla cattedra, Filippo.', 'Vediamo se hai studiato.'],
  giusta: ['Bravo.', 'Esatto.', 'Allora hai studiato.', 'Oh, finalmente.'],
  sbagliata: ['Mannaggia, mannaggia.', 'Sono solo un tipo di sassi, Filippo!', 'E come devo fare con te?', 'Che schifo.'],
};

/* g = risposta giusta, s = le due sbagliate */
const DOMANDE = [
  { d: 'L’Etna è…', g: 'uno strato-vulcano', s: ['un vulcano sottomarino', 'una montagna normale'], p: 'Alterna colate di lava e strati di cenere.' },
  { d: 'Il basalto è una roccia…', g: 'magmatica effusiva', s: ['magmatica intrusiva', 'sedimentaria'], p: 'È lava che si è raffreddata in superficie.' },
  { d: 'Il granito è una roccia…', g: 'magmatica intrusiva', s: ['magmatica effusiva', 'metamorfica'], p: 'Si raffredda lentamente in profondità, quindi ha cristalli grandi.' },
  { d: 'Perché l’ossidiana sembra vetro?', g: 'Il magma si è raffreddato in fretta', s: ['È piena di sabbia', 'È stata lucidata dal mare'], p: 'I cristalli non hanno avuto il tempo di formarsi.' },
  { d: 'Perché la pomice galleggia?', g: 'È piena di bolle', s: ['È fatta di legno fossile', 'Contiene olio'], p: 'Il gas, uscendo, ha lasciato i buchi. In pratica è gonfia.' },
  { d: 'Il Mauna Loa, alle Hawaii, è…', g: 'un vulcano a scudo', s: ['uno strato-vulcano', 'una caldera'], p: 'La lava basaltica è fluida e fa pendii dolci.' },
  { d: 'Un magma con tanta silice è…', g: 'più viscoso', s: ['più fluido', 'sempre freddo'], p: 'Trattiene i gas, per questo le eruzioni sono esplosive.' },
  { d: 'Quali onde sismiche arrivano per prime?', g: 'Le onde P', s: ['Le onde S', 'Le onde superficiali'], p: 'P sta per «prime».' },
  { d: 'Le onde S non attraversano…', g: 'i liquidi', s: ['il granito', 'il mantello'], p: 'Così si è capito che il nucleo esterno è liquido.' },
  { d: 'Il punto in superficie sopra l’ipocentro si chiama…', g: 'epicentro', s: ['epicardio', 'ipostasi'], p: 'Epi = sopra.' },
  { d: 'La scala Mercalli misura…', g: 'gli effetti del terremoto', s: ['l’energia liberata', 'la profondità'], p: 'L’energia si misura con la magnitudo.' },
  { d: 'La diorite è…', g: 'una roccia intrusiva', s: ['una roccia sedimentaria', 'il materiale più utile del gioco'], p: 'Nel gioco invece non la vuole nessuno.' },
  { d: 'Che differenza c’è tra magma e lava?', g: 'La lava è uscita in superficie', s: ['La lava è sempre più calda', 'Nessuna, sono sinonimi'], p: 'E uscendo ha perso gran parte dei gas.' },
  { d: 'Come nasce una caldera?', g: 'Il vulcano sprofonda sulla camera svuotata', s: ['Il vento scava la cima', 'Si scioglie il ghiacciaio'], p: 'Manca il sostegno e il tetto crolla.' },
  { d: 'I Campi Flegrei sono…', g: 'una caldera', s: ['un vulcano a scudo', 'una faglia'], p: 'E ci abitano sopra tante persone.' },
  { d: 'Il lento salire e scendere del suolo a Pozzuoli si chiama…', g: 'bradisismo', s: ['maremoto', 'subduzione'], p: 'Bradi = lento.' },
  { d: 'La versione effusiva del granito è…', g: 'la riolite', s: ['il basalto', 'il gabbro'], p: 'Stessa composizione, raffreddamento diverso.' },
  { d: 'La versione effusiva della diorite è…', g: 'l’andesite', s: ['la riolite', 'la peridotite'], p: 'Prende il nome dalle Ande.' },
  { d: 'La versione intrusiva del basalto è…', g: 'il gabbro', s: ['il granito', 'l’ossidiana'], p: 'Scuro come il basalto, ma con i cristalli visibili.' },
  { d: 'In una faglia le rocce…', g: 'si rompono e si spostano', s: ['si piegano e basta', 'fondono'], p: 'Se si piegano senza rompersi, è una piega.' },
  { d: 'I diamanti risalgono nei camini…', g: 'di kimberlite', s: ['di calcare', 'di gesso'], p: 'Arrivano da oltre 150 km di profondità.' },
  { d: 'Di che colore è di solito l’olivina?', g: 'Verde', s: ['Rosa', 'Bianca'], p: 'Il nome lo dice: oliva.' },
  { d: 'L’eruzione del Vesuvio del 79 d.C. fu…', g: 'pliniana', s: ['hawaiana', 'stromboliana'], p: 'Da Plinio il Giovane, che la descrisse.' },
  { d: 'Lo strumento che registra i terremoti è…', g: 'il sismografo', s: ['il barometro', 'il geografo'], p: 'Il disegno che fa si chiama sismogramma.' },
  { d: 'Filippo è…', g: 'un piccione gonfio', s: ['una roccia effusiva', 'un tacchino'], p: 'Domanda regalata.' },
];
