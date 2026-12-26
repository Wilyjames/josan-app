// Service Worker Josan Cockpit — fichiers hachés (/assets/*) : cache d'abord (immuables) ;
// pages : réseau d'abord avec échéance (NETZ_FRIST_MS), cache en secours (O01, 26.10.2026).
// En ligne : toujours la dernière version de la page depuis Cloudflare.
// Hors ligne ou réseau lent : dernière page vue. Les appels externes (Supabase, etc.) ne sont pas interceptés.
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
const MAX_ASSETS = 580; // 26.12.2026 : relevée à 580, même règle (542 fichiers : chaque écran du bureau a son morceau, il n'attend plus les autres). 25.12.2026 : relevée à 540, même règle (461 fichiers après la réunion avec les boutons du Zwilling : la construction du train 42 s’arrêtait). 23.12.2026 : relevée à 460, même règle (401 fichiers après la réunion avec les écrans du Zwilling, de Smart et de Josan). 17.12.2026 : relevée à 400 sur ordre de la Chefin (écrans V2) ; avant : 140. 04.11.2026 (train 5) : 121 fichiers après les écrans de l’audit (Meine Unterschriften, Konto umhängen, Zentrale Mein Konto) — borne relevée, même règle.
const BUILD_ASSETS = [] /*__BUILD_ASSETS__*/;   // audit2 perf P3 (10.11.2026) : les fichiers /assets/ de CE build, écrits au build (scripts/lib/ma-vorrat.mjs) — le ménage ne les retire qu'en dernier. Sans liste (dev, banc) : la règle d'avant, les plus anciens d'abord.
/** Décision pure — quelles URL retirer pour repasser sous la borne. */
function zuVielAssets(urls, max, behalten, vorlagen) {
  const assets = (urls || []).filter((u) => String(u).includes("/assets/")); const fest = new Set(behalten || []); const pfad = (u) => String(u).slice(String(u).indexOf("/assets/"));
  const ueber = assets.length - max; const reihe = fest.size ? assets.filter((u) => !fest.has(pfad(u))) : assets; const alt = vorlagen && vorlagen.size ? reihe.filter((u) => !vorlagen.has(u)).concat(reihe.filter((u) => vorlagen.has(u))) : reihe;   /* START-DIFFERENZ 24.12.2026 : le modèle d'un gros fichier pas encore arrivé part après les autres anciens */   // audit2 perf P3 : d'abord les plus anciens qui ne sont PAS du build courant (vendor-start, stil … gardent leur nom d'un train à l'autre : ils étaient les plus anciens, donc les premiers retirés)
  return ueber > 0 ? alt.slice(0, ueber).concat(alt.length < ueber ? assets.filter((u) => fest.has(pfad(u))).slice(0, ueber - alt.length) : []) : [];   // la borne reste une borne : s'il le faut encore, les plus anciens du build courant
}

async function beschneideCache() {
  try {
    const c = await caches.open(CACHE);
    const eintraege = await c.keys();
    const weg = new Set(zuVielAssets(eintraege.map((r) => r.url), MAX_ASSETS, BUILD_ASSETS, deltaVorlagen(eintraege.map((r) => r.url))));
    if (!weg.size) return 0;
    await Promise.all(eintraege.filter((r) => weg.has(r.url)).map((r) => c.delete(r)));
    return weg.size;
  } catch { return 0; }
}

// ---------------------------------------------------------------------------
//  24.12.2026 · START-DIFFERENZ — APRÈS UNE MISE EN LIGNE, SEULEMENT LA DIFFÉRENCE (docs/schalter/start-differenz-1224.md).
//
//  Un gros fichier change de nom à chaque version (geteilt-<empreinte>.js) alors que presque tout y est pareil : ~4 Mo
//  rechargés au premier démarrage. L'appareil a encore l'ancien. La publication pose à côté du neuf de petits fichiers
//  « /delta/<neuf>.von-<empreinte>.gz » et leur liste (/delta/liste.json) : on ne demande que ce qui existe. Tout part du
//  service de fichiers de Cloudflare, jamais du Worker (25.12.2026 : « ?von= » passait par lui, 100 000 appels par jour,
//  puis 429 et l'app ne s'ouvrait plus). Liste ou différence absente, lente, refusée (404, 429), fausse, ou téléphone qui
//  ne sait pas ouvrir gzip : le fichier entier, comme avant. Le fichier refait est contrôlé par son empreinte SHA-256.
//  Les petits fichiers sont écrits par scripts/lib/asset-delta.mjs, à la publication (scripts/deploy-alte-assets.mjs).
// ---------------------------------------------------------------------------
const DELTA_STAEMME = [] /*__DELTA_STAEMME__*/;   // les gros fichiers de ce build, sans leur empreinte (écrit au build, scripts/lib/ma-vorrat.mjs)
/** Pur — « …/assets/geteilt-BHY4txUl.js » → { stamm: "geteilt.js", marke: "BHY4txUl" } pour un gros fichier ; null sinon. */
function deltaTeile(url) {
  const m = /\/assets\/([^/?#]+)-([A-Za-z0-9_-]{8})\.(js|css)$/.exec(String(url || ""));
  return m && DELTA_STAEMME.includes(m[1] + "." + m[3]) ? { stamm: m[1] + "." + m[3], marke: m[2] } : null;
}
/** Pur — parmi les adresses du cache, la dernière copie des gros fichiers dont la version de ce build n'est pas encore là. */
function deltaVorlagen(urls) {
  const da = new Map(), neu = new Set(), bau = new Set(BUILD_ASSETS);
  for (const u of urls || []) {
    const t = deltaTeile(u); if (!t) continue;
    if (bau.has(String(u).slice(String(u).indexOf("/assets/")))) neu.add(t.stamm); else da.set(t.stamm, u);
  }
  return new Set([...da].filter(([s]) => !neu.has(s)).map(([, u]) => u));
}
/** Refait le fichier neuf ; lève si la différence est illisible ou si l'empreinte ne correspond pas. */
async function deltaBauen(alt, delta) {
  if (delta[0] !== 74 || delta[1] !== 68 || delta[2] !== 49 || delta[3] !== 10) throw new Error("Kopf");
  const lies = (z) => { let x = 0, f = 1, b; do { if (z.p >= delta.length) throw new Error("Ende"); b = delta[z.p++]; x += (b & 127) * f; f *= 128; } while (b > 127); return x; };
  const k = { p: 4 }; const [lang, nText, nA, nB, nC] = [lies(k), lies(k), lies(k), lies(k), lies(k)];
  const soll = delta.subarray(k.p, k.p + 32); let t = k.p + 32;
  const a = { p: t + nText }, b = { p: a.p + nA }, c = { p: b.p + nB };
  const endeA = b.p, endeB = c.p; if (c.p + nC !== delta.length) throw new Error("Laenge");
  const neu = new Uint8Array(lang); let i = 0, von = 0;
  while (b.p < endeB) {
    const frei = lies(a); neu.set(delta.subarray(t, t + frei), i); t += frei; i += frei; von += frei;
    const n = lies(b), d = lies(c); von += d & 1 ? -(d + 1) / 2 : d / 2;
    if (von < 0 || von + n > alt.length || i + n > lang) throw new Error("Grenze");
    if (n > 48) neu.set(alt.subarray(von, von + n), i); else for (let q = 0; q < n; q++) neu[i + q] = alt[von + q];
    i += n; von += n;
  }
  while (a.p < endeA) { const frei = lies(a); neu.set(delta.subarray(t, t + frei), i); t += frei; i += frei; }
  if (i !== lang) throw new Error("Menge");
  const ist = new Uint8Array(await self.crypto.subtle.digest("SHA-256", neu));
  for (let q = 0; q < 32; q++) if (ist[q] !== soll[q]) throw new Error("Abdruck");
  return neu;
}
const DELTA_LISTE = "/delta/liste.json", DELTA_FRIST_MS = 3000;   // une liste qui traîne ne retient pas l'ouverture
let deltaListe = null, deltaListeUm = 0;
/** { "/assets/geteilt-<neuf>.js": ["<empreinte ancienne>", …] } de la version en ligne ; {} quand elle n'est pas là. Une question par minute au plus, partagée par tous les fichiers. */
function deltaListeLesen() {
  if (deltaListe && Date.now() - deltaListeUm < 60000) return deltaListe;
  deltaListeUm = Date.now(); let uhr;
  const lesen = fetch(DELTA_LISTE, { cache: "no-store" }).then((r) => (r && r.ok ? r.json() : {})).then((l) => (l && typeof l === "object" ? l : {}));
  deltaListe = Promise.race([lesen, new Promise((r) => { uhr = setTimeout(() => r({}), DELTA_FRIST_MS); })]).catch(() => ({})).then((l) => { clearTimeout(uhr); return l; });
  return deltaListe;
}
/** Le contenu d'une réponse, gzip ouvert (un serveur qui l'annonce en « content-encoding » l'a déjà fait ouvrir par le navigateur). */
async function deltaLesen(res) {
  const b = new Uint8Array(await res.arrayBuffer()); if (b[0] !== 31 || b[1] !== 139) return b;
  return new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer());
}
/** `fetch` d'un fichier de /assets/ : la différence quand l'appareil a une version précédente, sinon le fichier entier. */
async function assetHolen(req, init) {
  const url = typeof req === "string" ? req : req.url;
  const ziel = deltaTeile(url);
  if (!ziel || typeof DecompressionStream !== "function") return fetch(req, init);
  try {
    const c = await caches.open(CACHE);
    const vorlagen = (await c.keys()).filter((r) => { const t = deltaTeile(r.url); return t && t.stamm === ziel.stamm && t.marke !== ziel.marke; }).reverse();
    if (!vorlagen.length) return fetch(req, init);
    const pfad = String(url).slice(String(url).indexOf("/assets/")), da = (await deltaListeLesen())[pfad];
    const vorlage = Array.isArray(da) ? vorlagen.find((r) => da.includes(deltaTeile(r.url).marke)) : null;
    if (vorlage) {
      const res = await fetch("/delta/" + pfad.slice(8) + ".von-" + deltaTeile(vorlage.url).marke + ".gz", { ...init, cache: "no-store" });
      if (!res || !res.ok) throw new Error("Antwort " + (res && res.status));
      const alt = await c.match(vorlage), kopf = new Headers(alt.headers);
      const neu = await deltaBauen(new Uint8Array(await alt.arrayBuffer()), await deltaLesen(res));
      for (const h of ["content-encoding", "content-length", "vary", "etag", "last-modified", "age", "date"]) kopf.delete(h);
      kopf.set("cache-control", "public, max-age=31536000, immutable");
      return new Response(neu, { status: 200, headers: kopf });
    }
  } catch (err) {
    if (init && init.signal && init.signal.aborted) throw err;
    console.warn("[sw] Differenz nicht nutzbar, ganze Datei:", ziel.stamm, err && err.message);
  }
  return fetch(req, init);
}

// Le ménage coûte un parcours du cache : on ne le refait pas à chaque
// fichier téléchargé, seulement de loin en loin (et à chaque activation).
let seitLetztemSchnitt = 0;

// 03.11.2026 (Inhaber, Safari) — die Seiten, die frühere Worker je Adresse abgelegt haben (« /ma/plan »,
// « /lage » …), sind HTML eines alten Builds. Bei der Aktivierung gehen sie : es bleiben die Dateien
// (/assets, Bilder) und die Schale KERN, die install() eben frisch geholt hat.
async function alteSeitenWeg() {
  try {
    const c = await caches.open(CACHE);
    const eintraege = await c.keys();
    const kern = new Set(KERN.map((u) => new URL(u, self.location.origin).href));
    const weg = eintraege.filter((r) => {
      const u = new URL(r.url);
      return !kern.has(u.origin + u.pathname) && (!/\.[a-z0-9]{2,5}$/i.test(u.pathname) || u.pathname.startsWith("/planspiel-fassung/"));   // 23.12.2026 PLANSPIEL-FASSUNG : les fichiers de cette page portent l'empreinte de LEUR version ; MAX_ASSETS ne compte que /assets/, ils s'entasseraient à chaque version
    });
    await Promise.all(weg.map((r) => c.delete(r)));
    return weg.length;
  } catch { return 0; }
}
// Coquille précachée à l'installation (P8 offline) : l'app démarre hors ligne
// même si la page n'a jamais été revisitée ; les JS/CSS hachés entrent dans le
// cache au premier chargement en ligne (handler fetch ci-dessous).
// « La coquille precache un fichier que personne ne demande, et pas les deux
// icones qu'index.html cite » (02.09.2026, agents). `index.html` l.9 demande
// `/favicon.png` et l.10 `/icon-180.png` (l'apple-touch-icon de l'ecran
// d'accueil iOS) A CHAQUE chargement : hors ligne, elles n'etaient pas la et
// le repli leur rendait `index.html` — onglet sans icone, iOS sans icone
// d'accueil. Elles entrent donc dans le noyau ; `/favicon.svg` y reste, il est
// servi tel quel aux navigateurs qui le preferent.
const KERN = ["/", "/index.html", "/manifest.webmanifest", "/logo.png", "/icon-192.png", "/icon-512.png", "/favicon.svg", "/favicon.png", "/icon-180.png"];

// « Un seul fichier absent annule TOUT le precache de la coquille hors ligne,
// sans un mot » (02.09.2026, agents). `Cache.addAll` est tout-ou-rien par
// specification et lève sur une réponse non-`ok` : un 403 de CDN sur le seul
// `/favicon.svg` laissait ZÉRO entrée en cache — ni `/`, ni `/index.html`, ni
// le manifeste — et le `.catch(() => {})` rendait l'échec muet. On pose donc
// les fichiers UN PAR UN : ce qui répond entre, ce qui manque est NOMMÉ.
// 04.11.2026 · AUD-D20-G5-004 (Business-Audit) — LE DÉMARRAGE HORS LIGNE RENDAIT UNE PAGE BLANCHE (net::ERR_FAILED).
// Cloudflare répond à « /index.html » par 307 → « / » (assets.html_handling = auto-trailing-slash, défaut ; staging vérifié
// le 04.11). `fetch` suit la redirection et rend une réponse `redirected = true` ; elle entrait au cache telle quelle, et
// c'est ELLE que `ausCache` sert à toute page. Une navigation a le mode de redirection « manual » : le navigateur rejette
// une réponse redirigée venue du worker comme une erreur réseau — la coquille hors ligne n'arrivait jamais.
// `sauber` en refait une réponse simple (même corps, même statut, mêmes en-têtes) : à l'écriture ET à la lecture, pour
// guérir les caches qu'un worker précédent a déjà remplis. (`ablegen` n'en reçoit jamais : une navigation suit les
// redirections en mode « manual », sa réponse redirigée est opaque, non `ok`, donc refusée par la garde `abgelehnt`.)
async function sauber(res) {
  if (!res || !res.redirected) return res;
  try {
    const koerper = await res.blob();
    return new Response(koerper, { status: res.status, statusText: res.statusText, headers: res.headers });
  } catch { return res; }
}

// 11.11.2026 · PR-off-f-04 — UNE NOUVELLE COQUILLE N'ENTRE QU'AVEC LES FICHIERS QU'ELLE NOMME.
// À l'installation d'une NOUVELLE version, `kernVorladen` remplaçait « / » et « /index.html » du cache commun par
// la coquille neuve, qui nomme /assets/index-<neu>.js, /assets/index-<neu>.css … encore absents du cache : le réseau
// tombé avant le rechargement, l'app rouverte disait « Die App startet nicht » alors que l'ancienne version,
// complète, était sur l'appareil. Désormais, quand une coquille est déjà en cache, la neuve n'y entre qu'après que
// chacun de ses /assets/ y est (téléchargé ici) ; sinon l'ancienne reste, et la page en ligne la remplacera
// (`ablegen`). Première installation (aucune coquille) : inchangé.
const SCHALE_URLS = new Set(["/", "/index.html"]);
async function schaleDateienDa(c, res) {
  try {
    if (!res || typeof res.clone !== "function") return false;
    const kopie = res.clone();
    if (!kopie || typeof kopie.text !== "function") return false;   // corps illisible : on ne parie pas, l'ancienne reste
    const html = await kopie.text();
    const namen = [...new Set([...String(html).matchAll(/(?:src|href)="(\/assets\/[^"?#]+)"/g)].map((m) => m[1]))];
    for (const f of namen) {
      if (await c.match(f)) continue;
      const r = await assetHolen(f);
      const typ = (r && r.headers && typeof r.headers.get === "function" && r.headers.get("content-type")) || "";
      if (!r || !r.ok || r.status === 206 || (/\.(js|mjs|css)$/i.test(f) && /text\/html/i.test(typ))) return false;
      await c.put(f, await sauber(r));
    }
    return true;
  } catch { return false; }
}

// 23.12.2026 · MA-TELEFON (vu par MA-RECETTE) — LA COQUILLE NEUVE ATTEND AUSSI LA RÉSERVE DU MITARBEITER. `schaleDateienDa` ne regarde que les
// fichiers nommés dans la page ; l'app elle-même (App, MaSchlank …) est importée plus tard. Réseau tombé dans les secondes après l'activation :
// coquille neuve, app absente, « dieser Bereich wird geladen » sans fin, alors que l'ancienne version, complète, était encore sur l'appareil.
// Elle reste donc jusqu'à la fin de `maVorratLaden`, puis `schaleNachholen` pose la neuve. `install` n'attend rien de plus.
async function vorratDa(c, liste = MA_VORRAT) {
  for (const u of liste) if (!(await c.match(u))) return false;
  return true;
}
async function schaleNachholen() {
  try {
    const c = await caches.open(CACHE); const fest = new Set(BUILD_ASSETS);
    for (const u of SCHALE_URLS) {
      const res = await fetch(u, { cache: "no-cache" });
      if (!res || !res.ok) return false;
      const namen = [...(await res.clone().text()).matchAll(/(?:src|href)="(\/assets\/[^"?#]+)"/g)].map((m) => m[1]);
      if (!namen.length || namen.some((f) => !fest.has(f))) return false;   // le serveur porte déjà une autre version : son propre worker la posera
      if (!(await schaleDateienDa(c, res)) || !(await vorratDa(c, await vorratListe(c)))) return false;
      await c.put(u, await sauber(res));
    }
    return true;
  } catch { return false; }   // réseau tombé entre-temps : l'ancienne reste, entière
}

async function kernVorladen() {
  const fehlt = [];
  try {
    const c = await caches.open(CACHE);
    for (const u of KERN) {
      try {
        const res = await fetch(u);
        if (res && res.ok && SCHALE_URLS.has(u) && await c.match(u) && !(await schaleDateienDa(c, res) && await vorratDa(c))) fehlt.push(u + " (alte Schale bleibt)");   // 11.11.2026 PR-off-f-04
        else if (res && res.ok) await c.put(u, await sauber(res));   // AUD-D20-G5-004 : jamais une copie redirigée
        else fehlt.push(u + " (" + (res && res.status) + ")");
      } catch { fehlt.push(u + " (Netz)"); }
    }
  } catch { return fehlt; }
  // Une coquille incomplète est une promesse rompue (l.60-62) : elle le dit.
  // Un Service Worker n'a pas de Verlauf — la console est sa seule trace.
  if (fehlt.length) console.warn("[sw] Offline-Schale unvollstaendig:", fehlt.join(", "));
  return fehlt;
}

// 06.11.2026 · FAUL-HORS-LIGNE (LAUF 4) — LES ÉCRANS DU MA, HORS LIGNE SANS VISITE PRÉALABLE.
// Treize écrans du MA arrivent par `faul(() => import(…))` : sans ce vorrat, un écran jamais ouvert
// en ligne ne s'ouvrait pas au sous-sol. `scripts/lib/ma-vorrat.mjs` remplace le marqueur par la liste
// des chunks (fermeture d'imports + CSS) au build. Posée ici, dans le SW, APRÈS l'activation (m-3 ci-dessous) :
//  · jamais hors ligne (`onLine === false`) ni en données économisées (`saveData`) ;
//  · `fetch` seulement — aucun `import()`, donc jamais de `vite:preloadError` ni de hartNeuLaden (B-1bis) ;
//  · un échec est NOMMÉ en console et ne retire rien du cache ; un fichier déjà là n'est pas retéléchargé.
const MA_VORRAT = [] /*__MA_VORRAT__*/; const BUERO_VORRAT = [] /*__BUERO_VORRAT__*/;   /* 25.12.2026 : 4,5 Mo que seul le bureau ouvre. Un appareil de bureau a déjà un « DispoTeamLeiste » (de n'importe quelle version) : sa page le charge à l'accueil, celle du salarié jamais. Pas « geteilt-spaet » : une réserve du 24 et du 25.12.2026 l'avait donné à tous les téléphones. */ async function vorratListe(c) { try { return BUERO_VORRAT.length && (await (c || (await caches.open(CACHE))).keys()).some((r) => /\/assets\/DispoTeamLeiste-[^/]+\.js$/.test(r.url)) ? MA_VORRAT.concat(BUERO_VORRAT) : MA_VORRAT; } catch { return MA_VORRAT; } }
const VORRAT_FRIST_MS = 15000;   // échéance d'UN fichier
// m-2 (relecture T1) : un budget pour TOUT le vorrat. En « lie-fi » (onLine vrai, rien ne répond), 20 × 15 s
// dépassaient la limite d'événement du navigateur (~5 min). Au-delà du budget on abandonne proprement :
// les fichiers restants sont nommés, rien n'est retiré, le prochain passage reprend où l'on s'est arrêté.
const VORRAT_BUDGET_MS = 60000;
// m-3 (relecture T1) : le vorrat ne retarde plus `install` ni donc `skipWaiting` — une mise à jour reste
// immédiate (décision du 06.09 et Proprietaire le 14.10 : « quand on fait un update pendant que quelqu'un
// travaille, ça le déconnecte », voir `activate`). Il part au premier `fetch` de la page servi par ce worker (FetchEvent.waitUntil le garde en
// vie), après VORRAT_VERZUG_MS : le démarrage de la page passe d'abord, et les fichiers qu'elle a déjà
// mis au cache ne sont pas retéléchargés. Pas dans `activate` : tant qu'il n'est pas résolu, les `fetch`
// de la page attendent. Un passage incomplet est repris au plus tôt VORRAT_PAUSE_MS plus tard.
const VORRAT_VERZUG_MS = 8000;
const VORRAT_PAUSE_MS = 60000;
// n-1 (G6, train 42) : REPLI si aucun GET de même origine n'arrive après l'activation.
// Le vorrat part normalement au premier `fetch` de la page (vorratAnstossen). Une fenêtre déjà
// chargée — sa page vient du cache HTTP, ses appels suivants vont à Supabase — peut ne plus
// jamais demander de GET de même origine à CE worker : le vorrat ne partirait jamais. Passé
// VORRAT_REPLI_MS sans un tel GET, `activate` le pousse lui-même.
// Pourquoi hors du waitUntil d'`activate` : tant qu'il n'est pas résolu, les fetch de la page
// attendent (même raison que m-3). Le repli est donc AU MIEUX — si le navigateur arrête le
// worker avant l'échéance, rien n'est perdu : le prochain `fetch` reprend le travail.
const VORRAT_REPLI_MS = 20000;
let sahGleicheHerkunft = false;   // un GET de même origine a-t-il été servi depuis l'activation ?

/** Décision pure — le vorrat peut-il partir ? */
function vorratErlaubt(nav) {
  if (!nav) return true;
  if (nav.onLine === false) return false;
  if (nav.connection && nav.connection.saveData) return false;
  return true;
}

async function maVorratLaden(liste = MA_VORRAT, nav = self.navigator, { budgetMs = VORRAT_BUDGET_MS, fristMs = VORRAT_FRIST_MS, uhr = Date.now } = {}) {
  if (!liste.length || !vorratErlaubt(nav)) return { geholt: 0, fehlt: [] };
  const fehlt = []; let geholt = 0;
  const ende = uhr() + budgetMs;
  try {
    const c = await caches.open(CACHE);
    for (const u of liste) {
      if (!vorratErlaubt(nav)) { fehlt.push(u + " (offline)"); continue; }   // le réseau tombe en route : on s'arrête de demander
      const rest = ende - uhr();
      if (rest <= 0) { fehlt.push(u + " (Budget)"); continue; }   // m-2 : budget épuisé, on n'attend plus rien
      try {
        if (await c.match(u)) continue;
        const ab = typeof AbortController === "function" ? new AbortController() : null;
        const t = ab ? setTimeout(() => ab.abort(), Math.min(fristMs, rest)) : null;
        let res;
        try { res = await assetHolen(u, ab ? { signal: ab.signal } : undefined); } finally { if (t) clearTimeout(t); }
        if (res && res.ok) { await c.put(u, await sauber(res)); geholt++; }
        else fehlt.push(u + " (" + (res && res.status) + ")");
      } catch { fehlt.push(u + " (Netz)"); }
    }
  } catch { return { geholt, fehlt }; }
  if (fehlt.length) console.warn("[sw] MA-Vorrat unvollstaendig:", fehlt.join(", "));
  return { geholt, fehlt };
}

// m-3 : le déclencheur, appelé par le handler `fetch`. Un seul passage à la fois ; fini une fois complet.
let vorratLauf = null; let vorratFertig = false; let vorratNaechster = 0;
function vorratAnstossen(e, { nav = self.navigator, laden = maVorratLaden, verzugMs = VORRAT_VERZUG_MS, uhr = Date.now } = {}) {
  if (vorratFertig || vorratLauf || !MA_VORRAT.length || uhr() < vorratNaechster || !vorratErlaubt(nav)) return null;
  vorratLauf = new Promise((r) => setTimeout(r, verzugMs))
    .then(() => vorratListe()).then((liste) => laden(liste, nav))
    .then((r) => { if (r && !r.fehlt.length) { vorratFertig = true; return schaleNachholen(); } vorratNaechster = uhr() + VORRAT_PAUSE_MS; })
    .catch(() => { vorratNaechster = uhr() + VORRAT_PAUSE_MS; })   // m-1 : un vorrat qui lève ne fait jamais tomber le worker
    .finally(() => { vorratLauf = null; });
  try { e.waitUntil(vorratLauf); } catch { /* événement déjà fini : le passage court quand même */ }
  return vorratLauf;
}

/** n-1 — pousse le vorrat si la page n'a demandé aucun GET de même origine. */
function vorratRepliPlanen({ repliMs = VORRAT_REPLI_MS, anstossen = vorratAnstossen, sah = () => sahGleicheHerkunft } = {}) {
  return new Promise((r) => setTimeout(r, repliMs))
    .then(() => (sah() ? null : anstossen({ waitUntil() {} })))   // pas d'événement à prolonger : repli au mieux
    .catch(() => null);   // m-1 : un repli qui lève ne fait jamais tomber le worker
}

// Décision du 06.09.2026 : une mise à jour ne demande plus de confirmation.
// Le marqueur distingue une vraie mise à jour de la toute première
// installation, afin de ne recharger automatiquement que les fenêtres qui
// tournaient déjà sur une ancienne version.
const UPDATE_CACHE = "josan-sw-update-state";
const UPDATE_MARKER = "/__josan-sw-update__";
self.addEventListener("install", (e) => {
  const istUpdate = !!self.registration.active;
  e.waitUntil((async () => {
    await kernVorladen();   // 06.11 FAUL-HORS-LIGNE (m-3) : le vorrat du MA ne part plus ici, voir vorratAnstossen
    try {
      const c = await caches.open(UPDATE_CACHE);
      await c.put(UPDATE_MARKER, new Response(istUpdate ? "1" : "0"));
    } catch { /* le marqueur ne doit jamais empêcher l'installation */ }
    await self.skipWaiting();
  })());
});
self.addEventListener("activate", (e) => e.waitUntil((async () => {
  let istUpdate = false;
  try {
    const c = await caches.open(UPDATE_CACHE);
    const marker = await c.match(UPDATE_MARKER);
    istUpdate = !!marker && (await marker.text()) === "1";
    await caches.delete(UPDATE_CACHE);
  } catch { /* sans marqueur, l'activation reste normale */ }

  // purge des anciennes versions de cache (v1 …)
  const alle = await caches.keys();
  await Promise.all(alle.filter((k) => k.startsWith("josan-cockpit-") && k !== CACHE).map((k) => caches.delete(k)));
  // …et, DANS le cache courant, les fichiers des builds révolus.
  await alteSeitenWeg();   // 03.11. : alte Seiten je Adresse (vor diesem Build) verlassen den Cache
  await beschneideCache();
  seitLetztemSchnitt = 0;
  await self.clients.claim();
  sahGleicheHerkunft = false;
  try { vorratRepliPlanen(); } catch { /* n-1 : jamais au prix de l'activation */ }   // NON attendu : un waitUntil non résolu ferait attendre les fetch de la page

  // 14.10.2026, Proprietaire : « quand on fait un update pendant que quelqu'un
  // travaille, ça le déconnecte ». `client.navigate` rechargeait CHAQUE fenêtre
  // à l'instant même, saisie en cours ou pas, renouvellement de jeton en vol ou
  // pas. Le worker ne recharge plus rien : il ANNONCE la nouvelle version, et
  // la page se recharge elle-même dès que la saisie est finie (main.jsx,
  // `nachDerEingabe`). Une fenêtre d'un ancien build qui ne connaît pas ce
  // message se recharge au prochain chunk manquant (lib/neuladung.js).
  if (istUpdate) {
    const fenster = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const client of fenster) {
      try { client.postMessage({ typ: "neue-version", build: BUILD }); } catch { /* fenêtre déjà fermée */ }
    }
  }
})()));

// 11.11.2026 · PR-off-f-01 — LES VRAIES PAGES DE public/ NE SONT PAS LA COQUILLE.
// `ablegen` range toute page fraîche AUSSI sous « /index.html » (la copie unique, 03.11). Or « Datenschutz »,
// « Impressum » et « App installieren » (liens du pied de l'écran de connexion, même onglet) sont des fichiers
// HTML à eux : copiés là, ils remplaçaient l'app hors ligne jusqu'au retour du réseau. Liste = les .html de
// public/ (banc src/__tests__/zero-pr-off-f-01/eigene-seiten-liste.test.js : elle suit le dossier).
const EIGENE_SEITEN = new Set(["/datenschutz", "/datenschutz.html", "/impressum", "/impressum.html", "/lizenzen", "/lizenzen.html", "/download", "/download/", "/download/index.html", "/planspiel-fassung", "/planspiel-fassung/", "/planspiel-fassung/index.html", "/planspiel-fassung/direkt.html", "/planspiel-fassung/direkt", "/planspiel-fassung/stadt.html", "/planspiel-fassung/stadt"]);
// 23.12.2026 · PLANSPIEL-FASSUNG — la page statique « /planspiel-fassung/ » (public/planspiel-fassung/) ATTEND LE RÉSEAU.
// Pour toute page, un réseau plus lent que NETZ_FRIST_MS rend la coquille (« /index.html ») : sous cette adresse-ci, la coquille
// démarrerait l'app à la place de la page (le chemin retombe sur l'accueil), et le paquet de données remis à l'onglet resterait
// sans lecteur. Ces chemins n'ont donc PAS de repli à l'échéance ; réseau tombé : leur propre copie d'abord, la coquille ensuite.
const SEITEN_OHNE_FRIST = new Set(["/planspiel-fassung", "/planspiel-fassung/", "/planspiel-fassung/index.html"]);

// Savoir de quel build vient le Service Worker actif — utile le jour où un
// poste se comporte autrement que les autres. `postMessage("build?")`.
self.addEventListener("message", (e) => {
  if (e.data === "build?" && e.source) e.source.postMessage({ sw: BUILD, cache: CACHE });
  // Compatibilité avec une ancienne fenêtre qui affiche encore le bandeau :
  // son clic éventuel ne doit pas rester bloqué pendant la transition.
  if (e.data === "uebernehmen") self.skipWaiting();
});

// ---------------------------------------------------------------------------
// Web Push. Payload attendu (voir supabase/functions/push-dispatch et
// src/modules/notifications/push.js — les trois doivent rester alignés) :
//   { titel, text, url, id, prioritaet, tag }
// Un payload illisible affiche quand même une notification générique :
// ne jamais "avaler" un push (les navigateurs pénalisent les pushes muets).
// ---------------------------------------------------------------------------
self.addEventListener("push", (e) => {
  // 03.09.2026, R24 batterie A7 — LE REPLI QUI AVALAIT LE PUSH QU'IL DEVAIT
  // SAUVER. La règle écrite juste au-dessus (l.120-121) est « ne jamais avaler
  // un push ». Or le repli était `d = { text: e.data.text() }` NU dans le
  // `catch` : `PushMessageData.text()` lève à son tour sur un corps qui n'est
  // pas de l'UTF-8 valide (une charge binaire, un octet tronqué par la
  // passerelle). L'exception sortait alors du listener, `showNotification`
  // n'était jamais appelé — le push était MUET, exactement ce que la règle
  // interdit, et les navigateurs retirent la permission après quelques-uns.
  // Deuxième trou du même repli : un corps JSON VALIDE mais qui n'est pas un
  // objet (`"Schicht abgesagt"`, un nombre) rendait une chaîne ; `d.text`
  // était alors `undefined` et le message partait à la poubelle en silence.
  let d;
  try { d = e.data ? e.data.json() : {}; }
  catch { try { d = { text: e.data ? e.data.text() : "" }; } catch { d = {}; } }
  // `null` / `undefined` n'ont rien à dire : ils ne deviennent pas le MOT
  // « null » sous l'icône de l'app.
  if (d == null) d = {};
  else if (typeof d !== "object") d = { text: String(d) };
  const titel = d.titel || "Josan Cockpit";
  const opts = {
    body: d.text || "",
    icon: "/icon-192.png",
    badge: "/badge-96.png",
    tag: d.tag || (d.id ? "josan-" + d.id : undefined),
    data: { url: d.url || "/" },
    // kritisch (§5 : accusé obligatoire) reste affiché jusqu'à interaction.
    requireInteraction: d.prioritaet === "kritisch",
    ...pushSignal(d),
  };
  e.waitUntil((async () => {
    await self.registration.showNotification(titel, opts);
    await pushNachher(d);
  })());
});

// 05.11.2026 · Lot E5 — SON, VIBRATION, PASTILLE, CLOCHE OUVERTE.
// Le téléphone vibrait selon son seul réglage par défaut, l'icône de l'app ne
// portait aucun chiffre tant que l'app était fermée, et une app OUVERTE
// apprenait l'avis par le temps réel seulement (ou 20 s plus tard). Le son
// reste celui du système (`silent: false`) : une notification web ne peut pas
// en choisir un autre. Le résumé (`josan-sammel`) remplace le précédent ET
// sonne de nouveau (`renotify`). La pastille compte les avis encore dans la
// barre de notifications (ou `anzahl` du résumé, si plus grand) ; l'app,
// dès qu'elle s'ouvre, y pose le compte exact des non lus (NotificationBell).
// Le banc extrait ces deux fonctions du fichier livré (e5-push-sammeln-und-sw).
function pushSignal(d) {
  const p = d && d.prioritaet === "hoch" ? "wichtig" : d && d.prioritaet;
  const vibrate = p === "kritisch" ? [300, 120, 300, 120, 300] : p === "wichtig" ? [200, 100, 200] : [120];
  const aus = { vibrate, silent: false, timestamp: Date.now() };
  if (d && d.tag && /^josan-sammel/.test(String(d.tag))) aus.renotify = true;
  return aus;
}
async function pushNachher(d) {
  try {
    if (self.navigator && typeof self.navigator.setAppBadge === "function") {
      const offen = await self.registration.getNotifications();
      const n = Math.max(offen.length, Number(d && d.anzahl) || 0);
      await self.navigator.setAppBadge(n);
    }
  } catch { /* pas de pastille sur ce système : la notification suffit */ }
  try {
    const fenster = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const w of fenster) { try { w.postMessage({ typ: "push-eingang", id: (d && d.id) || null }); } catch { /* fermée */ } }
  } catch { /* aucune fenêtre */ }
}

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
          // « Le lien profond d'une notification se perd en silence quand
          // `navigate` echoue » (02.09.2026, agents). `WindowClient.navigate()`
          // REJETTE quand la fenêtre n'est pas contrôlée par CE worker — le cas
          // normal juste après un déploiement (onglet ouvert avant lui) et le
          // cas iOS. Le `.catch(() => {})` avalait le rejet : la notification
          // était fermée (l.110), l'app revenait au premier plan sur l'écran
          // d'avant, et `?notif=8842` n'arrivait NULLE PART. On retombe donc
          // sur `openWindow`, qui porte l'URL entière, et on le dit.
          if ("navigate" in w) {
            return w.navigate(url)
              .then((k) => (k || w).focus())
              .catch(() => {
                console.warn("[sw] navigate refusé, ouverture d'une fenêtre :", url);
                return self.clients.openWindow(url);
              });
          }
          return w.focus();
        }
      }
      return self.clients.openWindow(url);
    })
  );
});

// ---------------------------------------------------------------------------
// 24.09.2026 (chaine push) — LE SERVICE PUSH CHANGE L ADRESSE. Sans ce
// handler, le nouvel abonnement n etait jamais presente au serveur, l ancien
// mourait en 410 et se purgeait, et la carte disait encore « aktiv ». Le
// worker ne connait aucun compte : il se reabonne s il le faut (meme cle), puis
// previent les fenetres ouvertes, qui presentent la nouvelle adresse a la
// porte serveur (coquille de l app, `push-abo-erneuert`). Sans fenetre ouverte, le
// prochain chargement de l app le fait (pushAbgleich).
// ---------------------------------------------------------------------------
self.addEventListener("pushsubscriptionchange", (e) => {
  e.waitUntil((async () => {
    try {
      const alt = e.oldSubscription;
      const cle = alt && alt.options && alt.options.applicationServerKey;
      if (!e.newSubscription && cle) {
        await self.registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: cle });
      }
    } catch (err) { console.warn("[sw] pushsubscriptionchange", err); }
    const fenster = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const w of fenster) { try { w.postMessage({ typ: "push-abo-erneuert" }); } catch { /* fenetre fermee */ } }
  })());
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  let url;
  try { url = new URL(req.url); } catch { return; }
  if (url.origin !== self.location.origin) return; // laisse passer Supabase & co.
  // 23.12.2026 (Planspiel im Direktbetrieb : direkt.html, stadt.html) : cette page a ses propres fichiers à empreinte et vit dans un cadre de l'app. Jamais rangée comme coquille
  // (elle remplacerait l'app hors ligne), jamais remplacée par elle en réseau lent (l'app s'ouvrirait dans son propre cadre).
  if (/^\/planspiel-fassung\/(?:direkt|buehne-|stadt(?:\.html)?$)/.test(url.pathname)) return;
  if (url.pathname.startsWith("/stimme/")) return;   // 24.12.2026 · la reconnaissance vocale (47 Mo) a son propre cache (src/lib/stimme/geraet.js) : ne pas la garder deux fois
  sahGleicheHerkunft = true;   // n-1 : la page parle à ce worker, le repli d'`activate` n'a plus à pousser
  // 04.11. : la Versionswache (src/lib/versionsWache.js) demande la page du
  // serveur, jamais une copie. 06.11 (notif-bout-en-bout P7) : ce garde était
  // tombé DANS le commentaire de la ligne précédente et ne tournait pas.
  if (url.searchParams.has("frisch")) return;
  // AUDIT 08.08 — on mettait TOUTE réponse en cache, y compris le repli SPA.
  // Après un déploiement, un ancien fichier `…-D5j_lkT-.js` n'existe plus et
  // le serveur répond `index.html` (200, text/html). On enregistrait donc du
  // HTML sous une URL de script : hors ligne, l'écran restait cassé pour
  // toujours, bien après la correction. Une réponse dont le TYPE ne
  // correspond pas à ce qui était demandé n'a rien à faire dans le cache.
  const istSkript = /\.(js|mjs|css)$/i.test(url.pathname);
  try { vorratAnstossen(e); } catch { /* m-1 : jamais au prix de la requête */ }   // 06.11 FAUL-HORS-LIGNE (m-3) : les écrans du MA, après le démarrage, réseau présent seulement
  // 02.09.2026 — décision de Proprietaire, les 245 : la garde `fehlgeleitet`
  // reçoit sa JUMELLE EN LECTURE. La règle écrite juste au-dessus ne valait
  // que pour l'ÉCRITURE — « une réponse dont le TYPE ne correspond pas à ce
  // qui était demandé n'a rien à faire dans le cache » — et le repli hors
  // ligne, lui, rendait `index.html` pour N'IMPORTE QUELLE requête GET absente
  // du cache : un `.js` recevait du text/html sous une URL de script (le
  // navigateur refuse le module, écran mort, aucun message), et une image
  // absente recevait une page HTML (balise <img> cassée, et une lecture de
  // blob — export PDF, aperçu de photo de chantier — recevait du HTML là où
  // elle attend des octets). Le repli SPA n'a de sens que pour une PAGE ; une
  // URL de FICHIER se reconnaît à son extension, et `.html` reste une page.
  const istDatei = istSkript || (/\.[a-z0-9]{2,5}$/i.test(url.pathname) && !/\.html?$/i.test(url.pathname));
  // ------------------------------------------------------------------
  //  26.10.2026 · O01 — LE SECOURS N'ATTEND PLUS L'ÉCHEC DU RÉSEAU.
  //  Avant : TOUT passait par `fetch(req)` d'abord, le cache n'était lu que
  //  dans le `catch`. Sur un réseau dégradé (tunnel, edge), chaque fichier haché
  //  attendait le délai du navigateur avant de retomber sur une copie qui, elle,
  //  ne change JAMAIS : le nom porte l'empreinte. Maintenant :
  //   · /assets/* (nom haché, immuable) : CACHE D'ABORD — une copie saine est
  //     rendue sans toucher au réseau ; absente, on va chercher et on garde.
  //   · pages (« / », « /loehne », *.html) : RÉSEAU D'ABORD avec une échéance
  //     (NETZ_FRIST_MS). Passé ce délai, la copie en cache est servie (si elle
  //     existe) et le réseau continue en arrière-plan pour la remettre à jour ;
  //     sans copie, on attend le réseau comme avant.
  //   · autres fichiers (/ocr, images, vidéo) : réseau d'abord, comme avant.
  //  Les gardes d'écriture (type, refus, 206) et le 504 honnête restent ceux
  //  de 02.09 : ils vivent dans `ablegen` et `ausCache` ci-dessous.
  // ------------------------------------------------------------------
  const NETZ_FRIST_MS = 1500; // R3.5.5 O01 : 3500 → 1500 (Koordinator #20 6483262740, Warmstart-Messung #35)
  const istGehasht = istDatei && url.pathname.startsWith("/assets/");
  // Un fragment (Range, vidéo de fond) ne se rend pas depuis le cache : la copie
  // serait entière (200) là où le navigateur attend un 206.
  const teilAnfrage = !!(req.headers && typeof req.headers.get === "function" && req.headers.get("range"));
  const ablegen = (res) => {
    const typ = res.headers.get("content-type") || "";
    const fehlgeleitet = istSkript && /text\/html/i.test(typ);
    // « Une réponse que le serveur a REFUSÉE (503/404/401) est écrite dans
    // le cache et devient l'app hors ligne » (02.09.2026, agents). Le
    // filtre `fehlgeleitet` ci-dessus ne regarde que le croisement
    // type/extension : un 503 `text/html` sur « / » n'est pas un script,
    // donc il entrait en cache — et le lendemain, dans un tunnel, le
    // repli servait la page d'erreur d'hier comme si elle était l'app.
    // Même trou pour un 404 `text/plain` sous une URL de chunk. On ne
    // garde que ce que le serveur a VRAIMENT servi : `ok` (200-299), et
    // jamais un 206 — un fragment n'est pas un fichier, et le vrai
    // `Cache.put` le refuse de toute façon.
    const abgelehnt = !res.ok || res.status === 206;
    if (!fehlgeleitet) {
      if (!abgelehnt) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        // 03.11.2026 (Inhaber, Safari) : jede frische Seite wird AUCH die eine Kopie /index.html, aus der
        // ausCache Seiten liefert — nie mehr die alte Seite einer Adresse (/ma/plan …) nach einem Deploy.
        if (!istDatei && /text\/html/i.test(typ) && url.pathname !== "/index.html" && !EIGENE_SEITEN.has(url.pathname)) { const seite = res.clone(); caches.open(CACHE).then((c) => c.put("/index.html", seite)).catch(() => {}); }   // 11.11.2026 PR-off-f-01 : une vraie page de public/ (Datenschutz…) n'est pas la coquille
        // Le cache reste borné même sans nouvelle activation (un onglet
        // resté ouvert des semaines télécharge, lui aussi, sans fin).
        if (++seitLetztemSchnitt >= 25) { seitLetztemSchnitt = 0; beschneideCache(); }
      }
    }
    return res;
  };
  const vomNetz = () => (istGehasht && !teilAnfrage ? assetHolen(req) : fetch(req)).then(ablegen);   // START-DIFFERENZ 24.12.2026
  const ausCache = () => (istDatei ? caches.match(req) : caches.match("/index.html").then((r) => r || caches.match(req)).then((r) => r || caches.match("/"))).then((r) => {   // 03.11. : Seiten aus der EINEN frischen Kopie · AUD-D20-G5-004 : sonst die Schale « / » aus KERN
    if (r) return istDatei ? r : sauber(r);   // AUD-D20-G5-004 : eine Seite nie als umgeleitete Antwort (Navigation = ERR_FAILED)
    // Jumelle en lecture (02.09.2026) : jamais de HTML sous une URL de
    // fichier. Un 504 honnête laisse une <img> montrer son cadre et un
    // import de module échouer avec un message lisible — plutôt qu'un
    // écran mort dont rien ne dit la cause.
    if (istDatei) return new Response("", { status: 504, statusText: "Offline", headers: { "content-type": "text/plain" } });
    return caches.match("/index.html");
  });

  if (istGehasht && !teilAnfrage) {
    e.respondWith(caches.match(req).then((r) => {
      // Une copie du mauvais type (HTML sous une URL de script, écrite par un
      // très ancien worker) ne vaut rien : on la contourne.
      const typ = (r && r.headers && typeof r.headers.get === "function" && r.headers.get("content-type")) || "";
      if (r && !(istSkript && /text\/html/i.test(typ))) return r;
      return vomNetz().catch(ausCache);
    }, () => vomNetz().catch(ausCache)));
    return;
  }

  // 03.11.2026 (PERF, audit client) — LES POLICES : nom NON haché (/fonts/inter.css,
  // /fonts/inter-latin.woff2…), mais déclarées `immutable` dans _headers. Elles
  // passaient par « réseau d'abord » : à chaque démarrage, un aller-retour avant la
  // première peinture du texte. CACHE D'ABORD AVEC REVALIDATION EN FOND : la copie
  // part tout de suite, le réseau la remplace pour le démarrage suivant (via `ablegen`,
  // donc avec les mêmes gardes : type, refus, 206). Sans copie : réseau, comme avant.
  // Ni pages ni /index.html ne passent ici : hartNeuLaden/alteSeitenWeg sont intacts.
  if (istDatei && url.pathname.startsWith("/fonts/") && !teilAnfrage) {
    e.respondWith(caches.match(req).then((r) => {
      const typ = (r && r.headers && typeof r.headers.get === "function" && r.headers.get("content-type")) || "";
      if (r && !(istSkript && /text\/html/i.test(typ))) {
        e.waitUntil(vomNetz().then(() => {}, () => {}));
        return r;
      }
      return vomNetz().catch(ausCache);
    }, () => vomNetz().catch(ausCache)));
    return;
  }

  if (!istDatei) {
    const netz = vomNetz();
    e.waitUntil(netz.then(() => {}, () => {})); // le worker vit tant que le réseau travaille : la copie se rafraîchit
    e.respondWith(new Promise((fertig) => {
      let erledigt = false;
      const ohneFrist = SEITEN_OHNE_FRIST.has(url.pathname);   // 23.12.2026 PLANSPIEL-FASSUNG : cette page attend le réseau (voir SEITEN_OHNE_FRIST)
      const timer = setTimeout(() => {
        if (erledigt || ohneFrist) return;
        ausCache().then((r) => { if (r && !erledigt) { erledigt = true; fertig(r); } }, () => {});
      }, NETZ_FRIST_MS);
      netz.then((res) => {
        clearTimeout(timer);
        if (!erledigt) { erledigt = true; fertig(res); }
      }, () => {
        clearTimeout(timer);
        if (erledigt) return;
        erledigt = true;
        (ohneFrist ? caches.match(req, { ignoreSearch: true }).then((r) => (r ? sauber(r) : ausCache()), () => ausCache()) : ausCache()).then(fertig, () => fertig(undefined));
      });
    }));
    return;
  }

  e.respondWith(vomNetz().catch(ausCache));
});
