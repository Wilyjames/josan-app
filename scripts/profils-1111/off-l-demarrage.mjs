// ============================================================
//  PROFILS-1111 · off-l · SONDE 1 — DÉMARRAGES (froid en ligne / second (cache chaud) / froid HORS LIGNE / « lie-fi »).
//
//  Par passe (contexte neuf, session reprise du disque, AUCUN service worker, AUCUN cache) :
//    1. froid en ligne : navigation → barre de navigation visible (t_nav) → réseau calme (t_calme) ;
//       installation du SW (register → activated), précache (KERN) puis vorrat du MA ;
//    2. second démarrage : onglet neuf, même contexte (SW + cache chauds), en ligne ;
//    3. froid hors ligne : serveur coupé + Supabase coupé + setOffline(true), onglet neuf ;
//    4. réseau mort : navigator.onLine vrai, mais tout échoue tout de suite (ni le site ni Supabase).
//  Compte : requêtes (site / Supabase, doublons), octets, lectures/écritures localStorage (nombre, octets, ms
//  bloquantes), tâches longues, commits React (crochet devtools, marche sur le build), rendus au passage
//  en ligne ↔ hors ligne.
//  node scripts/profils-1111/off-l-demarrage.mjs --rolle mitarbeiter --cpu 4 --laeufe 5 [--breite 390] [--aus FICHIER.json]
//  Code : 0 mesuré ; 2 banc cassé. Ne borne RIEN (les bornes sont dans les bancs .rouge).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { arg, flag, warten, bauen, dienen, welt, starten, kontext, anmelden, cacheInhalt, stat, maschine, offline, NAV } from "./off-l-lib.mjs";

const ROLLE = arg("rolle", "mitarbeiter");
const CPU = Number(arg("cpu", 1));
const LAEUFE = Number(arg("laeufe", 5));
const BREITE = Number(arg("breite", ROLLE === "mitarbeiter" ? 390 : 1440));
const DIST = path.resolve(arg("dist", path.join(process.env.BANK_TMP || "/tmp", "off-l-dist-A")));
const AUS = arg("aus", null);
const kaputt = (w, e) => { console.error(`BANK KAPUTT (${w}): ${e && e.stack ? e.stack : e}`); process.exit(2); };

// --- instrumentation posée AVANT tout script de la page ---
const SPION = (NAVSEL) => {
  const m = (window.__m = { ls: { get: 0, set: 0, del: 0, getB: 0, setB: 0, ms: 0, gross: {} }, idb: { open: 0, namen: [] }, lang: [], nav: null, commits: 0, arbeit: 0, mut: 0, sw: {}, marken: [] });
  const P = Storage.prototype; const g = P.getItem, s = P.setItem, d = P.removeItem;
  const zaehl = (k, b, art) => { const f = String(k).split(":")[0]; const o = (m.ls.gross[f] = m.ls.gross[f] || { get: 0, set: 0, getB: 0, setB: 0 }); o[art]++; o[art + "B"] += b; };
  P.getItem = function (k) { const t = performance.now(); const v = g.call(this, k); m.ls.ms += performance.now() - t; if (this === window.localStorage) { m.ls.get++; const b = v ? v.length : 0; m.ls.getB += b; zaehl(k, b, "get"); } return v; };
  P.setItem = function (k, v) { const t = performance.now(); try { return s.call(this, k, v); } finally { m.ls.ms += performance.now() - t; if (this === window.localStorage) { m.ls.set++; const b = String(v).length; m.ls.setB += b; zaehl(k, b, "set"); } } };
  P.removeItem = function (k) { m.ls.del++; return d.call(this, k); };
  try { const o = indexedDB.open.bind(indexedDB); indexedDB.open = function (n, v) { m.idb.open++; m.idb.namen.push(n); return o(n, v); }; } catch { /* sans IndexedDB */ }
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) m.lang.push([Math.round(e.startTime), Math.round(e.duration)]); }).observe({ type: "longtask", buffered: true }); } catch { /* */ }
  // commits React : le crochet des devtools est appelé aussi par le build de prod
  const fasern = (wurzel) => { let n = 0; const stapel = [wurzel.current]; while (stapel.length) { const f = stapel.pop(); if (!f) continue; if ((f.flags & 1) && typeof f.type === "function") n++; if (f.child) stapel.push(f.child); if (f.sibling) stapel.push(f.sibling); } return n; };
  window.__REACT_DEVTOOLS_GLOBAL_HOOK__ = { supportsFiber: true, isDisabled: false, renderers: new Map(), inject() { return 1; }, onCommitFiberRoot(_id, wurzel) { m.commits++; try { m.arbeit += fasern(wurzel); } catch { /* */ } }, onCommitFiberUnmount() {}, onPostCommitFiberRoot() {}, checkDCE() {} };
  const schau = () => { if (!m.nav && document.querySelector(NAVSEL)) { m.nav = Math.round(performance.now()); } };
  const mo = new MutationObserver((l) => { m.mut += l.length; schau(); });
  const an = () => { try { mo.observe(document.documentElement, { childList: true, subtree: true, attributes: true, characterData: true }); } catch { /* */ } };
  if (document.documentElement) an(); else document.addEventListener("readystatechange", an, { once: true });
  // installation du SW : register → activated
  try {
    const sw = navigator.serviceWorker; const r = sw.register.bind(sw);
    sw.register = function (...a) { m.sw.register = Math.round(performance.now()); return r(...a).then((reg) => { const w = reg.installing || reg.waiting || reg.active; if (w) { if (w.state === "activated") m.sw.schonAktiv = true; w.addEventListener("statechange", () => { m.sw[w.state] = Math.round(performance.now()); }); } return reg; }); };
  } catch { /* */ }
};
const lesen = (page) => page.evaluate(() => { const m = window.__m; const n = performance.getEntriesByType("navigation")[0] || {}; const fcp = (performance.getEntriesByType("paint").find((p) => p.name === "first-contentful-paint") || {}).startTime; const res = performance.getEntriesByType("resource"); return { nav: m.nav, fcp: fcp ? Math.round(fcp) : null, dcl: Math.round(n.domContentLoadedEventEnd || 0), load: Math.round(n.loadEventEnd || 0), ls: m.ls, idb: m.idb, lang: { n: m.lang.length, summe: m.lang.reduce((a, b) => a + b[1], 0), max: m.lang.reduce((a, b) => Math.max(a, b[1]), 0) }, commits: m.commits, arbeit: m.arbeit, mut: m.mut, sw: m.sw, res: { n: res.length, transfer: res.reduce((a, r) => a + (r.transferSize || 0), 0), dekodiert: res.reduce((a, r) => a + (r.decodedBodySize || 0), 0) }, lsGroesse: (() => { let b = 0, n = 0; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); b += k.length + (localStorage.getItem(k) || "").length; n++; } return { n, zeichen: b }; })(), online: navigator.onLine, text: document.body.innerText.replace(/\s+/g, " ").slice(0, 160) }; });

async function seite(ctx) { const page = await ctx.newPage(); const cdp = await ctx.newCDPSession(page); if (CPU > 1) await cdp.send("Emulation.setCPUThrottlingRate", { rate: CPU }); const kons = []; page.on("console", (c) => { if (c.type() === "error" || c.type() === "warning") kons.push(c.text().slice(0, 160)); }); page.on("pageerror", (e) => kons.push("PAGEERROR " + String(e).slice(0, 160))); return { page, cdp, kons }; }
/** attend la barre de navigation, puis le calme (aucune requête Supabase pendant `ruhe` ms). */
async function bisRuhig(page, netz, { ruhe = 2500, frist = 120000 } = {}) {
  await page.waitForFunction(() => window.__m && window.__m.nav, null, { timeout: frist, polling: 50 });
  const ende = Date.now() + frist; let letzte = netz.supa.length; let seit = Date.now();
  while (Date.now() < ende) { await warten(250); if (netz.supa.length !== letzte) { letzte = netz.supa.length; seit = Date.now(); } else if (Date.now() - seit >= ruhe) break; }
}
/** hors ligne, onglet neuf : chronologie de ce que l'écran dit, fichiers refusés par le SW (504), état final. */
async function horsLigneSehen(ctx, netz, dauer, { onLineVrai = false } = {}) {
  // l'onglet et sa session CDP D'ABORD : une session CDP ouverte après setOffline(true) remet navigator.onLine à vrai
  const { page, cdp, kons } = await seite(ctx);
  if (onLineVrai) { srv.zustand.aus = true; w.schalten(true); } else { await offline(ctx, srv, w, true); await cdp.send("Network.emulateNetworkConditions", { offline: true, latency: 0, downloadThroughput: -1, uploadThroughput: -1 }); }
  srv.zustand.log.length = 0; netz.supa.length = 0; const fehlt = []; page.on("response", (r) => { if (r.status() === 504) fehlt.push(new URL(r.url()).pathname); });
  const t0 = Date.now(); let fehler = null; const lauf = []; let vor = "";
  try { await page.goto(srv.APP, { waitUntil: "commit", timeout: 30000 }); } catch (e) { fehler = String(e.message).slice(0, 160); }
  while (Date.now() - t0 < dauer) { await warten(200); const t = await page.evaluate((sel) => (document.querySelector(sel) ? "[NAV] " : "") + document.body.innerText.replace(/\s+/g, " ").slice(0, 70), NAV).catch(() => "?"); if (t !== vor) { lauf.push([Date.now() - t0, t]); vor = t; } }
  const m = await lesen(page).catch(() => null);
  const aus = { t_nav: m && m.nav, fcp: m && m.fcp, dcl: m && m.dcl, supaTentatives: netz.supa.length, ls: m && m.ls, lang: m && m.lang, commits: m && m.commits, arbeit: m && m.arbeit, online: m && m.online, erreur: fehler, kons: kons.slice(0, 6), chronologie: lauf, fichiers504: [...new Set(fehlt)], deconnecte: lauf.some(([, t]) => /Sitzung ist abgelaufen|Willkommen zur|Anmelden Passwort vergessen/.test(t)), t_deconnecte: (lauf.find(([, t]) => /Sitzung ist abgelaufen|Willkommen zur|Anmelden Passwort vergessen/.test(t)) || [null])[0], ecranFinal: vor };
  await page.close(); await offline(ctx, srv, w, false); return aus;
}
const doppelt = (liste) => { const z = new Map(); for (const r of liste) { const k = r.kurz + "?" + (r.q || "") + "#" + (r.body || ""); z.set(k, (z.get(k) || 0) + 1); } return [...z.entries()].filter(([, n]) => n > 1).map(([k, n]) => ({ n, k: k.slice(0, 160) })).sort((a, b) => b.n - a.n); };

let srv, w, browser;
try { await bauen(DIST, { neu: flag("neu-bauen") }); srv = await dienen(DIST); w = await welt({ log: (s) => console.error(s) }); browser = await starten(); } catch (e) { kaputt("montage", e); }

// --- la session, une fois : connexion, puis l'état du disque sert à toutes les passes ---
let zustand;
try {
  const { ctx } = await kontext(browser, { netz: w.netz, ...srv, breite: BREITE, mobil: BREITE < 800 });
  const p = await ctx.newPage(); await p.goto(srv.APP, { waitUntil: "load" }); await anmelden(p, ROLLE); await warten(4000);
  zustand = await ctx.storageState(); await ctx.close();
} catch (e) { kaputt("connexion", e); }

const passen = [];
for (let i = 0; i < LAEUFE; i++) {
  const eine = {};
  try {
    srv.zustand.aus = false; srv.zustand.log.length = 0; w.netz.supa.length = 0;
    const { ctx, netz } = await kontext(browser, { netz: w.netz, ...srv, breite: BREITE, mobil: BREITE < 800, storageState: zustand });
    await ctx.addInitScript(SPION, NAV);
    // 1. froid en ligne
    { const { page, kons } = await seite(ctx); const t0 = Date.now(); await page.goto(srv.APP, { waitUntil: "commit" }); await bisRuhig(page, netz);
      const m = await lesen(page); const supa = netz.supa.slice(); const letzt = supa.length ? supa[supa.length - 1].t - t0 : null;
      eine.froid = { t_nav: m.nav, t_calme: letzt, fcp: m.fcp, dcl: m.dcl, load: m.load, site: { n: srv.zustand.log.length, octets: srv.zustand.log.reduce((a, r) => a + r.bytes, 0), br: srv.zustand.log.reduce((a, r) => a + r.br, 0) }, supa: { n: supa.length, octetsRecus: supa.reduce((a, r) => a + (r.her || 0), 0), erreurs: supa.filter((r) => r.status >= 400).length, doublons: doppelt(supa).slice(0, 8) }, ls: m.ls, idb: m.idb, lang: m.lang, commits: m.commits, arbeit: m.arbeit, lsGroesse: m.lsGroesse, kons: kons.slice(0, 5) };
      if (i === 0) eine.froid.supaListe = supa.map((r) => `${r.kurz} ${r.status} ${r.her}o ${(r.q || "").slice(0, 90)} ${(r.body || "").slice(0, 110)}`);
      // installation du SW + précache + vorrat : on attend que le cache ne bouge plus (≥ 8 s de retard voulu dans sw.js)
      await page.waitForFunction(() => navigator.serviceWorker && navigator.serviceWorker.controller, null, { timeout: 60000 });
      let vor = -1, seit = Date.now(); const ab = Date.now();
      // le vorrat ne part qu'au premier fetch servi par le worker : on en provoque un, comme le fait toute navigation
      await page.evaluate(() => fetch("/favicon.png").catch(() => {}));
      while (Date.now() - ab < 90000) { await warten(1000); const n = (await cacheInhalt(page)).length; if (n !== vor) { vor = n; seit = Date.now(); } else if (Date.now() - seit >= 12000) break; }
      const cache = await cacheInhalt(page); const m2 = await lesen(page);
      const dist = fs.readdirSync(path.join(DIST, "assets")).map((f) => ({ f, bytes: fs.statSync(path.join(DIST, "assets", f)).size }));
      const imCache = new Set(cache.map((c) => c.url)); const demandés = new Set(srv.zustand.log.map((r) => r.p));
      eine.sw = { installation: m2.sw, cache: { n: cache.length, octets: cache.reduce((a, c) => a + c.bytes, 0), assets: cache.filter((c) => c.url.startsWith("/assets/")).length },
        site_total: { n: srv.zustand.log.length, octets: srv.zustand.log.reduce((a, r) => a + r.bytes, 0), br: srv.zustand.log.reduce((a, r) => a + r.br, 0) },
        doubleTelechargement: (() => { const z = new Map(); for (const r of srv.zustand.log) z.set(r.p, (z.get(r.p) || 0) + 1); const d = [...z.entries()].filter(([, n]) => n > 1); return { n: d.length, octets: d.reduce((a, [p, n]) => a + (n - 1) * (srv.zustand.log.find((r) => r.p === p).bytes), 0), liste: d.slice(0, 40).map(([p, n]) => p + "×" + n) }; })(),
        build: { n: dist.length, octets: dist.reduce((a, d) => a + d.bytes, 0) }, horsCache: dist.filter((d) => !imCache.has("/assets/" + d.f)).length, horsCacheOctets: dist.filter((d) => !imCache.has("/assets/" + d.f)).reduce((a, d) => a + d.bytes, 0) };
      if (i === 0) { eine.sw.cacheListe = cache.map((c) => c.url + " " + c.bytes).sort(); eine.sw.demandes = [...demandés].length; }
      await page.close(); }
    // 1b. hors ligne JUSTE APRÈS la première visite (6 s seulement : la garde de démarrage P010-1 efface la session vers 8–10 s)
    eine.horsLigne1 = await horsLigneSehen(ctx, netz, 6000);
    // 2. second démarrage (cache chaud, en ligne)
    { srv.zustand.log.length = 0; netz.supa.length = 0; const { page, cdp, kons } = await seite(ctx); const t0 = Date.now(); await page.goto(srv.APP, { waitUntil: "commit" }); await bisRuhig(page, netz);
      const m = await lesen(page); const supa = netz.supa.slice();
      eine.chaud = { t_nav: m.nav, t_calme: supa.length ? supa[supa.length - 1].t - t0 : null, fcp: m.fcp, dcl: m.dcl, site: { n: srv.zustand.log.length, n304: srv.zustand.log.filter((r) => r.s304).length, octets: srv.zustand.log.reduce((a, r) => a + r.bytes, 0), br: srv.zustand.log.reduce((a, r) => a + r.br, 0), liste: srv.zustand.log.map((r) => r.p + (r.s304 ? " 304" : " " + r.bytes)).slice(0, 20) }, supa: { n: supa.length, octetsRecus: supa.reduce((a, r) => a + (r.her || 0), 0), doublons: doppelt(supa).slice(0, 8) }, ls: m.ls, lang: m.lang, commits: m.commits, arbeit: m.arbeit, kons: kons.slice(0, 5) };
      // rendus au passage en ligne → hors ligne → en ligne (page ouverte, au repos)
      const vorher = await lesen(page); await offline(ctx, srv, w, true); await cdp.send("Network.emulateNetworkConditions", { offline: true, latency: 0, downloadThroughput: -1, uploadThroughput: -1 }); await warten(4000); const aus1 = await lesen(page);
      const supaVor = netz.supa.length; await offline(ctx, srv, w, false); await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 }); await warten(6000); const an1 = await lesen(page);
      eine.bascule = { versHorsLigne: { commits: aus1.commits - vorher.commits, composants: aus1.arbeit - vorher.arbeit, mutationsDom: aus1.mut - vorher.mut, lsGet: aus1.ls.get - vorher.ls.get, lsSet: aus1.ls.set - vorher.ls.set, lsSetOctets: aus1.ls.setB - vorher.ls.setB },
        versEnLigne: { commits: an1.commits - aus1.commits, composants: an1.arbeit - aus1.arbeit, mutationsDom: an1.mut - aus1.mut, lsGet: an1.ls.get - aus1.ls.get, lsSet: an1.ls.set - aus1.ls.set, supa: netz.supa.length - supaVor, supaListe: i === 0 ? netz.supa.slice(supaVor).map((r) => r.kurz + " " + (r.q || "").slice(0, 60)) : undefined } };
      await page.close(); }
    // 3a. RÉSEAU MORT, navigator.onLine VRAI (Wi-Fi sans Internet, serveur injoignable : tout échoue vite), observé 14 s
    eine.reseauMort = await horsLigneSehen(ctx, netz, 14000, { onLineVrai: true });
    // 3. froid hors ligne (coupure nette, navigator.onLine faux), observé 20 s
    eine.horsLigne = await horsLigneSehen(ctx, netz, 20000);
    await ctx.close();
  } catch (e) { eine.erreur = String(e && e.message || e).slice(0, 300); }
  passen.push(eine); console.error(`passe ${i + 1}/${LAEUFE} : froid ${eine.froid && eine.froid.t_nav} ms · chaud ${eine.chaud && eine.chaud.t_nav} ms · hors ligne ${eine.horsLigne && eine.horsLigne.t_nav} ms (déconnecté : ${eine.horsLigne && eine.horsLigne.t_deconnecte})${eine.erreur ? " · ERREUR " + eine.erreur : ""}`);
}
const fremd = w.netz.fremd.slice(); await browser.close(); srv.server.close(); await w.zu();

const z = (f) => { const a = passen.map(f).filter((x) => Number.isFinite(x)); return a.length ? stat(a) : null; };
const bilan = { sonde: "off-l-demarrage", commande: "node " + process.argv.slice(1).map((a) => a.replace(process.cwd() + "/", "")).join(" "), machine: await maschine(), rolle: ROLLE, largeur: BREITE, cpu: CPU, passes: LAEUFE,
  resume: {
    froid: { t_nav: z((p) => p.froid && p.froid.t_nav), t_calme: z((p) => p.froid && p.froid.t_calme), fcp: z((p) => p.froid && p.froid.fcp), site_n: z((p) => p.froid && p.froid.site.n), site_octets: z((p) => p.froid && p.froid.site.octets), site_br: z((p) => p.froid && p.froid.site.br), supa_n: z((p) => p.froid && p.froid.supa.n), supa_octets: z((p) => p.froid && p.froid.supa.octetsRecus), ls_get: z((p) => p.froid && p.froid.ls.get), ls_getOctets: z((p) => p.froid && p.froid.ls.getB), ls_set: z((p) => p.froid && p.froid.ls.set), ls_setOctets: z((p) => p.froid && p.froid.ls.setB), ls_ms: z((p) => p.froid && Math.round(p.froid.ls.ms)), longues_ms: z((p) => p.froid && p.froid.lang.summe), commits: z((p) => p.froid && p.froid.commits), composants: z((p) => p.froid && p.froid.arbeit) },
    sw: { activation_ms: z((p) => p.sw && p.sw.installation.activated != null && p.sw.installation.register != null ? p.sw.installation.activated - p.sw.installation.register : NaN), cache_n: z((p) => p.sw && p.sw.cache.n), cache_octets: z((p) => p.sw && p.sw.cache.octets), site_total_n: z((p) => p.sw && p.sw.site_total.n), site_total_octets: z((p) => p.sw && p.sw.site_total.octets), site_total_br: z((p) => p.sw && p.sw.site_total.br), double_n: z((p) => p.sw && p.sw.doubleTelechargement.n), double_octets: z((p) => p.sw && p.sw.doubleTelechargement.octets), horsCache_n: z((p) => p.sw && p.sw.horsCache), horsCache_octets: z((p) => p.sw && p.sw.horsCacheOctets) },
    chaud: { t_nav: z((p) => p.chaud && p.chaud.t_nav), t_calme: z((p) => p.chaud && p.chaud.t_calme), fcp: z((p) => p.chaud && p.chaud.fcp), site_n: z((p) => p.chaud && p.chaud.site.n), site_octets: z((p) => p.chaud && p.chaud.site.octets), supa_n: z((p) => p.chaud && p.chaud.supa.n), supa_octets: z((p) => p.chaud && p.chaud.supa.octetsRecus), ls_get: z((p) => p.chaud && p.chaud.ls.get), ls_getOctets: z((p) => p.chaud && p.chaud.ls.getB), ls_set: z((p) => p.chaud && p.chaud.ls.set), ls_setOctets: z((p) => p.chaud && p.chaud.ls.setB), ls_ms: z((p) => p.chaud && Math.round(p.chaud.ls.ms)), longues_ms: z((p) => p.chaud && p.chaud.lang.summe), commits: z((p) => p.chaud && p.chaud.commits), composants: z((p) => p.chaud && p.chaud.arbeit) },
    horsLigne1_504: z((p) => p.horsLigne1 && p.horsLigne1.fichiers504.length), horsLigne1_nav: z((p) => p.horsLigne1 && p.horsLigne1.t_nav),
    reseauMort: { t_nav: z((p) => p.reseauMort && p.reseauMort.t_nav), bloque_n: passen.filter((p) => p.reseauMort && /Keine Verbindung zum Server/.test(p.reseauMort.ecranFinal)).length, t_bloque: z((p) => p.reseauMort && (p.reseauMort.chronologie.find(([, t]) => /Keine Verbindung zum Server/.test(t)) || [NaN])[0]), supaTentatives: z((p) => p.reseauMort && p.reseauMort.supaTentatives) },
    horsLigne: { t_nav: z((p) => p.horsLigne && p.horsLigne.t_nav), deconnecte_n: passen.filter((p) => p.horsLigne && p.horsLigne.deconnecte).length, t_deconnecte: z((p) => p.horsLigne && p.horsLigne.t_deconnecte), fcp: z((p) => p.horsLigne && p.horsLigne.fcp), supaTentatives: z((p) => p.horsLigne && p.horsLigne.supaTentatives), ls_get: z((p) => p.horsLigne && p.horsLigne.ls && p.horsLigne.ls.get), ls_getOctets: z((p) => p.horsLigne && p.horsLigne.ls && p.horsLigne.ls.getB), ls_ms: z((p) => p.horsLigne && p.horsLigne.ls && Math.round(p.horsLigne.ls.ms)), longues_ms: z((p) => p.horsLigne && p.horsLigne.lang && p.horsLigne.lang.summe), commits: z((p) => p.horsLigne && p.horsLigne.commits), composants: z((p) => p.horsLigne && p.horsLigne.arbeit) },
    bascule: { horsLigne_commits: z((p) => p.bascule && p.bascule.versHorsLigne.commits), horsLigne_composants: z((p) => p.bascule && p.bascule.versHorsLigne.composants), enLigne_commits: z((p) => p.bascule && p.bascule.versEnLigne.commits), enLigne_composants: z((p) => p.bascule && p.bascule.versEnLigne.composants), enLigne_supa: z((p) => p.bascule && p.bascule.versEnLigne.supa) },
  }, passe1: passen[0], erreurs: passen.filter((p) => p.erreur).map((p) => p.erreur), versLExterieur: fremd.length };
const kurz = JSON.stringify(bilan.resume, (k, v) => (v && v.werte ? `${v.median} [${v.min}–${v.max}]` : v), 1);
console.log(kurz);
if (AUS) { fs.mkdirSync(path.dirname(AUS), { recursive: true }); fs.writeFileSync(AUS, JSON.stringify(bilan, null, 1)); console.error("écrit : " + AUS); }
process.exit(passen.every((p) => p.erreur) ? 2 : 0);
