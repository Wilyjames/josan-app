// Service Worker Josan Cockpit — stratégie "réseau d'abord, cache en secours".
// En ligne : toujours la dernière version depuis Cloudflare.
// Hors ligne : dernière page vue. Les appels externes (Supabase, etc.) ne sont pas interceptés.
// + Web Push (PLAN-V2 §4.5/§5) : handlers `push` (affichage) et `notificationclick`
//   (deep-link data.url) — payload JSON envoyé par l'Edge Function push-dispatch.
const CACHE = "josan-cockpit-v1";

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

// ---------------------------------------------------------------------------
// Web Push. Payload attendu (voir supabase/functions/push-dispatch et
// src/modules/notifications/push.js — les trois doivent rester alignés) :
//   { titel, text, url, id, prioritaet, tag }
// Un payload illisible affiche quand même une notification générique :
// ne jamais "avaler" un push (les navigateurs pénalisent les pushes muets).
// ---------------------------------------------------------------------------
self.addEventListener("push", (e) => {
  let d;
  try { d = e.data ? e.data.json() : {}; }
  catch { d = { text: e.data ? e.data.text() : "" }; }
  const titel = d.titel || "Josan Cockpit";
  const opts = {
    body: d.text || "",
    icon: "/icon-192.png",
    badge: "/icon-192.png",
    tag: d.tag || (d.id ? "josan-" + d.id : undefined),
    data: { url: d.url || "/" },
    // kritisch (§5 : accusé obligatoire) reste affiché jusqu'à interaction.
    requireInteraction: d.prioritaet === "kritisch",
  };
  e.waitUntil(self.registration.showNotification(titel, opts));
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || "/";
  e.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((wins) => {
      // Fenêtre de l'app déjà ouverte → focus + navigation vers la deep-link.
      for (const w of wins) {
        let sameOrigin = false;
        try { sameOrigin = new URL(w.url).origin === self.location.origin; } catch { /* url opaque */ }
        if (sameOrigin) {
          if ("navigate" in w) w.navigate(url).catch(() => {});
          return w.focus();
        }
      }
      return self.clients.openWindow(url);
    })
  );
});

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
