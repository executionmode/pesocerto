const CACHE_NAME = "peso-certo-v2";
const APP_SHELL = ["/", "/manifest.webmanifest", "/icon.svg"];
self.addEventListener("install", (event) => { event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL))); self.skipWaiting(); });
self.addEventListener("activate", (event) => { event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))); self.clients.claim(); });
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const put = (response) => { const copy = response.clone(); caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy)); return response; };
  // página: rede primeiro (pega a versão nova), cache só sem internet
  if (event.request.mode === "navigate") {
    event.respondWith(fetch(event.request).then(put).catch(() => caches.match(event.request).then((r) => r || caches.match("/"))));
    return;
  }
  // arquivos (js/css com hash, ícones): cache primeiro
  event.respondWith(caches.match(event.request).then((cached) => cached || fetch(event.request).then(put).catch(() => caches.match("/"))));
});
