// Service Worker Josan Cockpit — stratégie "réseau d'abord, cache en secours".
// En ligne : toujours la dernière version depuis Cloudflare.
// Hors ligne : dernière page vue. Les appels externes (Supabase, etc.) ne sont pas interceptés.
const CACHE = "josan-cockpit-v1";

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  let url;
  try { url = new URL(req.url); } catch { return; }
  if (url.origin !== self.location.origin) return; // laisse passer Supabase & co.
  e.respondWith(
    fetch(req)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        return res;
      })
      .catch(() => caches.match(req).then((r) => r || caches.match("/index.html")))
  );
});
