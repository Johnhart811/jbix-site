// JBIX Site Capture: the app works with no signal. The app files are cached on first open; captures live in
// IndexedDB on the phone, never in this cache. Bump VERSION when the app files change.
const VERSION = "jbix-site-v6";   // 12.10: captures go as .txt so Chrome opens the share menu
const FILES = ["./", "./index.html", "./manifest.webmanifest", "./icon.svg", "./jsqr.js"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request).then((res) => {
    const copy = res.clone();
    if (res.ok && new URL(e.request.url).origin === self.location.origin) caches.open(VERSION).then((c) => c.put(e.request, copy));
    return res;
  }).catch(() => caches.match("./index.html"))));
});
