/* LA VERSIONE DI ANTONIO: il piccione è Peter. Stesse regole di chi-filippo.js: si cambiano solo le parole. */
'use strict';

const CHI = {
  id: 'peter', nome: 'Peter', padrone: 'Antonio', chiave: 'peter-antonio-v1',
  amico: 'filippo', nomeAmico: 'Filippo', padroneAmico: 'Lello',
  dedica: {
    titolo: 'Per Antonio',
    testo: 'Questo è Peter. Ha il ciuffo storto, il petto largo e un amico che si chiama Filippo. Non chiedergli chi dei due è più gonfio.',
    firma: 'Nonna Bar',
  },
  buoni: [
    { id: 'caffe', aura: 400, titolo: 'Un caffè da Nonna Bar', nota: 'Te lo offri da solo. Però te lo sei meritato.' },
    { id: 'panino', aura: 1500, titolo: 'Il secondo panino', nota: 'È il pranzo. Nessuno può dire niente.' },
    { id: 'riposo', aura: 3500, titolo: 'Un pomeriggio libero', nota: 'Niente compiti, niente computer. Peter controlla.' },
    { id: 'pizza', aura: 7000, titolo: 'Una pizza insieme', nota: 'Quella con Lello. Filippo e Peter restano a casa.' },
    { id: 'jolly', aura: 14000, titolo: 'Buono jolly', nota: 'Fai quello che vuoi per un giorno (quasi).' },
  ],
  buonoNuovo: 'Hai sbloccato un buono: guarda nei Premi',
  buonoAvviso: 'Strappalo quando lo usi davvero: poi non torna indietro.',
  buonoUsato: 'Buono usato. Te lo meriti',
  mamma: { nome: 'Mamma Tortora', colori: { corpo: '#ead9cd', scuro: '#bfa392', pancia: '#fbf1ea', testa: '#f1e2d7', collo1: '#5b4a55', collo2: '#8d7682', becco: '#6d5a64', cera: '#f4e6ea', occhio: '#ff8f6b', zampe: '#e8737c' } },
  papa: { nome: 'Peter Senior', colori: { corpo: '#b98456', scuro: '#7a5030', pancia: '#dcb68d', testa: '#8d5c36', collo1: '#d96a34', collo2: '#5b3a9c', becco: '#3b2c25', occhio: '#4aa8dc', zampe: '#d9483d' } },
  piccolo: { corpo: '#ffc98a', scuro: '#dd9550', pancia: '#ffe9cc', testa: '#ffbd72', collo1: '#ffc98a', collo2: '#f0a65a', becco: '#8a7a8e', cera: '#f4e6ea', occhio: '#57c7ff', zampe: '#ff9a8e' },
  storia: [
    { scena: 'lungomare', testo: 'Peter Senior faceva il turno di notte sul tetto della stazione. Una tortora gli chiese che ore erano. Lui non lo sapeva, e nel dubbio si gonfiò.' },
    { scena: 'nido', testo: 'Per farsi perdonare le regalò un orologio. Rotto. Lei rise, e fecero il nido sull’insegna di Nonna Bar, due lettere più in là di quello di Filippo.' },
    { scena: 'cova', testo: 'Arrivò un uovo. Lo covarono a turno per diciotto giorni: la mamma di notte, papà di giorno. Papà guardava l’orologio.' },
    { scena: 'uovo', testo: 'Una mattina l’uovo si mosse. Toccalo.', dopo: 'Da dentro una voce disse: «Gasa».' },
    { scena: 'pulcino', testo: 'Nacque arancione, piccolissimo e con il ciuffo già storto. La mamma provò a pettinarlo. Sta ancora provando.' },
    { scena: 'panino', testo: 'Nonna Bar gli diede un panino. Peter chiese se c’era altro. C’era altro. Il petto cominciò a tirare.' },
    { scena: 'cattedra', testo: 'A scuola stava seduto dietro a Filippo. «Vieni alla cattedra, Filippo», e Peter rise così forte che si gonfiò pure lui. Sono amici da quel giorno.' },
    { scena: 'amici', testo: 'Filippo è andato a stare da Lello, Peter è rimasto con te. Si vedono nel quartiere, quando siete in giro tutti e due.' },
  ],
};
