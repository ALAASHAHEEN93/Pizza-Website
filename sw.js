/* Forno Nero service worker: makes the site installable and keeps it working on a weak connection.
   Network first, so changes show up straight away; the saved copy is only used when offline.
   Bump VERSION to clear old caches. */
const VERSION = "fn-v1";
const CORE = [
  "./", "index.html", "checkout.html", "order.html", "styles.css",
  "restaurant.js", "orders.js", "account.js", "pizza-art.js", "script.js", "checkout.js", "order.js",
  "favicon.svg", "icons/icon-192.png", "images/margherita.jpg", "images/crust.jpg",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return; // maps, fonts, address lookups go straight out
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(e.request, copy)); }
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || caches.match("index.html")))
  );
});
