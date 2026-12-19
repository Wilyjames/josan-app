#!/usr/bin/env node
// ============================================================
//  VITESSE 1218 — le banc de mesure du démarrage et des écrans du jumeau.
//
//  Le BUILD RÉEL (vite build, adresses Supabase factices : staging = http://supa.staging.localhost:54329) est servi
//  par un serveur statique local ; Supabase est le double PGlite du banc r33 (scripts/r33/boot-bank : welt.mjs +
//  pgrest.mjs), servi par un VRAI serveur HTTP local — ainsi le ralentissement réseau de Chromium (CDP) s'applique à
//  tout : statiques ET Supabase. Toute autre adresse ne se résout pas (host-resolver-rules) : rien ne sort.
//
//  Conditions : CPU ×4 ralenti (Emulation.setCPUThrottlingRate) et réseau « Fast 3G » de DevTools (562,5 ms,
//  180 Ko/s descendant, 84 Ko/s montant), cache froid, Service Worker bloqué. Fenêtre 390×844 ou 1280×800.
//  Clés : read_from = celles de la production (docs/plan-1217/etude-v2/PROD-STAND-1218.md, 275 clés filtrées) sur le
//  read_from du banc r33.
//
//  Mesures :
//   · connexion (premier écran) : JS reçu (Ko sur le fil) et requêtes avant le formulaire, LCP, interaction possible
//     (fin de la dernière tâche longue après le formulaire, 3 s de calme) ;
//   · démarrage après connexion : ms jusqu'au menu (écran de démarrage retiré, navigation là), JS et requêtes jusque-là,
//     ms jusqu'au calme, somme et maximum des tâches longues ;
//   · écrans (clic sur leur entrée de menu) : ms du clic au calme, JS reçu, requêtes, tâches longues.
//
//    node scripts/vitesse-1218/messen.mjs --dist <dir> [--neu-bauen] --viewport 390|1280 [--rolle chefin]
//        [--schirme "Mein Zwilling|Planspiel|Lage|Wochenplan"] [--json <fichier>] [--erkunden] [--cpu 4] [--netz fast3g|aus]
// ============================================================
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { execSync } from "node:child_process";
import zlib from "node:zlib";
const GZ = new Map();
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../r33/boot-bank/welt.mjs";
import { PgRest } from "../r33/boot-bank/pgrest.mjs";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const flag = (n) => process.argv.includes("--" + n);
const ROOT = process.cwd();
async function profilAuswerten(profile, ziel, roh) {
  const self = new Map(); const dt = new Map();
  for (let i = 0; i < profile.samples.length; i++) dt.set(profile.samples[i], (dt.get(profile.samples[i]) || 0) + (profile.timeDeltas[i] || 0));
  const { SourceMapConsumer } = await import("source-map-js");
  const karten = new Map();
  const karte = (url) => { if (karten.has(url)) return karten.get(url); let k = null; try { const f = path.join(DIST, new URL(url).pathname + ".map"); if (fs.existsSync(f)) k = new SourceMapConsumer(JSON.parse(fs.readFileSync(f, "utf8"))); } catch { k = null; } karten.set(url, k); return k; };
  for (const n of profile.nodes) { const us = dt.get(n.id) || 0; if (!us) continue; const cf = n.callFrame; let quelle = cf.url ? "(" + (new URL(cf.url).pathname) + ")" : "(" + (cf.functionName || "programme") + ")";
    const k = cf.url && cf.url.startsWith(APP) ? karte(cf.url) : null;
    if (k) { const o = k.originalPositionFor({ line: cf.lineNumber + 1, column: cf.columnNumber }); if (o && o.source) quelle = o.source.replace(/^(\.\.\/)+/, "").replace(/^.*node_modules\//, "node_modules/"); }
    self.set(quelle, (self.get(quelle) || 0) + us); n.__q = quelle; }
  // nœuds résolus (fonction, source, ligne d'origine) avec leur parent : pour remonter aux appelants hors ligne
  if (roh) { const eltern = new Map(); for (const n of profile.nodes) for (const c of n.children || []) eltern.set(c, n.id);
    const z = profile.nodes.map((n) => { const cf = n.callFrame; let q = n.__q || cf.url, zeile = cf.lineNumber + 1;
      const k = cf.url && cf.url.startsWith(APP) ? karte(cf.url) : null; if (k) { const o = k.originalPositionFor({ line: cf.lineNumber + 1, column: cf.columnNumber }); if (o && o.source) { q = o.source.replace(/^(\.\.\/)+/, ""); zeile = o.line; } }
      return { id: n.id, p: eltern.get(n.id) || 0, f: cf.functionName, q, z: zeile, us: dt.get(n.id) || 0 }; });
    fs.writeFileSync(roh, JSON.stringify(z)); }
  const liste = [...self.entries()].sort((a, b) => b[1] - a[1]);
  const fam = {}; const FAM = { "jumeau (zwilling*)": /zwilling|Zwilling/, "v2": /modules\/v2\//, "planspiel": /planspiel/i, "vernetzung": /vernetzung/, "autopilot": /autopilot/i, "signale": /signale1216/, "react-dom": /react-dom/, "supabase": /@supabase/ };
  for (const [q, us] of liste) { const f = Object.keys(FAM).find((k) => FAM[k].test(q)) || (/^\(/.test(q) ? "moteur (GC, analyse, rendu)" : "reste de l'app"); fam[f] = (fam[f] || 0) + us; }
  fs.writeFileSync(ziel, JSON.stringify({ gesamt_ms: Math.round(liste.reduce((a, x) => a + x[1], 0) / 1000), familien_ms: Object.fromEntries(Object.entries(fam).sort((a, b) => b[1] - a[1]).map(([k, v]) => [k, Math.round(v / 1000)])),
    dateien_ms: liste.slice(0, 80).map(([q, us]) => `${Math.round(us / 1000)} ms  ${q}`) }, null, 1));
}

const DIST = path.resolve(arg("dist", "/tmp/vitesse-dist"));
const SUPA_PORT = 54329;
const SUPA = `http://supa.staging.localhost:${SUPA_PORT}`;
const CPU = Number(arg("cpu", 4));
const NETZ = arg("netz", "fast3g");
const VP = String(arg("viewport", "1280")) === "390" ? { width: 390, height: 844 } : { width: 1280, height: 800 };
const ROLLE = arg("rolle", "chefin");

// ---------- build ----------
if (flag("neu-bauen") || !fs.existsSync(path.join(DIST, "index.html"))) {
  console.error("vite build → " + DIST);
  const env = { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^VITEST|^NODE_ENV$|^TEST$|^MODE$|^VITE_SUPABASE/.test(k))), NODE_ENV: "production",
    VITE_SUPABASE_URL_STAGING: SUPA, VITE_SUPABASE_KEY_STAGING: "sb_publishable_vitesse",
    VITE_SUPABASE_URL_PRODUKTION: "http://127.0.0.1:9", VITE_SUPABASE_KEY_PRODUKTION: "faux", VITE_SUPABASE_URL: "http://127.0.0.1:9", VITE_SUPABASE_KEY: "faux" };
  // `vite build` (argv « build ») : vite.config.js pose build-schalter.json comme pour la production
  execSync(`npx vite build --outDir ${JSON.stringify(DIST)} --emptyOutDir${flag("sourcemap") ? " --sourcemap" : ""}`, { stdio: ["ignore", "ignore", "inherit"], env });
}
{ const echt = fs.readdirSync(path.join(DIST, "assets")).filter((f) => f.endsWith(".js")).some((f) => /https:\/\/[a-z0-9]{20}\.supabase\.co/.test(fs.readFileSync(path.join(DIST, "assets", f), "utf8")));
  if (echt) { console.error("le build porte un hôte Supabase réel — arrêt (refaire avec --neu-bauen)."); process.exit(2); } }

// ---------- serveur statique ----------
const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".pdf": "application/pdf", ".wasm": "application/wasm", ".woff2": "font/woff2" };
const statisch = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let f = path.join(DIST, p);
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  const typ = MIME[path.extname(f)] || "application/octet-stream";
  const cache = flag("prod-cache") && p.startsWith("/assets/") ? { "cache-control": "public, max-age=31536000, immutable" } : {};   // VITESSE 4 : comme public/_headers en prod
  // comme la production : texte servi compressé (gzip niveau 9, mis en cache), le reste tel quel
  if (/text|json|javascript|svg|manifest/.test(typ) && /gzip/.test(req.headers["accept-encoding"] || "")) {
    if (!GZ.has(f)) GZ.set(f, zlib.gzipSync(fs.readFileSync(f), { level: 9 }));
    res.writeHead(200, { "content-type": typ, "content-encoding": "gzip", ...cache }); return res.end(GZ.get(f)); }
  res.writeHead(200, { "content-type": typ, ...cache });
  fs.createReadStream(f).pipe(res);
});
await new Promise((r) => statisch.listen(0, "127.0.0.1", r));
const APP = `http://app.staging.localhost:${statisch.address().port}/`;

// ---------- monde PGlite + clés de prod ----------
const { db } = await weltBauen({ log: (s) => console.error("[welt] " + s) });
const PROD = path.resolve(arg("prod", path.join(ROOT, "docs/plan-1217/etude-v2/PROD-STAND-1218.md")));   // sur reprise/plan-1217
let prodSchluessel = {};
if (fs.existsSync(PROD)) {
  for (const m of fs.readFileSync(PROD, "utf8").matchAll(/^\| `([^`]+)` \| `([^`]+)` \|$/gm)) prodSchluessel[m[1]] = m[2];
  const rf = (await db.query("select value from public.app_config where key = 'read_from'")).rows[0];
  const neu = { ...((rf && rf.value) || {}), ...prodSchluessel };
  await db.query("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value", [JSON.stringify(neu)]);
}
for (const k of String(arg("an", "")).split(",").filter(Boolean)) prodSchluessel[k] = "an"; for (const k of String(arg("aus", "")).split(",").filter(Boolean)) prodSchluessel[k] = "aus";   // START-RPC : --aus <clés>   // VITESSE 3 : --an perf:start_schlank_1218
if (arg("an", "") || arg("aus", "")) { const rf = (await db.query("select value from public.app_config where key = 'read_from'")).rows[0]; await db.query("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value", [JSON.stringify({ ...((rf && rf.value) || {}), ...prodSchluessel })]); }
console.error(`[welt] clés de prod posées : ${Object.keys(prodSchluessel).length}`);
if (flag("dok-koepfe")) { await db.query("select public.dokumente_kopf_stand_setzen(a.key, a.value, a.version, a.updated_at) from public.app_state a where a.key = 'state:dokumente'"); console.error("[welt] têtes de state:dokumente posées (chemin normal, comme le rattrapage de 20261030240100)"); }   // VITESSE 4 : sans elles, dokumente_koepfe_stand_seit tombe sur le repli « ganz » (8 Mo) — artefact du double
const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
const rest = new PgRest(db, nutzer);
const RPC_LOG = [];   // START-RPC 1218
const supa = http.createServer(async (req, res) => {
  const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "GET,POST,PATCH,PUT,DELETE,HEAD,OPTIONS", "access-control-expose-headers": "*" };
  if (req.method === "OPTIONS") { res.writeHead(204, cors); return res.end(); }
  const teile = []; for await (const c of req) teile.push(c);
  const body = teile.length ? Buffer.concat(teile).toString("utf8") : undefined;
  let a; try { a = await rest.behandeln({ method: req.method, url: SUPA + req.url, headers: req.headers, body }); }
  catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
  try { const u = new URL(SUPA + req.url); const name = u.pathname.replace(/^\/rest\/v1\//, ""); if (/^rpc\/|^(zwilling|autopilot|netz|vernetzung)/.test(name)) { let code = null; if (a.status >= 400) { try { code = JSON.parse(a.body || "{}").code || null; } catch { code = null; } } RPC_LOG.push({ ms: Date.now(), m: req.method, name, status: a.status, code, body: (body || "").slice(0, 8000) }); } } catch { /* journal du banc seulement */ }   // START-RPC : chaque RPC, statut + code PostgREST
  if (flag("supa-gzip") && /gzip/.test(req.headers["accept-encoding"] || "") && (a.body || "").length > 1024) {   // VITESSE 4 : comme l'API Supabase en prod (JSON compressé) ; sans l'option : brut comme avant
    res.writeHead(a.status, { "content-type": "application/json", "content-encoding": "gzip", ...cors, ...(a.headers || {}) }); return res.end(zlib.gzipSync(a.body, { level: 6 })); }
  res.writeHead(a.status, { "content-type": "application/json", ...cors, ...(a.headers || {}) });
  res.end(a.body || "");
});
await new Promise((r) => supa.listen(SUPA_PORT, "127.0.0.1", r));

// ---------- navigateur ----------
const konto = KONTEN.find((k) => k.drole === ROLLE);
const browser = await chromium.launch({ args: ["--no-sandbox", "--host-resolver-rules=MAP *.localhost 127.0.0.1, MAP * ~NOTFOUND"] });
const ctx = await browser.newContext({ viewport: VP, serviceWorkers: "block" });
await ctx.routeWebSocket(/.*/, (ws) => {   // temps réel : le join est confirmé, puis silence (comme r33)
  ws.onMessage((roh) => {
    let m; try { m = JSON.parse(String(roh)); } catch { return; }
    const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
    const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
    if (event === "phx_join") antwort({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) });
    else if (event === "heartbeat" || event === "access_token" || event === "phx_leave") antwort({});
  });
});
const page = await ctx.newPage(); await page.addInitScript(() => { document.addEventListener("click", () => { window.__klickT = performance.now(); }, true); const f = () => { const e = document.querySelector(".ps1215 .pl-svg"); if (e && window.__klickT != null && window.__svgT == null) { const r = e.getBoundingClientRect(); if (r.width > 0 && r.height > 0) window.__svgT = performance.now(); } requestAnimationFrame(f); }; requestAnimationFrame(f); });
if (flag("konsole")) { page.on("pageerror", (e) => console.error("[pageerror] " + String(e && e.stack || e).slice(0, 600))); page.on("console", (m) => { if (m.type() === "error") console.error("[console.error] " + m.text().slice(0, 400)); }); }   // VITESSE 3 : --konsole
const BEOB = [];   // VITESSE 4
if (arg("beobachte", "")) { await page.addInitScript((sel) => { let alt = ""; setInterval(() => { try { const e = document.querySelector(sel); const r = e ? e.getBoundingClientRect() : null; const st = e ? getComputedStyle(e) : null; const z = !e ? "fehlt" : `da ${Math.round(r.width)}x${Math.round(r.height)} ${st.display}/${st.visibility}/${st.opacity} kinder=${e.children.length} [${[...e.children].slice(0, 6).map((k) => k.tagName.toLowerCase() + "." + String(k.className && k.className.baseVal != null ? k.className.baseVal : k.className).split(" ")[0]).join(",")}] text=${(e.children.length ? "" : (e.textContent || "").slice(0, 30))}`; if (z !== alt) { alt = z; console.log("[beob] " + Math.round(performance.now()) + " " + z); } } catch {} }, 250); }, arg("beobachte", "")); page.on("console", (m) => { if (m.text().startsWith("[beob]")) { console.error(m.text()); BEOB.push(m.text().slice(7)); } }); }   // VITESSE 4 : --beobachte <css>
if (flag("stapel")) { await page.addInitScript(() => { const ap = Node.prototype.appendChild; Node.prototype.appendChild = function (k) { try { const h = k && (k.href || k.src) || ""; if (/geteilt-spaet/.test(h)) console.log("[spaet-stapel] " + h.split("/").pop() + " " + (new Error().stack || "").split("\n").slice(2, 9).join(" | ")); } catch {} return ap.call(this, k); }; }); page.on("console", (m) => { if (m.text().startsWith("[spaet-stapel]")) console.error(m.text().slice(0, 900)); }); }   // VITESSE 3 : qui insère geteilt-spaet
await page.addInitScript(() => {
  window.__lt = []; window.__lcp = 0; window.__mut = 0;
  const mo = () => { try { new MutationObserver(() => { window.__mut = performance.now(); }).observe(document, { subtree: true, childList: true, characterData: true, attributes: true }); } catch { /* */ } };
  if (document.documentElement) mo(); else document.addEventListener("readystatechange", mo, { once: true });
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lt.push({ s: Math.round(e.startTime), d: Math.round(e.duration) }); }).observe({ type: "longtask", buffered: true }); } catch { /* */ }
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lcp = Math.round(e.startTime); }).observe({ type: "largest-contentful-paint", buffered: true }); } catch { /* */ }
});
const cdp = await ctx.newCDPSession(page);
await cdp.send("Network.enable");
if (flag("stapel")) { await cdp.send("Debugger.enable"); await cdp.send("Debugger.setAsyncCallStackDepth", { maxDepth: 32 }); }   // VITESSE 3 : piles asynchrones (qui a lancé la lecture)
await cdp.send("Network.setCacheDisabled", { cacheDisabled: false });
if (NETZ === "fast3g") await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 562.5, downloadThroughput: (1474.56 * 1024) / 8, uploadThroughput: (675 * 1024) / 8 });
if (CPU > 1) await cdp.send("Emulation.setCPUThrottlingRate", { rate: CPU });

// journal réseau (horloge du banc, ms)
const T = () => performance.now();
const netz = new Map();   // requestId → { url, s, e, b, typ }
const stapel = (ini) => { const f = []; if (ini && ini.url && !(ini.stack && ini.stack.callFrames && ini.stack.callFrames.length)) f.push("@" + String(ini.url).split("/").pop() + ":" + ini.lineNumber + ":" + ini.columnNumber); for (let st = ini && ini.stack; st && f.length < 30; st = st.parent) for (const c of st.callFrames || []) { if (f.length >= 30) break; f.push((c.functionName || "?") + "@" + String(c.url).split("/").pop() + ":" + c.lineNumber + ":" + c.columnNumber); } return f; };   // VITESSE 3 : qui demande
cdp.on("Network.requestWillBeSent", (e) => { if (!netz.has(e.requestId)) netz.set(e.requestId, { url: e.request.url, s: T(), e: -1, b: 0, typ: e.type, m: e.request.method, body: (e.request.postData || "").slice(0, 160), init: e.initiator && e.initiator.type, stk: stapel(e.initiator) }); });
cdp.on("Network.loadingFinished", (e) => { const x = netz.get(e.requestId); if (x) { x.e = T(); x.b = e.encodedDataLength; } });
cdp.on("Network.loadingFailed", (e) => { const x = netz.get(e.requestId); if (x) { x.e = T(); x.fehl = true; } });
const offen = () => [...netz.values()].some((x) => x.e < 0 && !/websocket/i.test(x.typ || ""));
const letzte = () => Math.max(0, ...[...netz.values()].map((x) => Math.max(x.s, x.e)));
async function ruhe(still = 3000, max = 120000) {   // calme : aucune requête ouverte, aucune nouvelle depuis `still` ms
  const bis = T() + max;
  while (T() < bis) { if (!offen() && T() - letzte() > still) return letzte(); await new Promise((r) => setTimeout(r, 100)); }
  return letzte();
}
const istJs = (x) => /\.m?js(\?|$)/.test(x.url) && x.url.startsWith(APP);
const fenster = (a, b) => [...netz.values()].filter((x) => x.s >= a && x.s <= b);
const kb = (l) => Math.round(l.reduce((s, x) => s + x.b, 0) / 1024);
const lange = async (abMs) => { const lt = await page.evaluate(() => window.__lt).catch(() => []); const l = lt.filter((x) => x.s >= abMs); return { n: l.length, summe: l.reduce((s, x) => s + x.d, 0), max: Math.max(0, ...l.map((x) => x.d)) }; };
const seitenZeit = () => page.evaluate(() => Math.round(performance.now()));

const aus = { viewport: VP.width, rolle: ROLLE, cpu: CPU, netz: NETZ, prod_schluessel: Object.keys(prodSchluessel).length };

// ---------- ① connexion (premier écran) ----------
const tNav = T();
await page.goto(APP, { waitUntil: "commit" });
await page.waitForSelector("input[type=email]", { timeout: 180000 });
const tForm = T();
await ruhe(3000);
const ltLogin = await lange(0);
const lcp = await page.evaluate(() => window.__lcp);
const ltListe = await page.evaluate(() => window.__lt);
const ltEnde = ltListe.length ? Math.max(...ltListe.map((x) => x.s + x.d)) : 0;
const vorForm = fenster(tNav, tForm);
aus.anmeldung = { formular_ms: Math.round(tForm - tNav), lcp_ms: lcp, interaktiv_ms: Math.max(Math.round(tForm - tNav), ltEnde),
  js_kb: kb(vorForm.filter(istJs)), js_n: vorForm.filter(istJs).length, req_n: vorForm.length, lange: ltLogin };

// ---------- ② démarrage après connexion ----------
if (ROLLE !== "mitarbeiter") { await page.getByText("Disposition", { exact: true }).first().click().catch(() => {}); await page.waitForTimeout(300); }
await page.fill("input[type=email]", konto.email);
await page.fill("input[type=password]", PASSWORT);
const sZeit0 = await seitenZeit();
if (arg("abdeckung")) { await cdp.send("Profiler.enable"); await cdp.send("Profiler.startPreciseCoverage", { callCount: false, detailed: false }); }
if (arg("profil")) { await cdp.send("Profiler.enable"); await cdp.send("Profiler.setSamplingInterval", { interval: 1000 }); await cdp.send("Profiler.start"); }
const t0 = T(); const t0Wand = Date.now();   // START-RPC
await page.evaluate(() => document.querySelector("form button[type=submit]").click());
let menue = null;
const bisMenue = T() + 240000;
while (T() < bisMenue) {
  const s = await page.evaluate(() => ({ boot: !!document.querySelector(".boot"), nav: !!document.querySelector("nav.side-nav, .ma-nav, nav") })).catch(() => null);
  if (s && !s.boot && s.nav && !(await page.locator("input[type=password]").count())) { menue = T(); break; }
  await new Promise((r) => setTimeout(r, 50));
}
const tRuhe = flag("frueh") ? T() : await ruhe(3000); const tRuheWand = Date.now();   // VITESSE 4 : --frueh = les écrans s'ouvrent dès le menu (pendant la vague de démarrage) ; START-RPC : tRuheWand
// --profil <fichier> : profil CPU de la connexion au calme, temps PROPRE par fichier source (sourcemaps du build --sourcemap)
if (arg("profil")) { const { profile } = await cdp.send("Profiler.stop"); await profilAuswerten(profile, arg("profil"), arg("profil-roh")); }
const bis = fenster(t0, menue ?? T());
aus.start = { menue_ms: menue ? Math.round(menue - t0) : null, ruhe_ms: Math.round(tRuhe - t0),
  js_kb_bis_menue: kb(bis.filter(istJs)), js_n_bis_menue: bis.filter(istJs).length, req_n_bis_menue: bis.length,
  js_kb_bis_ruhe: kb(fenster(t0, tRuhe).filter(istJs)), req_n_bis_ruhe: fenster(t0, tRuhe).length,
  lange: await lange(sZeit0) };
aus.start.rpc = RPC_LOG.filter((x) => x.ms >= t0Wand && x.ms <= tRuheWand).map((x) => ({ ...x, ms: x.ms - t0Wand }));   // START-RPC : les RPC du démarrage (connexion → calme), statut et code
{ // fin de la vague de démarrage : le dernier départ de requête avant le premier trou de 5 s (après le menu) — ne dépend
  // pas d'une requête lente restée ouverte (une relecture périodique de 30 s, sous Fast 3G, ne se termine pas toujours)
  const starts = [...netz.values()].map((x) => x.s).filter((x) => x >= (menue ?? t0)).sort((a, b) => a - b);
  let ende = menue ?? t0; for (const x of starts) { if (x - ende > 5000) break; ende = x; }
  aus.start.welle_ende_ms = Math.round(ende - t0);
  aus.start.req_n_welle = fenster(t0, ende).length; aus.start.js_kb_welle = kb(fenster(t0, ende).filter(istJs));
  aus.start.js_liste = fenster(tNav, ende).filter(istJs).sort((a, b) => a.s - b.s).map((x) => `${Math.round(x.s - t0)} ${Math.round(x.b / 1024)}k ${x.init || "?"} ${new URL(x.url).pathname.replace("/assets/", "")}${flag("stapel") && x.stk && x.stk.length ? " ⟵ " + x.stk.slice(0, 6).join(" ⟵ ") : ""}`); }
{ // les requêtes Supabase du démarrage, par nom (table, rpc, clé app_state) : relectures en double, minuteries
  const n = {}; for (const x of fenster(t0, tRuhe)) if (x.url.startsWith(SUPA)) { const u = new URL(x.url); const k = (u.pathname.replace(/^\/(rest|auth|storage|functions)\/v1\//, "") + (/key=eq\.([^&]+)/.exec(u.search) ? "[" + decodeURIComponent(/key=eq\.([^&]+)/.exec(u.search)[1]) + "]" : "")).slice(0, 80); n[k] = (n[k] || 0) + 1; }
  aus.start.supabase_n = Object.values(n).reduce((a, b) => a + b, 0);
  aus.start.supabase_doppelt = Object.entries(n).filter(([, c]) => c > 1).sort((a, b) => b[1] - a[1]).slice(0, 25).map(([k, c]) => c + "× " + k);
  aus.start.supabase_alle = Object.keys(n).sort();
  aus.start.supabase_detail = fenster(t0, tRuhe).filter((x) => x.url.startsWith(SUPA) && x.m !== "OPTIONS").sort((a, b) => a.s - b.s).map((x) => ({ ms: Math.round(x.s - t0), m: x.m, p: decodeURIComponent(new URL(x.url).pathname + new URL(x.url).search).slice(0, 200), body: x.body, stk: x.stk })); }

// --abdeckung <fichier> : le code chargé jusqu'au calme et JAMAIS exécuté, par fichier source (sourcemaps du build --sourcemap).
// Une fonction jamais appelée = ses octets « morts au démarrage » ; le corps du module (niveau supérieur) compte comme exécuté.
if (arg("abdeckung")) {
  const { result } = await cdp.send("Profiler.takePreciseCoverage");
  await cdp.send("Profiler.stopPreciseCoverage");
  const { SourceMapConsumer } = await import("source-map-js");
  const proDatei = new Map();   // source → { tot, tot_tote }
  for (const sc of result) {
    if (!sc.url.startsWith(APP) || !/\.js$/.test(sc.url)) continue;
    const datei = path.join(DIST, new URL(sc.url).pathname); const karteF = datei + ".map";
    if (!fs.existsSync(karteF)) continue;
    const text = fs.readFileSync(datei, "utf8"); const k = new SourceMapConsumer(JSON.parse(fs.readFileSync(karteF, "utf8")));
    const zeilenAnfang = [0]; for (let i = 0; i < text.length; i++) if (text.charCodeAt(i) === 10) zeilenAnfang.push(i + 1);
    const pos = (off) => { let lo = 0, hi = zeilenAnfang.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (zeilenAnfang[m] <= off) lo = m; else hi = m - 1; } return { line: lo + 1, column: off - zeilenAnfang[lo] }; };
    const quelleVon = (off) => { const o = k.originalPositionFor(pos(off)); return o && o.source ? o.source.replace(/^(\.\.\/)+/, "").replace(/^.*node_modules\//, "node_modules/") : null; };
    // octets par source : échantillonnage tous les 64 octets du fichier (attribution), morts = dans une fonction de count 0
    const tot = new Uint8Array(text.length);   // 1 = mort
    const fns = sc.functions.filter((f) => f.ranges[0].count === 0).map((f) => f.ranges[0]);
    for (const r of fns) tot.fill(1, r.startOffset, r.endOffset);
    for (let off = 0; off < text.length; off += 64) { const q = quelleVon(off); if (!q) continue; const e = proDatei.get(q) || { tot: 0, tote: 0 }; e.tot += 64; if (tot[off]) e.tote += 64; proDatei.set(q, e); }
  }
  const FAM = { "jumeau": /zwilling|Zwilling/, "v2": /modules\/v2\//, "planspiel": /planspiel/i, "vernetzung": /vernetzung/, "autopilot": /autopilot/i, "signale": /signale1216/ };
  const fam = {}; for (const [q, e] of proDatei) { const f = Object.keys(FAM).find((x) => FAM[x].test(q)) || (/^node_modules/.test(q) ? "node_modules" : "reste de l'app"); const z = fam[f] || (fam[f] = { geladen_kb: 0, tot_kb: 0 }); z.geladen_kb += e.tot / 1024; z.tot_kb += e.tote / 1024; }
  fs.writeFileSync(arg("abdeckung"), JSON.stringify({ familien: Object.fromEntries(Object.entries(fam).map(([k, v]) => [k, { geladen_kb: Math.round(v.geladen_kb), nie_ausgefuehrt_kb: Math.round(v.tot_kb) }])),
    dateien: [...proDatei.entries()].filter(([q]) => Object.values(FAM).some((re) => re.test(q))).sort((a, b) => b[1].tote - a[1].tote).slice(0, 120)
      .map(([q, e]) => `${Math.round(e.tote / 1024)}/${Math.round(e.tot / 1024)} Ko nie ausgeführt  ${q}`) }, null, 1));
}
// ---------- ③ écrans ----------
const NAV = "nav button, nav a, .side-nav button, .side-nav a, [role=tab], .ma-nav button";
const punkte = () => page.evaluate((sel) => [...document.querySelectorAll(sel)].map((x) => (x.innerText || x.getAttribute("aria-label") || "").trim().split("\n")[0]).filter(Boolean), NAV);
if (flag("erkunden")) { console.log(JSON.stringify((await punkte()).filter((t) => t.length > 2))); console.log("VIEWS " + JSON.stringify(await page.evaluate(() => [...new Set([...document.querySelectorAll("[data-view]")].map((x) => x.dataset.view))]))); }
aus.schirme = [];
for (const name of String(arg("schirme", "")).split("|").filter(Boolean)) {
  // VITESSE 4 : chaque étape « clic@<css> » ; avec <css>, l'étape est prête quand <css> est visible (temps depuis SON clic),
  // sans attendre le calme du réseau (jamais atteint sous Fast 3G). bereit_ms = la dernière étape ; schritte = toutes.
  const stufen = name.split(">").map((x) => { const i = x.lastIndexOf("@"); return i > 0 ? { t: x.slice(0, i), sel: x.slice(i + 1) } : { t: x, sel: null }; });
  const bereitSel = stufen[stufen.length - 1].sel; const label = stufen[0].t; const weiter = stufen.slice(1);
  const sZ = await seitenZeit(); const tk = T();
  const klick = async (t) => page.evaluate(({ sel, t }) => { const pm = /^(view|anker|geste):(.+)$/.exec(t.trim());   // view:<id> = [data-view], anker:<x> = [data-anker], geste:<x> = [data-geste]
    if (pm) { const el = document.querySelector(`[data-${pm[1]}="${pm[2]}"]`); if (el) { (el.querySelector("button, summary") && pm[1] === "anker" ? el.querySelector("button, summary") : el).click(); return true; } return false; }
    const z = t.trim().toLowerCase(); const norm = (x) => (x.innerText || x.getAttribute("aria-label") || "").trim().split("\n")[0].replace(/[›»]/g, "").trim().toLowerCase();
    const el = [...document.querySelectorAll(sel)].find((x) => norm(x) === z) || [...document.querySelectorAll("button, a, [role=tab]")].find((x) => norm(x) === z);
    if (el) { el.click(); return true; } return false; }, { sel: NAV, t });
  const warte = async (sel, t0s) => { try { await page.locator(sel).first().waitFor({ state: "visible", timeout: Number(arg("warte-max", "60000")) }); return Math.round(T() - t0s); } catch { return null; } };
  const schritte = []; let bereitMs = null;
  let tS = T(); let ok = await klick(label);
  if (stufen[0].sel) { bereitMs = await warte(stufen[0].sel, tS); schritte.push({ t: label, ms: bereitMs }); }
  for (const w of weiter) {
    if (/^pause:\d+$/.test(w.t)) { await page.waitForTimeout(Number(w.t.slice(6))); continue; }
    if (/^hover:/.test(w.t)) { tS = T(); try { await page.hover(`[data-geste="${w.t.slice(6)}"]`, { timeout: 10000 }); } catch { ok = false; } continue; }   // VITESSE 4 : « hover:<geste> » = la souris passe sur le bouton (pointerover) avant le clic   // VITESSE 4 : « pause:<ms> » = la personne lit l'écran avant le clic suivant
    if (!stufen[stufen.indexOf(w) - 1].sel && !/^(pause|hover):/.test(stufen[stufen.indexOf(w) - 1].t)) { await page.waitForTimeout(300); await ruhe(1500, 60000); }
    const SP = arg("schirm-profil") && w === weiter[weiter.length - 1]; if (SP && arg("schirm-trace")) { globalThis.__EV = []; cdp.on("Tracing.dataCollected", (d) => { for (const e of d.value) globalThis.__EV.push(e); }); await cdp.send("Tracing.start", { categories: "devtools.timeline,disabled-by-default-devtools.timeline,v8.execute,blink.user_timing", transferMode: "ReportEvents" }); globalThis.__T0 = Date.now(); }
    if (SP) { await cdp.send("Profiler.enable"); await cdp.send("Profiler.setSamplingInterval", { interval: 1000 }); await cdp.send("Profiler.start"); }
    if (w.t !== "-") { tS = T(); ok = ok && await klick(w.t); }   // « -@<css> » : pas de clic, on attend <css> depuis l'étape précédente
    if (w.sel) { bereitMs = await warte(w.sel, tS); schritte.push({ t: w.t, ms: bereitMs }); }
    if (w === weiter[weiter.length - 1]) { await page.waitForTimeout(4000); const g = await page.evaluate(() => { const m = performance.getEntriesByName("pl-stadt-gemalt-1219")[0]; return m && window.__klickT != null ? Math.round(m.startTime - window.__klickT) : null; }); schritte.push({ t: "gemalt-1219", ms: g }); schritte.push({ t: "svg-frame", ms: await page.evaluate(() => (window.__svgT != null && window.__klickT != null ? Math.round(window.__svgT - window.__klickT) : null)) }); }
    if (SP) { if (arg("profil-nach")) await page.waitForTimeout(Number(arg("profil-nach"))); const { profile } = await cdp.send("Profiler.stop"); await profilAuswerten(profile, arg("schirm-profil"), arg("schirm-profil-roh"));  if (arg("schirm-trace")) { const fertig = new Promise((r) => cdp.once("Tracing.tracingComplete", r)); await cdp.send("Tracing.end"); await fertig; fs.writeFileSync(arg("schirm-trace"), JSON.stringify(globalThis.__EV)); } }
  }
  let te = flag("frueh") ? T() : await ruhe(2000, 90000);   // VITESSE 4 : --frueh, pas d'attente du calme après l'écran
  // rendu : jusqu'à 1 s sans mutation du DOM (horloge de la page), au plus 60 s
  if (!flag("frueh")) for (let i = 0; i < 600; i++) { const m = await page.evaluate(() => [window.__mut, performance.now()]); if (m[1] - m[0] > 1000) break; await new Promise((r) => setTimeout(r, 100)); }
  const mutMs = Math.round((await page.evaluate(() => window.__mut)) - sZ);
  const l = fenster(tk, te);
  const h = await page.evaluate(() => ((document.querySelector("main h1, main h2, h1, h2") || {}).innerText || "").slice(0, 60)).catch(() => "");
  const nn = {}; for (const x of l) if (x.url.startsWith(SUPA)) { const u = new URL(x.url); const k = (u.pathname.replace(/^\/(rest|auth|storage|functions)\/v1\//, "") + (/key=eq\.([^&]+)/.exec(u.search) ? "[" + decodeURIComponent(/key=eq\.([^&]+)/.exec(u.search)[1]) + "]" : "")).slice(0, 80); nn[k] = (nn[k] || 0) + 1; }
  aus.schirme.push({ bereit_ms: bereitMs, bereit_sel: bereitSel, schritte, detail: flag("detail") ? fenster(tk, te).filter((x) => istJs(x) || x.url.startsWith(SUPA)).filter((x) => x.m !== "OPTIONS").sort((a, b) => a.s - b.s).map((x) => `${Math.round(x.s - tk)}→${x.e < 0 ? "offen" : Math.round(x.e - tk)} ${Math.round(x.b / 1024)}k ${istJs(x) ? new URL(x.url).pathname.replace("/assets/", "") : decodeURIComponent(new URL(x.url).pathname.replace("/rest/v1/", "") + (/key=eq\.([^&]+)/.exec(new URL(x.url).search) ? "[" + /key=eq\.([^&]+)/.exec(new URL(x.url).search)[1] + "]" : ""))}`) : undefined, supabase_top: Object.entries(nn).sort((a, b) => b[1] - a[1]).slice(0, 30).map(([k, c]) => c + "× " + k), schirm: name, gefunden: ok, ms: Math.max(Math.round(te - tk), mutMs), netz_ms: Math.max(0, Math.round(te - tk)), js_kb: kb(l.filter(istJs)), js_n: l.filter(istJs).length, req_n: l.length, lange: await lange(sZ), titel: h });
  if (!ok) aus.schirme[aus.schirme.length - 1].menu = await punkte();
  if (flag("erkunden")) console.log(name, JSON.stringify(await page.evaluate(() => ({ anker: [...new Set([...document.querySelectorAll("main [data-anker]")].map((x) => x.dataset.anker))].filter((a) => !/^(menue|nav\.|schale|mobbar)/.test(a)).slice(0, 60), geste: [...new Set([...document.querySelectorAll("main [data-geste]")].map((x) => x.dataset.geste))].slice(0, 40) }))));
}
aus.offen_am_ende = [...netz.values()].filter((x) => x.e < 0).map((x) => `${Math.round(x.s - t0)} ${x.typ} ${x.url.slice(0, 110)}`).slice(0, 12);
aus.fremd_abgewiesen = [...netz.values()].filter((x) => x.fehl && !x.url.startsWith(APP) && !x.url.startsWith(SUPA)).length;
await browser.close(); statisch.close(); supa.close();
aus.beob = BEOB; if (arg("json")) fs.writeFileSync(arg("json"), JSON.stringify(aus, null, 1));
// --protokoll <fichier> : chaque requête Supabase (ms depuis la connexion, méthode, chemin, clé, début du corps)
if (arg("protokoll")) fs.writeFileSync(arg("protokoll"), [...netz.values()].filter((x) => x.url.startsWith(SUPA)).sort((a, b) => a.s - b.s)
  .map((x) => { const u = new URL(x.url); return `${Math.round(x.s - t0)}\t${x.m}\t${u.pathname.replace(/^\/(rest|auth)\/v1\//, "")}\t${decodeURIComponent(u.search).slice(0, 140)}\t${x.body}`; }).join("\n") + "\n");
console.log(JSON.stringify(aus, null, 1));
process.exit(0);
