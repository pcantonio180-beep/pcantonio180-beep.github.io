/* Tiene l'app sul telefono: si apre anche senza internet. VERSIONE la scrive costruisci.py. */
const NOME = 'filippo-', VERSIONE = NOME + 'aae095e217';
const FILE = ['./', 'index.html', 'stile.css', 'chi.js', 'contenuti.js', 'gente.js', 'suoni.js', 'piccione.js', 'app.js', 'boxe.js', 'famiglia.js', 'mondo.js', 'biliardo-fisica.js', 'biliardo.js', 'quartiere.js', 'incontri.js',  'fredoka-700.woff2', 'manifest.webmanifest', 'icona-180.png', 'icona-192.png', 'icona-512.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(VERSIONE).then((c) => c.addAll(FILE.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
/* Se c'era una versione vecchia, le finestre aperte passano subito alla nuova */
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const vecchie = (await caches.keys()).filter((x) => x.startsWith(NOME) && x !== VERSIONE);
    await Promise.all(vecchie.map((x) => caches.delete(x)));
    await self.clients.claim();
    // senza await: la pagina nuova aspetta che questa attivazione finisca, e aspettarsi a vicenda blocca tutto
    if (vecchie.length) for (const c of await self.clients.matchAll({ type: 'window' })) c.navigate(c.url).catch(() => { /* si aggiorna alla prossima apertura */ });
  })());
});
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || !u.href.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(VERSIONE).then((c) => c.match(e.request, { ignoreSearch: true })).then((r) => r || fetch(e.request)));
});
