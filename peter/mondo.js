/* I viaggi: mentre l'app è chiusa il piccione gira il mondo e torna con una cartolina.
   Una meta dopo un'ora, due dopo sei, tre dopo un giorno. */
'use strict';

const Mondo = (() => {
  const R = (x, y, w, h, f, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"${r ? ` rx="${r}"` : ''}/>`;
  const C = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
  const P = (d, f) => `<path d="${d}" fill="${f}"/>`;
  const L = (d, c, w) => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const file = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const palma = (x, y, h, c = '#1d5b45') => L(`M${x} ${y}Q${x + 6} ${y - h * 0.5} ${x + 2} ${y - h}`, '#6b4a2e', 6) + ['-34 8', '-26 -16', '0 -26', '26 -16', '34 8'].map((v) => { const [a, b] = v.split(' ').map(Number); return P(`M${x + 2} ${y - h}q${a * 0.5} ${b * 0.5 - 14} ${a} ${b}q${-a * 0.4} ${-b * 0.2 - 2} ${-a} ${-b}Z`, c); }).join('');

  /* x = dove sta il piccione (percento da sinistra), su = cosa si mette in posa */
  const CITTA = [
    { id: 'venezia', nome: 'Venezia', da: 'da Venezia', x: 74, t: 'Qui i piccioni comandano. Mi hanno già fatto sindaco.', ricordo: 'una maschera di carta', cielo: ['#ff9f7a', '#ffe3b8'],
      s: C(66, 62, 20, '#fff3cf') + R(0, 128, 300, 72, '#2f8f9c') + R(24, 74, 60, 58, '#c9573f') + R(84, 62, 46, 70, '#e9b45c') + R(130, 80, 52, 52, '#d97a5a') + R(196, 30, 20, 102, '#b5432f') + P('M194 32L206 4L218 32Z', '#2f8f7a') + file(9, (i) => R(32 + i * 17, 88 + (i % 2) * 8, 7, 13, '#4a2a2a', 3)) + P('M8 142Q12 158 26 163Q72 172 118 162Q134 156 140 136L146 138Q146 166 124 175Q72 186 24 176Q4 168 8 142Z', '#1d2440') + R(52, 160, 40, 6, '#b5432f', 3) + L('M104 168L120 120', '#6b4a2e', 4) + L('M10 186h44M170 176h50M232 192h40', '#8fd6d6', 4) },
    { id: 'roma', nome: 'Roma', da: 'da Roma', x: 78, t: 'Ho visto il Colosseo. È rotto, ma non sono stato io.', ricordo: 'mezzo etto di mortadella', cielo: ['#5fb4ea', '#e6f5ff'],
      s: R(0, 150, 300, 50, '#b9a06a') + P('M20 154V74Q20 58 60 52L150 44Q206 46 210 86V154Z', '#e0c08a') + P('M150 44Q206 46 210 86V154H186V96Z', '#cda86c') + file(3, (r) => file(8, (i) => P(`M${30 + i * 21} ${148 - r * 28}v-10a7 7 0 0 1 14 0v10Z`, '#7d5a34'))) + R(18, 92, 192, 4, '#b98f56') + R(18, 120, 192, 4, '#b98f56') + P('M250 154q-14-40 0-66 14 26 0 66Z', '#2f6b45') },
    { id: 'parigi', nome: 'Parigi', da: 'da Parigi', x: 24, t: 'Le briciole qui si chiamano croissant.', ricordo: 'mezza baguette', cielo: ['#7a8fd9', '#ffd0dc'],
      s: R(0, 160, 300, 40, '#5fa15a') + P('M184 24L176 92L150 162H168Q190 128 212 162H230L204 92L196 24Z', '#5b4a5a') + R(170, 88, 40, 8, '#3f3242') + R(158, 122, 64, 8, '#3f3242') + R(188, 8, 4, 20, '#3f3242') + L('M180 60h20M178 74h24M172 108l36 0M176 96l28 24M204 96l-28 24', '#8a7488', 3) + P('M240 160q10-26 20 0ZM118 160q8-22 16 0Z', '#3f7f45') + R(0, 178, 300, 8, '#e6d5a8') },
    { id: 'londra', nome: 'Londra', da: 'da Londra', x: 74, vesti: ['bombetta'], dono: 'bombetta', t: 'Piove. Però ho trovato un cappello.', ricordo: 'una bombetta vera', cielo: ['#7f8ea8', '#c9d2e0'],
      s: R(0, 158, 300, 42, '#5d6678') + R(58, 46, 34, 114, '#c9a35a') + P('M56 46L75 8L94 46Z', '#4a5a4a') + C(75, 66, 12, '#fff') + L('M75 66V58M75 66l6 3', '#1d2440', 3) + R(92, 104, 86, 56, '#b98f4a') + file(5, (i) => R(98 + i * 16, 114, 8, 24, '#5a4424', 3)) + R(16, 132, 92, 40, '#d3222f', 6) + file(4, (i) => R(23 + i * 21, 137, 15, 11, '#dff0ff', 2)) + R(20, 153, 84, 4, '#fff') + C(36, 173, 8, '#1b1d26') + C(88, 173, 8, '#1b1d26') + L('M130 20l-6 16M170 40l-6 16M214 14l-6 16M250 44l-6 16M150 70l-6 16M276 82l-6 16M110 6l-6 16', '#eef3fa', 2.5) },
    { id: 'madeira', nome: 'Madeira', da: 'da Madeira', x: 26, vesti: ['maglia7'], t: 'Qui è nato il numero 7. Ho fatto «siuuu» e mi ha risposto l’eco.', ricordo: 'un pallone sgonfio, come me ieri', cielo: ['#3fa7e8', '#c9f0ff'],
      s: C(254, 40, 18, '#ffe88a') + P('M90 150Q130 60 176 84Q214 30 300 110V160H90Z', '#2f8f5a') + P('M150 150Q200 90 300 130V160H150Z', '#247348') + file(6, (i) => R(170 + i * 19, 128 - (i % 3) * 9, 12, 11, '#fff', 1) + P(`M${168 + i * 19} ${128 - (i % 3) * 9}l8-7 8 7Z`, '#d9573f')) + R(0, 150, 300, 50, '#1f7fc0') + L('M20 172h40M120 184h50M214 170h44', '#8fd3f5', 4) + P('M0 176Q60 160 118 178V200H0Z', '#e9d3a0') + C(120, 172, 13, '#fff') + P('M120 164l7 5-3 8h-8l-3-8Z', '#1b1d26') },
    { id: 'atene', nome: 'Atene', da: 'da Atene', x: 76, t: 'Gli dei hanno litigato con uno grosso e tatuato. Io guardavo.', ricordo: 'un sandalo spaiato', cielo: ['#4aa3e6', '#fff0cf'],
      s: P('M0 168Q90 120 230 140L300 168V200H0Z', '#c9a86a') + P('M30 74L118 38L206 74Z', '#efe3c9') + P('M52 72L118 46L184 72Z', '#cdb98f') + R(30, 74, 176, 9, '#f7eeda') + file(7, (i) => R(38 + i * 25, 83, 13, 58, '#efe3c9') + L(`M${42 + i * 25} 86v52M${47 + i * 25} 86v52`, '#cdb98f', 2)) + R(26, 140, 184, 7, '#f7eeda') + R(20, 147, 196, 7, '#dccba5') + P('M250 166q-10-20 4-34 12 16-4 34Z', '#6b8f4a') },
    { id: 'egitto', nome: 'Il Cairo', da: 'dal Cairo', x: 26, t: 'Le piramidi sono tre nidi vuoti. Troppo grandi per una coppia sola.', ricordo: 'un sacchetto di sabbia', cielo: ['#f7a94a', '#ffeab5'],
      s: C(232, 44, 22, '#fff6d6') + P('M60 158L138 52L216 158Z', '#e0a94f') + P('M138 52L216 158H164Z', '#b9823a') + P('M176 158L232 84L288 158Z', '#e8b660') + P('M232 84L288 158H250Z', '#c18c40') + P('M20 158L58 108L96 158Z', '#d99f45') + R(0, 156, 300, 44, '#edc377') + L('M20 176q40-10 80 0t80 0 90-2', '#d9a552', 4) + palma(276, 176, 48) },
    { id: 'filadelfia', nome: 'Filadelfia', da: 'da Filadelfia', x: 50, vesti: ['guantoni'], t: 'Ho fatto tutte le scale di corsa. Volando.', ricordo: 'un paio di fasce sudate', cielo: ['#4f6fb8', '#ffd9b0'],
      s: R(70, 44, 160, 60, '#e6d3ac') + P('M62 46L150 14L238 46Z', '#cdb380') + file(6, (i) => R(80 + i * 26, 52, 11, 50, '#fbf0d6')) + file(8, (i) => R(58 - i * 8, 102 + i * 12, 184 + i * 16, 12, i % 2 ? '#d9cba8' : '#c7b68e')) + L('M30 100V30', '#6b7488', 4) + R(32, 30, 34, 22, '#d3222f') + file(3, (i) => R(32, 33 + i * 7, 34, 3, '#fff')) + R(32, 30, 14, 11, '#1f3a8c') },
    { id: 'newyork', nome: 'New York', da: 'da New York', x: 76, t: 'Sono salito in metropolitana e nessuno ha detto niente.', ricordo: 'un hot dog intero', cielo: ['#2b2f66', '#ff8f6b'],
      s: [[4, 70, 28], [34, 44, 30], [66, 86, 24], [128, 58, 30], [160, 92, 26], [188, 40, 32], [222, 76, 30], [254, 54, 40]].map(([x, y, w], i) => R(x, y, w, 170 - y, i % 2 ? '#2a3358' : '#38426f') + file(5, (r) => file(3, (c) => ((r + c + i) % 3 ? R(x + 4 + c * 8, y + 8 + r * 16, 4, 7, '#ffd98a') : '')))).join('') + R(92, 32, 32, 138, '#4a5586') + R(98, 18, 20, 16, '#4a5586') + L('M108 18V2', '#8a95c0', 4) + file(8, (r) => file(3, (c) => R(97 + c * 9, 42 + r * 15, 4, 8, '#ffe3a0'))) + R(0, 168, 300, 32, '#1d2440') + P('M24 186V174h12l10-10h32l12 10h14v12Z', '#ffc928') + C(44, 188, 7, '#0c1022') + C(90, 188, 7, '#0c1022') + R(50, 167, 11, 8, '#cfe6ff') + R(64, 167, 12, 8, '#cfe6ff') },
    { id: 'losangeles', nome: 'Los Angeles', da: 'da Los Angeles', x: 28, vesti: ['maglia23'], t: 'Ho visto giocare il numero 23. Avevo il posto migliore: sul canestro.', ricordo: 'una palma tascabile', cielo: ['#7a2f8f', '#ffb35a'],
      s: C(150, 118, 40, '#ffe08a') + P('M0 140Q60 104 130 132T300 122V170H0Z', '#5a2a6a') + R(0, 156, 300, 44, '#d9804a') + L('M0 168H300M110 200q40-34 80 0', '#fff', 3) + palma(120, 160, 92, '#2a1838') + palma(272, 160, 110, '#2a1838') + R(196, 44, 6, 116, '#2a1838') + R(168, 40, 56, 36, '#fff', 3) + R(184, 54, 22, 16, '#fff') + L('M184 54h22v16h-22Z', '#d3222f', 3) + L('M184 74h24', '#ff5a1e', 5) + L('M186 76l4 18M196 76v18M206 76l-4 18M188 84h16', '#fff', 2) },
    { id: 'rio', nome: 'Rio de Janeiro', da: 'da Rio', x: 24, vesti: ['stelle'], t: 'Quello sulla montagna tiene le ali aperte come me. Rispetto.', ricordo: 'un cocco', cielo: ['#22a3c9', '#fff2b0'],
      s: P('M96 160Q140 70 176 70Q206 70 250 160Z', '#2f7f4a') + P('M206 160Q236 104 262 104Q288 108 300 160Z', '#256b3e') + R(173, 38, 7, 34, '#f4f6fa') + R(150, 42, 53, 6, '#f4f6fa') + C(176, 33, 5, '#f4f6fa') + R(0, 152, 300, 48, '#1f8fc0') + P('M0 170Q100 150 300 182V200H0Z', '#f0d9a0') + file(9, (i) => L(`M${20 + i * 32} 192q8-8 16 0t16 0`, i % 2 ? '#fff' : '#1b1d26', 4)) + palma(276, 184, 62) },
    { id: 'tokyo', nome: 'Tokyo', da: 'da Tokyo', x: 74, vesti: ['cuffie'], t: 'Ho mangiato con le bacchette. Anzi, ho mangiato le bacchette.', ricordo: 'una lanterna', cielo: ['#ff9fc0', '#ffeef4'],
      s: C(222, 50, 26, '#ff4a4a') + P('M40 160L120 66Q134 58 148 66L228 160Z', '#6a7fc0') + P('M100 89L120 66Q134 58 148 66L168 89L156 84L146 96L134 84L122 96L112 84Z', '#fff') + R(0, 156, 300, 44, '#7fc08a') + L('M34 174V104M96 174V104', '#d3372c', 9) + P('M18 100Q65 88 112 100L108 88Q65 78 22 88Z', '#a8261d') + R(28, 112, 74, 7, '#d3372c') + file(12, (i) => C(12 + i * 25, 12 + ((i * 37) % 40), 3.5, i % 2 ? '#ff7fa8' : '#fff')) },
    { id: 'pechino', nome: 'La Grande Muraglia', da: 'dalla Muraglia', x: 24, t: 'È lunga. A metà mi sono seduto.', ricordo: 'un ventaglio', cielo: ['#8fc7d9', '#fff3d0'],
      s: P('M0 130Q60 70 130 104T300 60V200H0Z', '#7aa56a') + P('M0 160Q90 110 170 140T300 110V200H0Z', '#5a8a4f') + P('M70 200Q110 150 160 138Q200 128 214 100Q226 78 300 70V84Q238 92 228 112Q214 146 168 156Q130 166 104 200Z', '#d9c199') + L('M70 198Q110 148 160 136Q200 126 214 98Q226 76 300 68', '#b0946a', 5) + R(150, 100, 34, 42, '#cbb086') + P('M144 100h46l-8-14h-30Z', '#8a5a3a') + R(161, 116, 12, 18, '#5a3f28', 6) + R(256, 44, 24, 30, '#cbb086') + P('M252 44h32l-6-10h-20Z', '#8a5a3a') },
    { id: 'sydney', nome: 'Sydney', da: 'da Sydney', x: 22, vesti: ['occhiali'], t: 'Qui è estate a Natale. Ho sudato le piume.', ricordo: 'un boomerang (è tornato prima di me)', cielo: ['#1f8fe0', '#cdf1ff'],
      s: L('M60 128Q170 20 290 128', '#5d6884', 8) + L('M60 130H296', '#5d6884', 6) + file(9, (i) => L(`M${84 + i * 24} 130V${[104, 84, 72, 66, 66, 72, 84, 98, 114][i]}`, '#5d6884', 3)) + R(0, 146, 300, 54, '#1c6fb0') + P('M110 150Q116 92 168 84Q150 116 160 150Z', '#fff') + P('M146 150Q156 78 214 70Q190 108 200 150Z', '#f0f3f8') + P('M190 150Q200 96 246 92Q228 120 236 150Z', '#fff') + R(98, 146, 154, 12, '#c9a87a') + L('M20 176h50M130 186h60M220 174h44', '#8fcdf2', 4) },
    { id: 'polo', nome: 'Polo Nord', da: 'dal Polo Nord', x: 74, vesti: ['sciarpa'], t: 'Qui non c’è nemmeno una briciola. Torno subito.', ricordo: 'una palla di neve (era)', cielo: ['#0c1a48', '#2f6f8f'],
      s: L('M10 60Q70 10 130 54T290 34', '#3fe0a0', 14) + L('M20 78Q90 34 150 74T294 58', '#7a5fe0', 8) + file(10, (i) => C(16 + i * 30, 14 + ((i * 53) % 80), 1.6, '#fff')) + P('M0 150Q80 128 160 144T300 138V200H0Z', '#e8f3fc') + P('M34 158a44 40 0 0 1 88 0Z', '#fff') + P('M64 158v-14a14 14 0 0 1 28 0v14Z', '#2f4a78') + L('M38 142h28M90 142h28M50 126h56', '#b9d3ea', 3) + L('M160 160V96', '#6b4a2e', 6) + P('M150 96h50l10 9-10 9h-50Z', '#d3372c') + `<text x="176" y="111" text-anchor="middle" font-size="13" fill="#fff" ${FONT_SVG}>NORD</text>` },
    { id: 'luna', nome: 'La Luna', da: 'dalla Luna', x: 26, vesti: ['casco'], dono: 'casco', t: 'Qua sopra le macchie scure sono basalto. Dillo a Nonna Scienze.', ricordo: 'un sasso: è basalto, è nero, cioè scuro', cielo: ['#05070f', '#141a38'],
      s: file(22, (i) => C((i * 67) % 300, (i * 41) % 120, i % 3 ? 1.2 : 2, '#fff')) + C(226, 56, 32, '#2f8fe0') + P('M206 36q16-12 30-8-4 12-14 12t-8 12-12-4ZM228 66q12-8 24-2-6 18-22 18-8-8-2-16Z', '#4fb86a') + P('M0 150Q80 126 170 140T300 134V200H0Z', '#c3c8d6') + `<ellipse cx="70" cy="172" rx="30" ry="8" fill="#9aa1b5"/><ellipse cx="190" cy="180" rx="44" ry="10" fill="#8d95aa"/><ellipse cx="258" cy="154" rx="18" ry="5" fill="#a5acbf"/>` + L('M150 158V92', '#f1f4fa', 4) + P('M152 92h48v28h-48Z', '#ff5a4e') + `<text x="176" y="113" text-anchor="middle" font-size="19" fill="#fff" ${FONT_SVG}>${IO.lettera}</text>` },
  ];
  const trova = (id) => CITTA.find((c) => c.id === id);
  const fatte = () => Object.keys(S.viaggi.fatti);
  const lunaAperta = () => fatte().filter((x) => x !== 'luna').length >= CITTA.length - 1;

  let n = 0;
  function quadro(c) { const k = 'cie' + (++n); return `<svg class="veduta" viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.cielo[0]}"/><stop offset="1" stop-color="${c.cielo[1]}"/></linearGradient></defs><rect width="300" height="200" fill="url(#${k})"/>${c.s}</svg>`; }
  /* Riempie el con la cartolina e il piccione in posa; restituisce il piccione */
  function cartolina(el, c, conNome = true) {
    el.className = 'cartolina';
    el.innerHTML = quadro(c) + `<svg class="turista" style="left:${c.x}%" aria-hidden="true"></svg>${conNome ? `<b>Saluti ${c.da}</b>` : ''}`;
    const p = new Piccione($('.turista', el), { g: 0.42, vestiti: [...S.indosso.filter((id) => !(c.vesti || []).some((v) => VESTITI.find((x) => x.id === v)?.slot.some((s) => VESTITI.find((x) => x.id === id)?.slot.includes(s)))), ...(c.vesti || [])] });
    p.imposta('felice'); return p;
  }

  function scegliMeta() {
    if (trova(S.viaggi.meta)) return S.viaggi.meta;
    const nuove = CITTA.filter((c) => !S.viaggi.fatti[c.id] && c.id !== 'luna');
    S.viaggi.meta = (lunaAperta() && !S.viaggi.fatti.luna ? trova('luna') : pesca(nuove.length ? nuove : CITTA)).id;
    return S.viaggi.meta;
  }
  function parti() {
    const c = trova(scegliMeta()), f = S.viaggi.fatti[c.id], nuova = !f;
    S.viaggi.fatti[c.id] = { n: (f?.n || 0) + 1, q: Date.now() }; S.viaggi.meta = null;
    return { c, nuova, aura: nuova ? (c.id === 'luna' ? 300 : 40) : 10 };
  }

  /* Le cartoline arrivano una alla volta, con il timbro */
  function mostra(giri, titolo, dopo) {
    const r = giri.shift(), ultimo = !giri.length;
    if (!r) { dopo?.(); return; }
    const regalo = r.nuova && r.c.dono && prendi(r.c.dono) ? VESTITI.find((v) => v.id === r.c.dono) : null;
    const f = finestra(`<p class="occhiello">${titolo}</p><div id="carta"></div><p class="scritto">«${r.c.t}»</p><p class="ricordo">Ha portato ${r.c.ricordo}.${regalo ? ` Nell’armadio c’è: ${regalo.nome}.` : ''} <b>+${r.aura} aura</b></p><button class="piena" id="avanti">${ultimo ? (titolo === 'Arrivato!' ? 'Continua' : 'Bentornato') : 'E poi?'}</button>`, { chiudibile: false });
    f.classList.add('posta'); const p = cartolina($('#carta', f), r.c); vivi.finestra = [p]; setTimeout(() => { p.salta(420); p.parla(900); }, 350);
    Suoni.suona('timbro'); if (r.c.id === 'luna' || r.nuova) setTimeout(() => Suoni.suona('aura'), 260);
    setTimeout(() => Suoni.parla(r.c.t), 500);
    $('#avanti', f).onclick = () => { daiAura(r.aura, true); chiudiFinestra(); mostra(giri, titolo, dopo); };
  }
  /* Chiamata quando si riapre l'app dopo un po' */
  function tornato(ore) {
    if (ore < 1 || !S.aperto) return false;
    const giri = []; for (let i = 0; i < (ore >= 24 ? 3 : ore >= 6 ? 2 : 1); i++) giri.push(parti());
    S.umore = limita(S.umore + 6 * giri.length, 8, 100); salva(); mostraStato();
    mostra(giri, 'Mentre non c’eri', () => { if (ore > 20 && scena === 'casa') filippoDice(pesca(FRASI.tornato)); });
    return true;
  }

  /* Volo in diretta: decollo, nuvole, atterraggio */
  function vola(id) {
    if (S.carica < 35) { Suoni.suona('sbagliato'); avvisa(`Per volare servono 35 di carica: ${CHI.nome} ne ha ${Math.floor(S.carica)}`); return; }
    if (id) S.viaggi.meta = id;
    S.carica -= 35; const giro = parti(); salva(); mostraStato();
    const v = $('#volo'), p = new Piccione($('#volo svg.volante-io'), { g: 0.35, vestiti: S.indosso }), prima = scena;
    v.hidden = false; vivi.volo = [p]; scena = 'volo'; p.imposta('gasato'); p.set({ tvola: 1, tinc: -8 }); Suoni.suona('decollo');
    setTimeout(() => { v.hidden = true; vivi.volo = []; if (scena === 'volo') scena = prima; Suoni.suona('atterra'); mostra([giro], 'Arrivato!', () => { if (scena === 'viaggi') disegna(); }); }, CALMO.matches ? 500 : 2300);
  }

  function scheda(id) {
    const c = trova(id), f0 = S.viaggi.fatti[id], chiusa = id === 'luna' && !lunaAperta();
    const f = finestra(`<div id="carta"></div>${f0 ? `<p class="scritto">«${c.t}»</p><p class="ricordo">In valigia: ${c.ricordo}. Ci è stato ${f0.n === 1 ? 'una volta' : f0.n + ' volte'}, l’ultima il ${new Date(f0.q).toLocaleDateString('it-IT')}.</p>` : `<h2>${c.nome}</h2><p>${chiusa ? `Prima deve vedere tutto il resto: mancano ${CITTA.length - 1 - fatte().length} posti.` : `${CHI.nome} non c’è mai stato.`}</p>`}${chiusa ? '<button class="piena" data-chiudi>Va bene</button>' : `<button class="piena" id="adesso">Vola adesso (−35 carica)</button><button class="vuota" id="meta">${S.viaggi.meta === id ? 'È già la prossima meta' : 'Ci va quando chiudo l’app'}</button>`}`);
    f.classList.add('posta');
    if (f0) vivi.finestra = [cartolina($('#carta', f), c)]; else { $('#carta', f).className = 'cartolina buia'; $('#carta', f).innerHTML = quadro(c); }
    if (chiusa) return;
    $('#adesso', f).onclick = () => { chiudiFinestra(); vola(id); };
    $('#meta', f).onclick = () => { S.viaggi.meta = id; salva(); chiudiFinestra(); disegna(); Suoni.suona('timbro'); };
  }

  let V = null;
  function disegna() {
    const meta = trova(scegliMeta()), quante = fatte().length; salva();
    if (!V) { V = new Piccione($('#viaggiatore'), { g: 0.3, vestiti: S.indosso }); vivi.viaggi.push(V); }
    V.vesti(S.indosso); V.set({ tg: gonfioBase() }); V.imposta('felice');
    $('#meta-nome').textContent = meta.nome;
    $('#viaggi-conto').textContent = `${quante} ${quante === 1 ? 'posto visto' : 'posti visti'} su ${CITTA.length}`;
    $('#album').innerHTML = CITTA.map((c) => {
      const v = S.viaggi.fatti[c.id];
      return `<button class="posto${v ? '' : ' buio'}${S.viaggi.meta === c.id ? ' scelto' : ''}" data-citta="${c.id}">${quadro(c)}<b>${c.nome}</b></button>`;
    }).join('');
  }
  $('#album').addEventListener('click', (e) => { const b = e.target.closest('[data-citta]'); if (b) { Suoni.suona('tocco'); scheda(b.dataset.citta); } });
  $('#b-vola').addEventListener('click', () => vola());

  return { CITTA, trova, tornato, vola, disegna, scegliMeta, cartolina, quadro };
})();
