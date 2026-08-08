// Service Worker Josan Cockpit — stratégie "réseau d'abord, cache en secours".
// En ligne : toujours la dernière version depuis Cloudflare.
// Hors ligne : dernière page vue. Les appels externes (Supabase, etc.) ne sont pas interceptés.
// + Web Push (PLAN-V2 §4.5/§5) : handlers `push` (affichage) et `notificationclick`
//   (deep-link data.url) — payload JSON envoyé par l'Edge Function push-dispatch.
const CACHE = "josan-cockpit-v2";
// Coquille précachée à l'installation (P8 offline) : l'app démarre hors ligne
// même si la page n'a jamais été revisitée ; les JS/CSS hachés entrent dans le
// cache au premier chargement en ligne (handler fetch ci-dessous).
const KERN = ["/", "/index.html", "/manifest.webmanifest", "/logo.png", "/icon-192.png", "/icon-512.png", "/favicon.svg"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(KERN)).catch(() => {}));
  self.skipWaiting();
});
self.addEventListener("activate", (e) => e.waitUntil((async () => {
  // purge des anciennes versions de cache (v1 …)
  const alle = await caches.keys();
  await Promise.all(alle.filter((k) => k.startsWith("josan-cockpit-") && k !== CACHE).map((k) => caches.delete(k)));
  await self.clients.claim();
})()));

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
  // AUDIT 08.08 — on mettait TOUTE réponse en cache, y compris le repli SPA.
  // Après un déploiement, un ancien fichier `…-D5j_lkT-.js` n'existe plus et
  // le serveur répond `index.html` (200, text/html). On enregistrait donc du
  // HTML sous une URL de script : hors ligne, l'écran restait cassé pour
  // toujours, bien après la correction. Une réponse dont le TYPE ne
  // correspond pas à ce qui était demandé n'a rien à faire dans le cache.
  const istSkript = /\.(js|mjs|css)$/i.test(url.pathname);
  e.respondWith(
    fetch(req)
      .then((res) => {
        const typ = res.headers.get("content-type") || "";
        const fehlgeleitet = istSkript && /text\/html/i.test(typ);
        if (!fehlgeleitet) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req).then((r) => r || caches.match("/index.html")))
  );
});
