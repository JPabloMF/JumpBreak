// Offline support. Vite fingerprints built assets, so they are cached
// on first use rather than precached from a list. Pages go to the
// network first so a new deploy shows up as soon as there is signal.
const CACHE = 'jumpbreak-v1'
// Paths are relative to the worker's scope so the app works under a subpath.
const ROOT = new URL('./', self.registration.scope).pathname
const SHELL = ['', 'manifest.webmanifest', 'favicon.svg', 'apple-touch-icon.png'].map((p) => ROOT + p)

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)))
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))),
    ).then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return

  // Every route is the same SPA shell, so cache it under the root.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((res) => {
          const copy = res.clone()
          caches.open(CACHE).then((c) => c.put(ROOT, copy))
          return res
        })
        .catch(() => caches.match(ROOT)),
    )
    return
  }

  event.respondWith(
    caches.match(request).then(
      (hit) =>
        hit ||
        fetch(request).then((res) => {
          if (res.ok) {
            const copy = res.clone()
            caches.open(CACHE).then((c) => c.put(request, copy))
          }
          return res
        }),
    ),
  )
})
