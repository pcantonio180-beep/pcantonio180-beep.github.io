/* LA VERSIONE DI LORENZO. Qui si cambiano a mano dedica, buoni e storia: solo le parole tra le virgolette.
   Il link è pubblico: niente cognomi e niente nomi di professori. */
'use strict';

const CHI = {
  id: 'filippo', nome: 'Filippo', padrone: 'Lello', chiave: 'filippo-lorenzo-v1',
  amico: 'peter', nomeAmico: 'Peter', padroneAmico: 'Antonio',
  dedica: {
    titolo: 'Per Lorenzo',
    testo: 'Questo è Filippo. È gonfio, è gasato e da oggi è un problema tuo. Dagli da mangiare, fallo allenare e non fargli perdere aura.',
    firma: 'Antonio',
  },
  /* Ogni buono si sblocca quando Lorenzo ha guadagnato in tutto quell'aura. */
  buoni: [
    { id: 'caffe', aura: 400, titolo: 'Un caffè da Nonna Bar', nota: 'Paga Antonio. Il cornetto è a parte.' },
    { id: 'panino', aura: 1500, titolo: 'Un panino', nota: 'Vale come colazione o come pranzo.' },
    { id: 'appunti', aura: 3500, titolo: 'Appunti di una lezione', nota: 'A scelta tua, anche il giorno prima del compito.' },
    { id: 'pizza', aura: 7000, titolo: 'Una pizza insieme', nota: 'Filippo resta a casa.' },
    { id: 'jolly', aura: 14000, titolo: 'Buono jolly', nota: 'Chiedi una cosa ad Antonio. Non può dire di no (quasi).' },
  ],
  buonoNuovo: 'Hai sbloccato un buono di Antonio: guarda nei Premi',
  buonoAvviso: 'Strappalo solo davanti ad Antonio: una volta usato non torna indietro.',
  buonoUsato: 'Buono usato: ora tocca ad Antonio',
  mamma: { nome: 'Mamma Colomba', colori: { corpo: '#f4f6fb', scuro: '#c3ccdf', pancia: '#ffffff', testa: '#ffffff', collo1: '#ffd9e6', collo2: '#dfe7f7', becco: '#e58a7b', cera: '#f7c4bb', occhio: '#8fd0ff', zampe: '#ff8f86' } },
  papa: { nome: 'Filippo Senior', colori: { corpo: '#79839c', scuro: '#474f66', pancia: '#a3abc0', testa: '#454d64', collo1: '#0f8f70', collo2: '#8c3479', becco: '#2b3040', occhio: '#e8862a', zampe: '#d9483d' } },
  piccolo: { corpo: '#ffe08a', scuro: '#e0b04a', pancia: '#fff1c4', testa: '#ffd86a', collo1: '#ffe08a', collo2: '#f2c65a', becco: '#8a7a8e', cera: '#f4e6ea', zampe: '#ff9a8e' },
  /* Una pagina alla volta: scena, testo. {n} = nuovo capoverso. */
  storia: [
    { scena: 'lungomare', testo: 'Filippo Senior era il piccione più gonfio del lungomare. Un giorno passò una colomba bianca, e lui si dimenticò di respirare.' },
    { scena: 'nido', testo: 'Le offrì mezza graffa. Lei disse: «Va bene, ma dammi l’altra metà». Fecero il nido sull’insegna di Nonna Bar.' },
    { scena: 'cova', testo: 'Arrivò un uovo. Lo covarono a turno per diciotto giorni: la mamma di notte, papà di giorno. Papà si lamentava.' },
    { scena: 'uovo', testo: 'Una mattina l’uovo si mosse. Toccalo.', dopo: 'Da dentro una voce disse: «Fra».' },
    { scena: 'pulcino', testo: 'Nacque giallo, spelacchiato e per niente gonfio. La mamma disse che era bellissimo. Papà disse: «Crescerà».' },
    { scena: 'panino', testo: 'Nonna Bar gli diede un panino. Poi un altro, che era il pranzo. Il petto cominciò a tirare.' },
    { scena: 'cattedra', testo: 'Primo giorno di scuola. «Vieni alla cattedra, Filippo». Non sapeva niente. Dalla paura si gonfiò tutto, la classe restò zitta, poi uno urlò: «Più mille aura!»' },
    { scena: 'pacco', testo: 'Antonio lo vide sul cornicione, lo mise in un pacco con i buchi e lo portò a Lorenzo. Il resto della storia lo fate voi due.' },
  ],
};
