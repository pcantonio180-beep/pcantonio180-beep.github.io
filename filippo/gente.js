/* Chi abita nel quartiere, cosa si mangia, dove si vola e com'è fatto un piccione.
   Anche qui si possono cambiare a mano le frasi tra le virgolette. */
'use strict';

/* voce = quanto è acuta la voce, gola = quanto è acuto il verso, dono = cosa regala quando siete amici per la pelle */
const AMICI = [
  { id: 'ciro', nome: 'Ciro il Fornaio', mestiere: 'Fa il pane di ieri', x: 690, scala: 1.04, g: 0.5, voce: 0.8, gola: 0.8, dono: 'toque', sempre: ['toque', 'baffi'],
    colori: { corpo: '#f0e4d2', scuro: '#c4ad8e', pancia: '#fffaf0', testa: '#e6d4b8', collo1: '#e0b070', collo2: '#c98a4a', becco: '#5b4632', cera: '#ffffff', occhio: '#8a5a2c', zampe: '#e8804a' },
    frasi: ['Il pane di ieri è la mia specialità.', 'Mi sveglio alle quattro. Di pomeriggio.', 'Le briciole non si buttano. Si investono.', 'Senti che profumo. No, quello è il tubo.'],
    segreti: ['Ti dico una cosa: i cornetti di Nonna Bar li faccio io.', 'Quando passi tu metto da parte la punta del cuozzo.'] },
  { id: 'pina', nome: 'Zia Pina', mestiere: 'Dal balcone vede tutto', x: 1090, scala: 0.98, g: 0.42, voce: 1.35, gola: 1.15, dono: 'foulard', sempre: ['foulard', 'perle'],
    colori: { corpo: '#c9b3d6', scuro: '#8f749f', pancia: '#eadff0', testa: '#b196c1', collo1: '#d77fb0', collo2: '#8a5fb0', becco: '#4a3a55', cera: '#fff', occhio: '#5fae8f', zampe: '#e8737c' },
    frasi: ['Ti ho visto ieri. Da quel balcone vedo tutto.', 'Sei ingrassato. Bravo.', 'Copriti, che c’è corrente. Lo so che hai le piume.', 'Hai mangiato? E perché no?'],
    segreti: ['Tua madre da piccola volava storta. Non dirle che te l’ho detto.', 'Ti ho fatto un maglione. Ha tre maniche, non chiedere.'] },
  { id: 'gennarino', nome: 'Gennarino', mestiere: 'Il più piccolo del quartiere', x: 1330, scala: 0.72, g: 0.05, voce: 2, gola: 1.6, dono: 'capindietro', sempre: ['capindietro'],
    colori: { corpo: '#8fd0e8', scuro: '#4f95b3', pancia: '#d9f2fb', testa: '#6db7d4', collo1: '#ffd23f', collo2: '#ff9a4e', becco: '#2f4654', cera: '#fff', occhio: '#ff7a2e', zampe: '#ff8a5e' },
    frasi: ['Da grande voglio essere gonfio come te.', 'Ho trovato una patatina intera. Intera!', 'Fai più mille aura? Fallo. Fallo ancora.', 'Ho sei mesi. Quasi sette.'],
    segreti: ['A scuola ho detto che sei mio cugino.', 'Ho imparato a gonfiarmi. Guarda. Guarda! Ecco, è finito.'] },
  { id: 'salsedine', nome: 'Capitan Salsedine', mestiere: 'Lupo di mare, soffre il mare', x: 1480, scala: 1.06, g: 0.55, voce: 0.6, gola: 0.7, dono: 'capitano', sempre: ['capitano', 'baffi'],
    colori: { corpo: '#5f7f9c', scuro: '#37506a', pancia: '#c8d8e6', testa: '#48657f', collo1: '#2f9ac0', collo2: '#1f5f8f', becco: '#d99a3a', cera: '#fff', occhio: '#bfe6ff', zampe: '#d99a3a' },
    frasi: ['Ho fatto Napoli-Procida a piedi. Sul traghetto.', 'Il mare oggi è mosso. Come la zuppa.', 'Un gabbiano mi rubò la pizza. Era quello del Molo.', 'Terra! Ah no, è il marciapiede.'],
    segreti: ['Non so nuotare. Ma tu acqua in bocca.', 'Se vai sulla Luna portami un sasso. Dicono che è basalto.'] },
  { id: 'tubo', nome: 'DJ Tubo', mestiere: 'Mette i dischi dentro una grondaia', x: 1810, scala: 0.98, g: 0.34, voce: 1.1, gola: 0.95, dono: 'stelle', sempre: ['stelle', 'cuffie'],
    colori: { corpo: '#6b4fb0', scuro: '#43307a', pancia: '#a68fe0', testa: '#553d94', collo1: '#2ff0c0', collo2: '#ff2f9d', becco: '#1d1436', cera: '#fff', occhio: '#2ff0c0', zampe: '#ff5fae' },
    frasi: ['Abito nella grondaia. C’è un’acustica pazzesca.', 'Questa base l’ho fatta con il rubinetto.', 'Tu fai il coro: tu-tuba, tu-tuba.', 'Alza le ali. L’altra ala. Ecco.'],
    segreti: ['Il prossimo pezzo si chiama «Secondo panino».', 'Ti ho campionato mentre ti sgonfiavi. Spacca.'] },
  { id: 'toto', nome: 'Totò Stecca', mestiere: 'Non perde a biliardo dal 1998', x: 2110, scala: 1, g: 0.3, voce: 0.7, gola: 0.85, dono: 'coppola', sempre: ['coppola', 'gilet'],
    colori: { corpo: '#7d7468', scuro: '#4d463d', pancia: '#b8ac9c', testa: '#5f574c', collo1: '#3f8f5f', collo2: '#8f3f4f', becco: '#24211c', cera: '#eee', occhio: '#ffd23f', zampe: '#c9573f' },
    frasi: ['Io non guardo la palla. La palla guarda me.', 'Una volta ho fatto buca dal balcone.', 'Vieni in sala, ti insegno a perdere.', 'Il gesso si mette. Non si mangia.'],
    segreti: ['Il trucco è mirare piano e gonfiarsi tanto.', 'Nel 1998 non ero nato. Però suona bene.'] },
];

const FRASI_MAMMA = {
  arrivo: ['Eccolo, l’amore mio. Hai mangiato?', 'Vieni qua, che hai una piuma storta.', 'Finalmente! Ti ho tenuto da parte la parmigiana.'],
  abbraccio: ['Sei gonfio come il giorno che sei nato. No, di più.', 'Ti ho covato diciotto giorni, un abbraccio me lo devi.', 'Stringi, che le ali le hai grandi.'],
  parmigiana: ['Ne hai mangiata poca. Tre porzioni è poco.', 'La parmigiana non ingrassa, gonfia.'],
  ancora: ['Ancora? E vieni qua.', 'Oggi già fatto, ma con mamma non si conta.'],
};
const FRASI_PAPA = {
  arrivo: ['Il petto. Alto. Bravo.', 'Alla tua età facevo il lungomare in un respiro.', 'Siediti. Anzi no, i piccioni non si siedono.'],
  consigli: ['Se hai paura, gonfiati. Se non hai paura, gonfiati lo stesso.', 'Non litigare mai con un gabbiano prima di pranzo.', 'Quando la prof ti chiama alla cattedra, cammina piano. Sembra che sai.', 'Il primo che si sgonfia ha perso. Vale per tutto.', 'La stecca si tiene leggera. Come una patatina.', 'Un amico si riconosce da come divide il panino.', 'L’aura non si chiede. Si aspetta con il petto fuori.', 'Vola basso quando sei gonfio. È fisica.', 'Si torna sempre a casa. Magari con una pizza.'],
  ancora: ['Un consiglio al giorno. Gli altri si pagano.', 'Te l’ho già detto oggi. Tieni alto il petto.'],
};

/* Quello che ci si può dire in piazza tra i due piccioni (sono gli stessi nomi che accetta il server) */
const GESTI = {
  ciao: { nome: 'Ciao', frase: 'Oh, fra!' },
  petto: { nome: 'Petto contro petto', frase: 'Petto!' },
  balla: { nome: 'Balla', frase: 'Vai con la base!' },
  gasa: { nome: 'Gasa', frase: 'GASA!' },
  ridi: { nome: 'Ridi', frase: 'Ahahah!' },
  caffe: { nome: 'Offri un caffè', frase: 'Caffè pagato.' },
  fischio: { nome: 'Fischia', frase: 'Scendi in piazza!' },
};

/* Com'è fatto. x e y sono sul disegno grande 400 x 440. */
const ANATOMIA = [
  { id: 'bussola', nome: 'La bussola', x: 200, y: 92, t: 'Sta qui dentro da qualche parte. Un piccione ritrova casa anche da centinaia di chilometri: per questo Filippo può girare il mondo e tornare per cena.' },
  { id: 'occhi', nome: 'Gli occhi', x: 252, y: 128, t: 'Sono messi ai lati, così vede quasi tutto intorno senza girarsi. Sa sempre dov’è il panino.' },
  { id: 'becco', nome: 'Il becco', x: 200, y: 166, t: 'Beve come con la cannuccia, senza alzare la testa. Quasi nessun altro uccello ci riesce.' },
  { id: 'collo', nome: 'Il collo', x: 150, y: 196, t: 'I colori che cambiano sono un trucco della luce: rimbalza sulle piume e a ogni passo sembra di un altro colore.' },
  { id: 'petto', nome: 'Il petto', x: 200, y: 268, t: 'Il pezzo forte. Lo riempie d’aria per farsi grosso: lo fanno anche i piccioni veri, quando vogliono fare colpo.' },
  { id: 'ali', nome: 'Le ali', x: 318, y: 270, t: 'Un piccione viaggiatore può superare i 70 all’ora. Filippo anche, se c’è discesa.' },
  { id: 'zampe', nome: 'Le zampe', x: 168, y: 392, t: 'Rosse di natura. Quando cammina tiene ferma la testa a ogni passo, per vederci bene: è per questo che sembra annuire.' },
  { id: 'coda', nome: 'La coda', x: 258, y: 366, t: 'Fa da timone e da freno. Al bar fa anche da scopa.' },
];

/* ---------- bar ---------- */
const CIBI = [
  { id: 'briciole', tipo: 'Colazione', nome: 'Briciole', nota: 'Gratis, sempre', prezzo: 0, fame: 7, carica: 0, umore: 0, svg: '<path d="M8 34l6-5 7 4-3 6-8 1zM24 38l5-6 7 3-1 6-8 2zM19 25l5-4 5 3-3 5-6 1zM36 27l5-3 4 4-4 4-5-1z" fill="#d99a4e"/>' },
  { id: 'cornetto', tipo: 'Colazione', nome: 'Cornetto', nota: 'Pancia +18', prezzo: 40, fame: 18, carica: 5, umore: 5, svg: '<path d="M4 34C6 14 40 14 42 34C36 26 30 27 28 32H18C16 27 10 26 4 34Z" fill="#e39a3b"/><path d="M12 24l5 8M20 19l1 13M34 24l-5 8M27 19l-2 13" stroke="#b26c1c" stroke-width="2.500" stroke-linecap="round"/>' },
  { id: 'panino1', tipo: 'Colazione', duro: 1, nome: 'Primo panino', nota: 'È la colazione', prezzo: 60, fame: 30, carica: 8, umore: 5, svg: '<path d="M5 22C6 8 40 8 41 22Z" fill="#dc9440"/><path d="M4 24h38l-4 5-5-3-5 4-6-4-6 4-6-4-5 3z" fill="#4faf4a"/><path d="M5 29h36v4H5z" fill="#ef7f86"/><path d="M5 34h36c0 6-3 8-7 8H12c-4 0-7-2-7-8Z" fill="#c97f2e"/>' },
  { id: 'mais', tipo: 'Colazione', duro: 1, nome: 'Pannocchia', nota: 'Da piccione serio', prezzo: 45, fame: 20, carica: 12, umore: 2, svg: '<path d="M14 42C6 30 10 20 12 14C18 24 20 34 20 42ZM32 42C40 30 36 20 34 14C28 24 26 34 26 42Z" fill="#4faf4a"/><rect x="14" y="3" width="18" height="36" rx="9" fill="#ffcf33"/><path d="M20 5v32M26 5v32M14 12h18M14 19h18M14 26h18M14 33h18" stroke="#d99a16" stroke-width="1.800"/>' },
  { id: 'panino2', tipo: 'Salato', duro: 1, nome: 'Secondo panino', nota: 'È il pranzo', prezzo: 60, fame: 34, carica: 8, umore: 5, svg: '<path d="M5 20C6 6 40 6 41 20Z" fill="#c97f2e"/><path d="M5 21h36v4H5z" fill="#ffd84d"/><path d="M5 26h36v5H5z" fill="#8f3f2a"/><path d="M4 31h38l-4 4H8z" fill="#4faf4a"/><path d="M5 35h36c0 5-3 7-7 7H12c-4 0-7-2-7-7Z" fill="#b56c22"/><g fill="#fff3d6"><circle cx="16" cy="13" r="1.500"/><circle cx="24" cy="11" r="1.500"/><circle cx="31" cy="14" r="1.500"/></g>' },
  { id: 'crocche', tipo: 'Salato', duro: 1, nome: 'Crocchè', nota: 'Pancia +16', prezzo: 35, fame: 16, carica: 4, umore: 6, svg: '<g transform="rotate(-24 23 23)"><rect x="5" y="9" width="35" height="13" rx="6.500" fill="#d98b2e"/><path d="M10 12h4M18 11h5M28 12h4M14 17h5M25 18h6" stroke="#f3b65a" stroke-width="2.400" stroke-linecap="round"/><rect x="8" y="26" width="33" height="13" rx="6.500" fill="#c97a22"/><path d="M13 29h5M23 29h4M32 30h4M17 35h6M28 35h4" stroke="#f0ac4c" stroke-width="2.400" stroke-linecap="round"/></g>' },
  { id: 'frittatina', tipo: 'Salato', duro: 1, nome: 'Frittatina di pasta', nota: 'Pancia +28', prezzo: 70, fame: 28, carica: 6, umore: 10, svg: '<ellipse cx="23" cy="27" rx="20" ry="13" fill="#b96d1c"/><ellipse cx="23" cy="22" rx="20" ry="13" fill="#e2a03a"/><path d="M31 11a9 9 0 0 1 11 9q-6 5-11 1t0-10Z" fill="#fbf0d2"/><path d="M33 14q5 1 6 5M32 18q3 1 5 0" stroke="#e8c46a" stroke-width="2" fill="none"/><path d="M10 18h5M17 25h6M9 25h3M20 15h5" stroke="#f7c869" stroke-width="2.400" stroke-linecap="round"/>' },
  { id: 'cuoppo', tipo: 'Salato', duro: 1, nome: 'Cuoppo fritto', nota: 'Pancia +32', prezzo: 85, fame: 32, carica: 6, umore: 12, svg: '<circle cx="14" cy="14" r="6" fill="#e2a03a"/><circle cx="24" cy="10" r="7" fill="#d98b2e"/><circle cx="34" cy="14" r="6" fill="#e9ae4c"/><circle cx="19" cy="17" r="5" fill="#f3c069"/><circle cx="29" cy="18" r="5" fill="#c97a22"/><path d="M5 17H41L24 45Z" fill="#c9a878"/><path d="M5 17H41L35 27Q20 20 9 24Z" fill="#e3c79c"/><path d="M28 27l8-9" stroke="#a8875a" stroke-width="2"/>' },
  { id: 'pizza', tipo: 'Salato', nome: 'Pizza a portafoglio', nota: 'Pancia +45', prezzo: 120, fame: 45, carica: 10, umore: 12, svg: '<path d="M6 12Q24 2 42 12L25 44Z" fill="#e0a04a"/><path d="M10 15Q24 8 38 15L25 40Z" fill="#d3372c"/><circle cx="20" cy="19" r="4" fill="#fff"/><circle cx="29" cy="22" r="4" fill="#fff"/><circle cx="24" cy="30" r="3" fill="#fff"/><path d="M24 14q5-1 6 3-5 1-6-3Z" fill="#3b8f3a"/>' },
  { id: 'spaghetti', tipo: 'Salato', nome: 'Spaghetto al pomodoro', nota: 'Pancia +40', prezzo: 100, fame: 40, carica: 14, umore: 10, svg: '<ellipse cx="23" cy="33" rx="21" ry="9" fill="#d3daea"/><ellipse cx="23" cy="31" rx="17" ry="6" fill="#fff"/><path d="M8 29C8 14 38 14 38 29Q23 38 8 29Z" fill="#f2c25a"/><path d="M11 27q7-9 14 0t11-1M12 22q8-5 14 1t9-1M15 31q8-5 17 0" stroke="#c98f24" stroke-width="1.800" fill="none"/><path d="M14 19Q23 10 32 19Q28 25 23 23T14 19Z" fill="#d3372c"/><path d="M22 14q6-3 8 1-5 4-8-1Z" fill="#3b8f3a"/>' },
  { id: 'mozzarella', tipo: 'Salato', nome: 'Mozzarella', nota: 'Pancia +24', prezzo: 65, fame: 24, carica: 5, umore: 9, svg: '<ellipse cx="23" cy="37" rx="20" ry="6" fill="#4a90c9"/><ellipse cx="23" cy="35" rx="16" ry="4" fill="#a9d6f0"/><circle cx="23" cy="22" r="15" fill="#fff"/><path d="M12 30a15 15 0 0 0 24-2q-10 6-24 2Z" fill="#dfe6f1"/><path d="M18 9q5-6 10 0-5 4-10 0Z" fill="#eef2f8"/><path d="M31 33q4 0 4 4" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none"/>' },
  { id: 'graffa', tipo: 'Dolci', nome: 'Graffa', nota: 'Umore +20', prezzo: 90, fame: 16, carica: 5, umore: 20, svg: '<circle cx="23" cy="24" r="13" fill="none" stroke="#d98b38" stroke-width="12"/><g fill="#fff"><circle cx="12" cy="17" r="1.500"/><circle cx="20" cy="9" r="1.500"/><circle cx="32" cy="13" r="1.500"/><circle cx="37" cy="24" r="1.500"/><circle cx="31" cy="35" r="1.500"/><circle cx="18" cy="37" r="1.500"/><circle cx="10" cy="28" r="1.500"/></g>' },
  { id: 'sfogliatella', tipo: 'Dolci', duro: 1, nome: 'Sfogliatella riccia', nota: 'Umore +22', prezzo: 95, fame: 18, carica: 6, umore: 22, svg: '<path d="M3 34C6 12 34 4 43 12C44 28 28 42 3 34Z" fill="#dd9a3c"/><path d="M8 32C14 18 28 10 40 13M12 34C20 24 31 16 41 17M18 35C26 29 34 23 41 21M6 29C10 17 22 9 34 9" stroke="#a8661a" stroke-width="2.200" fill="none"/><path d="M3 34Q14 32 22 36Q12 38 3 34Z" fill="#fff3d0"/><g fill="#fff"><circle cx="24" cy="15" r="1.300"/><circle cx="31" cy="20" r="1.300"/><circle cx="17" cy="23" r="1.300"/><circle cx="35" cy="13" r="1.300"/></g>' },
  { id: 'baba', tipo: 'Dolci', nome: 'Babà', nota: 'Umore +24', prezzo: 100, fame: 14, carica: 4, umore: 24, svg: '<path d="M14 22H32L29 42Q23 45 17 42Z" fill="#c9762a"/><path d="M18 24l1 17M23 24v18M28 24l-1 17" stroke="#9a5416" stroke-width="2"/><ellipse cx="23" cy="16" rx="16" ry="11" fill="#e39a3b"/><path d="M11 13Q16 6 25 7" stroke="#ffd58a" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M13 21q10 6 20 0" stroke="#9a5416" stroke-width="2" fill="none"/>' },
  { id: 'zeppola', tipo: 'Dolci', nome: 'Zeppola', nota: 'Umore +21', prezzo: 90, fame: 20, carica: 4, umore: 21, svg: '<ellipse cx="23" cy="31" rx="20" ry="11" fill="#b96d1c"/><ellipse cx="23" cy="27" rx="20" ry="11" fill="#e2a03a"/><path d="M10 25Q12 14 23 15T36 25Q30 30 23 27T10 25Z" fill="#fff0b8"/><circle cx="23" cy="14" r="5.500" fill="#a5162a"/><path d="M23 9q2-5 7-5" stroke="#4d2b14" stroke-width="2" fill="none"/><path d="M7 27q3 5 8 6" stroke="#fff" stroke-width="2" stroke-dasharray="1 4" stroke-linecap="round"/>' },
  { id: 'gelato', tipo: 'Dolci', nome: 'Gelato', nota: 'Umore +18', prezzo: 75, fame: 12, carica: 4, umore: 18, svg: '<path d="M13 24H33L23 45Z" fill="#d99a4e"/><path d="M16 27l10 11M23 25l6 7M30 27L20 38M23 25l-6 7" stroke="#a86a24" stroke-width="1.600"/><circle cx="16" cy="18" r="9" fill="#ff9ab0"/><circle cx="30" cy="18" r="9" fill="#fff3d6"/><circle cx="23" cy="10" r="9" fill="#7a4a2a"/><path d="M8 22q3 6 6 1t6 2 6-1 6 1 6-3" fill="#ff9ab0"/>' },
  { id: 'anguria', tipo: 'Dolci', nome: 'Anguria', nota: 'Fresca, +15 carica', prezzo: 50, fame: 14, carica: 15, umore: 8, svg: '<path d="M3 16H43A20 20 0 0 1 3 16Z" fill="#2f8f4a"/><path d="M6 16H40A17 17 0 0 1 6 16Z" fill="#eafad8"/><path d="M8 16H38A15 15 0 0 1 8 16Z" fill="#ef4a4f"/><g fill="#2a1512"><ellipse cx="16" cy="20" rx="1.300" ry="2"/><ellipse cx="23" cy="24" rx="1.300" ry="2"/><ellipse cx="30" cy="20" rx="1.300" ry="2"/><ellipse cx="23" cy="18" rx="1.300" ry="2"/></g>' },
  { id: 'caffe', tipo: 'Da bere', beve: 1, nome: 'Caffè', nota: 'Carica +25', prezzo: 35, fame: 0, carica: 25, umore: 3, svg: '<ellipse cx="22" cy="42" rx="20" ry="5" fill="#d3daea"/><path d="M8 20h28v9a14 14 0 0 1-28 0z" fill="#f4f1ea" stroke="#c9b99b" stroke-width="2"/><path d="M36 23h3a5 5 0 0 1 0 11h-5" fill="none" stroke="#c9b99b" stroke-width="3"/><ellipse cx="22" cy="20" rx="14" ry="4" fill="#4a2410"/><path d="M17 13q-3-4 0-8M26 13q-3-4 0-8" stroke="#a9b2c8" stroke-width="2.500" fill="none" stroke-linecap="round"/>' },
  { id: 'gassosa', tipo: 'Da bere', beve: 1, nome: 'Gassosa', nota: 'Gasa e basta', prezzo: 80, fame: 4, carica: 40, umore: 12, svg: '<path d="M18 4h10v7l4 8v22a3 3 0 0 1-3 3H17a3 3 0 0 1-3-3V19l4-8z" fill="#9fdcf2"/><path d="M14 23h18v12H14z" fill="#d3372c"/><path d="M17 1h12v5H17z" fill="#ffd23f"/><g fill="#fff"><circle cx="19" cy="17" r="1.600"/><circle cx="26" cy="14" r="1.600"/><circle cx="24" cy="39" r="1.600"/></g>' },
  { id: 'limonata', tipo: 'Da bere', beve: 1, nome: 'Limonata a cosce aperte', nota: 'Fa i rutti. Carica +30', prezzo: 60, fame: 2, carica: 30, umore: 10, svg: '<path d="M10 12H34L31 42a3 3 0 0 1-3 2H16a3 3 0 0 1-3-2Z" fill="#fff6b0"/><path d="M11 20H33L31 42a3 3 0 0 1-3 2H16a3 3 0 0 1-3-2Z" fill="#ffe14a"/><circle cx="35" cy="12" r="8" fill="#ffd23f"/><circle cx="35" cy="12" r="5.500" fill="#fff6b0"/><path d="M35 7v10M30 12h10" stroke="#ffd23f" stroke-width="1.600"/><path d="M20 2L24 40" stroke="#ff5a4e" stroke-width="3" stroke-linecap="round"/><g fill="#fff"><circle cx="17" cy="30" r="1.600"/><circle cx="26" cy="26" r="1.600"/><circle cx="19" cy="37" r="1.400"/></g>' },
  { id: 'cioccolata', tipo: 'Da bere', beve: 1, nome: 'Cioccolata calda', nota: 'Umore +16', prezzo: 70, fame: 10, carica: 14, umore: 16, svg: '<ellipse cx="21" cy="42" rx="17" ry="4" fill="#d3daea"/><path d="M7 16h28v18a8 8 0 0 1-8 8H15a8 8 0 0 1-8-8z" fill="#ff5a4e"/><path d="M35 20h4a5 5 0 0 1 0 12h-4" fill="none" stroke="#ff5a4e" stroke-width="3.500"/><ellipse cx="21" cy="16" rx="14" ry="4.500" fill="#4a2410"/><path d="M11 14q3-7 8-4 4-6 8-1 5 0 4 6-10 5-20-1Z" fill="#fff"/><path d="M7 26h28" stroke="#fff" stroke-width="3" stroke-dasharray="3 3"/>' },
];

/* Il piatto del giorno cambia da solo, uguale per tutti e due i piccioni */
const giornoN = () => { const d = new Date(); return Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 86400000); };
const piattoDelGiorno = () => { const l = CIBI.filter((c) => c.prezzo >= 60); return l[(giornoN() * 7) % l.length].id; };
