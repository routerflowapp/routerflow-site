// Service worker do painel: só guarda a casca (a página e os ícones) para o celular instalar e abrir.
// Os dados (Supabase) nunca passam por aqui e nunca ficam guardados no aparelho.
const CASCA = "rf-painel-v1";
const ARQ = ["./", "manifest.webmanifest", "icone-192.png", "icone-512.png", "apple-touch-icon.png"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CASCA).then((c) => c.addAll(ARQ)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CASCA).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const r = e.request;
  if (r.method !== "GET") return;
  const u = new URL(r.url);
  if (u.origin !== self.location.origin || !u.pathname.startsWith(new URL("./", self.location).pathname)) return;
  // a página sempre da rede (versão nova na hora); sem rede, a guardada
  e.respondWith(fetch(r).then((resp) => {
    if (resp.ok && (r.mode === "navigate" || ARQ.some((a) => u.pathname.endsWith(a.replace("./", ""))))) {
      const c = resp.clone(); caches.open(CASCA).then((k) => k.put(r.mode === "navigate" ? "./" : r, c));
    }
    return resp;
  }).catch(() => caches.match(r.mode === "navigate" ? "./" : r)));
});
