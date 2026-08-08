// Service Worker Josan Cockpit — stratégie "réseau d'abord, cache en secours".
// En ligne : toujours la dernière version depuis Cloudflare.
// Hors ligne : dernière page vue. Les appels externes (Supabase, etc.) ne sont pas interceptés.
// + Web Push (PLAN-V2 §4.5/§5) : handlers `push` (affichage) et `notificationclick`
//   (deep-link data.url) — payload JSON envoyé par l'Edge Function push-dispatch.
const CACHE = "josan-cockpit-v2";

// ============================================================
//  L'EMPREINTE DU BUILD — remplacée à la compilation par
//  `scripts/sw-version.mjs` (l'empreinte du bundle d'entrée).
//
//  POURQUOI. Un navigateur ne réinstalle un Service Worker que si le
//  FICHIER a changé. `sw.js` était identique d'un déploiement à l'autre :
//  `activate` ne se rejouait donc jamais, et le ménage qu'il contient
//  n'avait jamais lieu. Vu en production le 08.08 — 248 entrées en cache,
//  l'accumulation de tous les builds depuis la mise en service.
//
//  L'empreinte vient du BUILD, pas de l'horloge : deux compilations
//  identiques donnent le même fichier, et l'on n'impose pas une
//  réinstallation pour rien.
// ============================================================
const BUILD = "__BUILD__";

// ---------------------------------------------------------------------------
//  BORNER LE CACHE.
//
//  Les fichiers de build portent leur empreinte dans leur nom : chaque
//  déploiement en crée de NOUVEAUX, et les anciens ne seront plus jamais
//  demandés. Sans borne, ils s'entassent — sur un téléphone, cela finit
//  par compter.
//
//  On garde les plus RÉCENTS : `keys()` rend les entrées dans leur ordre
//  d'insertion, donc les premières sont les plus anciennes. Un collègue
//  dont l'onglet tourne encore sur le build précédent garde ainsi ses
//  fichiers ; c'est le build d'il y a trois semaines qui part.
// ---------------------------------------------------------------------------
const MAX_ASSETS = 120;

/** Décision pure — quelles URL retirer pour repasser sous la borne. */
function zuVielAssets(urls, max) {
  const assets = (urls || []).filter((u) => String(u).includes("/assets/"));
  const ueber = assets.length - max;
  return ueber > 0 ? assets.slice(0, ueber) : [];
}

async function beschneideCache() {
  try {
    const c = await caches.open(CACHE);
    const eintraege = await c.keys();
    const weg = new Set(zuVielAssets(eintraege.map((r) => r.url), MAX_ASSETS));
    if (!weg.size) return 0;
    await Promise.all(eintraege.filter((r) => weg.has(r.url)).map((r) => c.delete(r)));
    return weg.size;
  } catch { return 0; }
}

// Le ménage coûte un parcours du cache : on ne le refait pas à chaque
// fichier téléchargé, seulement de loin en loin (et à chaque activation).
let seitLetztemSchnitt = 0;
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
  // …et, DANS le cache courant, les fichiers des builds révolus.
  await beschneideCache();
  seitLetztemSchnitt = 0;
  await self.clients.claim();
})()));

// Savoir de quel build vient le Service Worker actif — utile le jour où un
// poste se comporte autrement que les autres. `postMessage("build?")`.
self.addEventListener("message", (e) => {
  if (e.data === "build?" && e.source) e.source.postMessage({ sw: BUILD, cache: CACHE });
});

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
          // Le cache reste borné même sans nouvelle activation (un onglet
          // resté ouvert des semaines télécharge, lui aussi, sans fin).
          if (++seitLetztemSchnitt >= 25) { seitLetztemSchnitt = 0; beschneideCache(); }
        }
        return res;
      })
      .catch(() => caches.match(req).then((r) => r || caches.match("/index.html")))
  );
});
