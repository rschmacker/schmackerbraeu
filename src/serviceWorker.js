// Service Worker: hält die Dateien der App (Seite, Code, Schriften, Icons) auf dem Handy,
// damit sie auch ohne Internet startet. Braudaten liegen hier nicht, und Anfragen an
// andere Adressen (später Supabase) gehen wie gewohnt ins Internet.
//
// Neue Version: Beim Start schaut das Handy nach, ob sich sw.js geändert hat. Wenn ja,
// wird alles im Hintergrund geladen und beim nächsten Start benutzt. Klappt das Laden
// nicht, bleibt die alte Version.
//
// vite.config.ts kopiert diese Datei beim Bauen nach dist/sw.js und füllt die zwei
// folgenden Zeilen aus. Bei `npm run dev` ist sie nicht aktiv.

const VERSION = '__VERSION__'
const FILES = ['__FILES__']

// Unter rschmacker.github.io laufen mehrere Apps mit gemeinsamem Browserspeicher.
// Deshalb gehören uns nur Caches mit diesem Anfang, und nur diese löschen wir.
const PREFIX = 'schmackerbraeu-'
const CACHE = PREFIX + VERSION

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      // "reload": frisch vom Server holen, nicht aus dem Zwischenspeicher des Browsers
      .then((cache) => cache.addAll(FILES.map((file) => new Request(file, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  // Alte Versionen löschen, aber nur die eigenen
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(
          names
            .filter((name) => name.startsWith(PREFIX) && name !== CACHE)
            .map((name) => caches.delete(name)),
        ),
      )
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const request = event.request
  // Nur eigene Dateien; alles andere bleibt unberührt
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return
  event.respondWith(
    caches.open(CACHE).then(async (cache) => {
      // Beim Öffnen der App immer die gespeicherte Seite nehmen
      const stored = await cache.match(request.mode === 'navigate' ? 'index.html' : request, {
        ignoreVary: true,
      })
      return stored ?? fetch(request)
    }),
  )
})
