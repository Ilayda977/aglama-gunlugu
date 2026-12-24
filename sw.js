// Basit çevrimdışı önbellek
const CACHE = "aglama-v12";
const FILES = ["./", "index.html", "style.css", "app.js", "icon.svg", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png", "config.js", "vendor/supabase.js", "gizlilik.html"];
self.addEventListener("install", (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(
  caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())
));
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  if (new URL(e.request.url).origin !== location.origin) return; // Supabase isteklerine karışma
  e.respondWith(
    fetch(e.request).then((r) => {
      if (r.ok && new URL(e.request.url).origin === location.origin) caches.open(CACHE).then((c) => c.put(e.request, r.clone()));
      return r;
    }).catch(() => caches.match(e.request))
  );
});
