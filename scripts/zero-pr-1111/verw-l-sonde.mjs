#!/usr/bin/env node
// ============================================================
//  PROFILS-1111 · verw-l · SONDE DE LENTEUR, ÉCRAN PAR ÉCRAN (11.11.2026).
//  Poste n°48 (M2.p-verw-l) : Verwaltung / Lagerist (material) / Fuhrpark (+ Kraftstoff).
//  OUTIL DE MESURE, PAS DE CODE D'APP. Même monde et même double PostgREST que la
//  maison (scripts/r33/boot-bank : PGlite + toutes les migrations + seed, un compte
//  par rôle), l'app BÂTIE (vite build), Chromium, tout le réseau hors 127.0.0.1 coupé.
//
//  Par écran (bouton du menu `nav.side-nav button[data-view=<id>]`), par passage :
//    oeffnen  : ms jusqu'au contenu (bouton .on, plus de « Lädt … »), ms jusqu'au calme
//               (400 ms sans requête), requêtes Supabase (n, octets bruts, octets gz),
//               chunks statiques chargés POUR cet écran (noms, Ko gz, Ko bruts),
//               commits React (hook DevTools, marche sur le build de prod),
//               tâches longues > 50 ms (n, somme, max), nœuds DOM, script ms (CDP).
//    tippen   : UNE frappe (« a ») dans le premier champ de filtre / recherche de l'écran :
//               commits React, requêtes, tâches longues, plus long évènement (Event Timing).
//    liste    : lignes rendues (tr, li, cartes), images (n, pleines = naturel > 2× affiché,
//               data: en ligne), présence d'une pagination (« Mehr », « Weitere », .pager).
//    onglets  : chaque onglet interne (.seg2 button, [role=tab]) : mêmes mesures qu'oeffnen.
//    warm     : sortir vers « lage » puis rouvrir (chunk et cache déjà là).
//
//  COMMANDE DE RÉFÉRENCE (« avant » et « après » se comparent sur celle-ci) :
//    node scripts/profils-1111/verw-l-sonde.mjs --rollen verwaltung,material,fuhrpark,kraftstoff \
//      --geraete 390,820,1440 --laeufe 5 --saat 400 --dist <build> --json docs/PROFILS-1111/mesures/verw-l-<train>.json
//    390 = téléphone du Lagerist : CPU ×4 (CDP Emulation.setCPUThrottlingRate) ; 820 et 1440 sans ralenti.
//    Ligne modélisée comme la maison : RTT 150 ms, 1,5 Mo/s partagés, 6 connexions (--leitung aus pour la couper).
//    --saat N : N lignes INVENTÉES par liste longue (inventaire, mouvements, pleins, véhicules, photos).
//  Sortie 0 = mesuré ; 2 = banc cassé. DONNÉES INVENTÉES (« Bank … »), aucun nom de personne.
// ============================================================
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import zlib from "node:zlib";
import { execSync } from "node:child_process";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../r33/boot-bank/welt.mjs";
import { PgRest } from "../r33/boot-bank/pgrest.mjs";
import { saeen } from "./verw-l-saat.mjs";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const ROLLEN = String(arg("rollen", "verwaltung,material,fuhrpark,kraftstoff")).split(",");
const GERAETE = String(arg("geraete", "390,820,1440")).split(",");
const LAEUFE = Number(arg("laeufe", 5));
const SAAT = Number(arg("saat", 400));
const LEITUNG = arg("leitung", "an") !== "aus";
const RTT = LEITUNG ? Number(arg("rtt", 150)) : 0;
const BW = Number(arg("bw", 1.5e6));
const VERB = Number(arg("verbindungen", 6));
const NUR = String(arg("ansichten", "")).split(",").filter(Boolean);
const OHNE_TABS = process.argv.includes("--ohne-onglets");
const ROOT = process.cwd();
const DIST = path.resolve(arg("dist", path.join(process.env.BANK_TMP || "/tmp", "josan-verw-l-dist")));
const FAKE = "https://bank.supabase.co";
const HOST = "bank.staging.localhost";
const CHROME = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && fs.existsSync(p));
const GERAET = {
  390: { viewport: { width: 390, height: 844 }, cpu: Number(arg("cpu", 4)), mobil: true },
  820: { viewport: { width: 820, height: 1180 }, cpu: 1 },
  1440: { viewport: { width: 1440, height: 900 }, cpu: 1 },
};
/** Les écrans du poste, par rôle (src/lib/roles.js DISPO_ALLOW ; « lage » = accueil). */
export const ANSICHTEN = {
  verwaltung: ["lage", "dokumente", "schulungen", "urlaubverw", "bestaetigungen", "kosten", "psakleidung", "medizinisch", "stamm", "antr", "abwesenheiten", "unterkunft", "fzversicherung", "fzkosten", "datencenter", "dokumentation"],
  material: ["lage", "material", "matverfolgung", "datencenter", "dokumentation"],
  fuhrpark: ["lage", "fzliste", "fzzuord", "fzprotokoll", "fzpostfach", "fzfuehrerschein", "fzadac", "fzwartung", "fzereignis", "fzfahrten", "fzversicherung", "fzkosten", "fahrgemeinschaft"],
  kraftstoff: ["lage", "fuel"],
};

try {
  if (process.argv.includes("--neu-bauen") || !fs.existsSync(path.join(DIST, "index.html"))) {
    console.error("vite build → " + DIST);
    execSync(`node node_modules/vite/bin/vite.js build --outDir ${JSON.stringify(DIST)} --emptyOutDir`, { stdio: ["ignore", "ignore", "inherit"],
      env: { ...process.env, VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank", VITE_MA_SCHLANK: "aus" } });
  }
} catch (e) { console.error("BANC CASSÉ (build): " + e.message); process.exit(2); }

const warten = (ms) => new Promise((r) => setTimeout(r, ms));
const aktiv = new Set(); let takt = null;
function ticken() { let vorher = performance.now();
  takt = setInterval(() => { const jetzt = performance.now(); const dt = (jetzt - vorher) / 1000; vorher = jetzt;
    if (!aktiv.size) { clearInterval(takt); takt = null; return; }
    const je = (BW * dt) / aktiv.size;
    for (const t of [...aktiv]) { t.rest -= je; if (t.rest <= 0) { aktiv.delete(t); t.fertig(); } } }, 5); }
async function uebertragen(bytes) { if (!LEITUNG) return; await warten(RTT);
  await new Promise((fertig) => { aktiv.add({ rest: bytes, fertig }); if (!takt) ticken(); }); }

const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".pdf": "application/pdf", ".wasm": "application/wasm" };
const GZ = new Map(); let statisch = []; let t0 = 0; let gesehen = new Set(); let cacheN = 0;
const server = http.createServer(async (req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let f = path.join(DIST, p);
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  if (!GZ.has(f)) { const roh = fs.readFileSync(f); GZ.set(f, { roh: roh.length, gz: zlib.gzipSync(roh, { level: 6 }) }); }
  const { roh, gz } = GZ.get(f);
  const s = performance.now() - t0;
  // LE CACHE DE LA PROD, ÉMULÉ. Playwright coupe le cache HTTP dès qu'une route est posée ; en prod /assets/* est
  // immuable (public/_headers:99-100). Un fichier d'/assets/ déjà servi dans CE passage est donc rendu tout de suite,
  // sans ligne, et compté à part (cache_n) — sinon le préchargement au repos (lib/faulVorladen.js, 8 s après le profil)
  // « re-télécharge » 8 Mo et salit l'écran ouvert à ce moment-là. Artefact de banc, pas une faute de l'app.
  if (/^\/assets\//.test(p) && gesehen.has(f)) { cacheN++; res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream", "content-encoding": "gzip" }); return res.end(gz); }
  gesehen.add(f);
  await uebertragen(gz.length);
  statisch.push({ k: path.relative(DIST, f), s: Math.round(s), e: Math.round(performance.now() - t0), b: gz.length, roh });
  // Comme la prod (public/_headers:99-100) : /assets/* immuable ; le reste revalidé. Sans cela, le préchargement
  // au repos (lib/faulVorladen.js) re-télécharge 7 Mo de chunks déjà chargés : un artefact de banc, pas une faute.
  res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream", "content-encoding": "gzip", "cache-control": /^\/assets\//.test(p) ? "public, max-age=31536000, immutable" : "no-store" });
  res.end(gz);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const PORT = server.address().port;
const APP = `http://${HOST}:${PORT}/`;

let db; let saat = {};
try { ({ db } = await weltBauen({ ma: Number(arg("ma", 66)), log: (s) => console.error("[welt] " + s) }));
  if (SAAT > 0) { saat = await saeen(db, SAAT, { jahre: Number(arg("jahre", 0)), masterId: (KONTEN.find((k) => k.drole === "master") || {}).id }); console.error("[saat] " + JSON.stringify(saat)); } }
catch (e) { console.error("BANC CASSÉ (welt): " + e.message); process.exit(2); }
const nutzer = new Map(KONTEN.map((k) => [k.email, k]));

class Netz { constructor() { this.frei = VERB; this.warte = []; }
  async slot() { if (this.frei > 0) { this.frei--; return; } await new Promise((r) => this.warte.push(r)); }
  los() { const n = this.warte.shift(); if (n) n(); else this.frei++; } }

function zustand() {
  const nav = document.querySelector("nav.side-nav, .ma-nav, nav.tabbar");
  const txt = (document.body && document.body.innerText) || "";
  return { nav: !!nav, boot: !!document.querySelector(".boot"), maske: !!document.querySelector("input[type=email]"),
    laedt: /Lädt …|Lade …|wird geladen/i.test(txt.replace(/⚠ STAGING · TEST/g, "")) };
}

const LAEDT = `!/Lädt …|Lade …|wird geladen/i.test((document.querySelector(".content") || document.body).innerText || "") && !document.querySelector('.content [aria-busy="true"]')`;

async function lauf(drole, geraet, browser) {
  const konto = KONTEN.find((k) => k.drole === drole);
  if (!konto) throw new Error("rôle inconnu: " + drole);
  const g = GERAET[geraet];
  const rest = new PgRest(db, nutzer);
  const ctx = await browser.newContext({ viewport: g.viewport, isMobile: !!g.mobil, hasTouch: !!g.mobil, serviceWorkers: "block", locale: "de-DE", timezoneId: "Europe/Berlin" });
  const page = await ctx.newPage();
  await page.addInitScript(() => {
    window.__lt = []; window.__commits = 0; window.__ev = [];
    try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lt.push([Math.round(e.startTime), Math.round(e.duration)]); }).observe({ type: "longtask", buffered: true }); } catch { /* pas de longtask */ }
    try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__ev.push(Math.round(e.duration)); }).observe({ type: "event", durationThreshold: 16, buffered: false }); } catch { /* pas d'Event Timing */ }
    // Les commits React : le build de prod appelle le hook DevTools s'il existe avant React.
    window.__REACT_DEVTOOLS_GLOBAL_HOOK__ = { isDisabled: false, supportsFiber: true, renderers: new Map(), inject() { return 1; },
      onCommitFiberRoot() { window.__commits++; }, onCommitFiberUnmount() {}, onPostCommitFiberRoot() {}, onScheduleFiberRoot() {}, checkDCE() {} };
  });
  const cdp = await ctx.newCDPSession(page);
  await cdp.send("Performance.enable");
  if (g.cpu > 1) await cdp.send("Emulation.setCPUThrottlingRate", { rate: g.cpu });
  const netz = new Netz(); const reqs = []; const fremd = []; const ersatz = { n: 0 };
  await ctx.routeWebSocket(/.*/, (ws) => { ws.onMessage((roh) => { let m; try { m = JSON.parse(String(roh)); } catch { return; }
    const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
    const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
    if (event === "phx_join") antwort({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) });
    else if (event === "heartbeat" || event === "access_token" || event === "phx_leave") antwort({}); }); });
  await ctx.route("**/*", async (route) => {
    const r = route.request(); const url = r.url();
    if (url.startsWith(`http://${HOST}:${PORT}`)) return route.continue();
    if (url.startsWith("data:") || url.startsWith("blob:")) return route.continue();
    if (!url.startsWith(FAKE)) { fremd.push(url.slice(0, 100)); return route.abort(); }   // tout le reste du réseau : coupé
    const s = performance.now() - t0;
    await netz.slot();
    let antwort;
    try { antwort = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); }
    catch (e) { antwort = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
    // Trou du double (pgrest.mjs ne sait pas `daten->>feld` dans select) : la corbeille du monde est vide, on rend []
    // au lieu d'un 400 — sinon l'écran Verwaltung › Dokumente rejoue 3 fois la lecture (≈ 3,4 s d'artefact).
    if (antwort.status === 400 && r.method() === "GET" && /\/rest\/v1\/papierkorb\?/.test(url) && /->>/.test(decodeURIComponent(url))) { antwort = { status: 200, body: "[]" }; ersatz.n++; }
    const bytes = Buffer.byteLength(antwort.body || "");
    const gz = bytes > 1024 ? Math.max(zlib.gzipSync(antwort.body).length, Math.round(bytes / 5)) : bytes;
    await uebertragen(gz + Buffer.byteLength(r.postData() || ""));
    netz.los();
    const u = new URL(url);
    const k = decodeURIComponent((/key=(?:eq|in|like)\.([^&]+)/.exec(u.search) || [])[1] || u.pathname.replace(/^\/(rest|auth|storage)\/v1\//, ""));
    let bodyKey = "";
    try { const b = JSON.parse(r.postData() || "null"); const z = Array.isArray(b) ? b[0] : b; bodyKey = z ? String(z.key || z.p_key || (Array.isArray(z.p_keys) ? z.p_keys.slice(0, 3).join("+") + (z.p_keys.length > 3 ? "+…" + z.p_keys.length : "") : "")) : ""; } catch { /* pas de JSON */ }
    reqs.push({ k: (bodyKey ? k + "[" + bodyKey + "]" : k).slice(0, 110), sel: u.searchParams.get("select") || "", m: r.method(), s: Math.round(s), e: Math.round(performance.now() - t0), b: gz, roh: bytes, st: antwort.status });
    return route.fulfill({ status: antwort.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(antwort.headers || {}) }, body: antwort.body });
  });
  statisch = []; gesehen = new Set(); cacheN = 0; t0 = performance.now();
  await page.goto(APP, { waitUntil: "commit" });
  await page.waitForSelector("input[type=email]", { timeout: 120000 });
  await page.getByText("Disposition", { exact: true }).first().click().catch(() => {});
  await page.fill("input[type=email]", konto.email);
  await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  const klick = Math.round(performance.now() - t0);
  const ev = { klick };
  const ende = performance.now() + 120000;
  while (performance.now() < ende) {
    const z = await page.evaluate(zustand).catch(() => null);
    if (z && !z.maske && !z.boot && z.nav && !z.laedt) { ev.bedienbar = Math.round(performance.now() - t0); break; }
    await warten(25);
  }
  const zaehler = () => reqs.length + statisch.length;
  const ruhig = async (bis = 20000, still = 400) => { const e2 = performance.now() + bis; let n = -1; let seit = performance.now();
    while (performance.now() < e2) { const m = zaehler(); if (m !== n) { n = m; seit = performance.now(); } else if (performance.now() - seit > still) return true; await warten(25); } return false; };
  const metrik = async () => { const { metrics } = await cdp.send("Performance.getMetrics"); return Object.fromEntries(metrics.map((m) => [m.name, m.value])); };
  const aus = { rolle: drole, geraet, login_bis_bedienbar: ev.bedienbar != null ? ev.bedienbar - klick : null, ansichten: {} };
  if (ev.bedienbar == null) { await ctx.close(); return aus; }
  await ruhig(15000, 800);
  // Démarrage : ce qui est chargé avant le premier écran (le « pour rien » se lit ici).
  aus.start = { statisch_n: statisch.length, statisch_kb_gz: Math.round(statisch.reduce((a, x) => a + x.b, 0) / 1024), statisch_kb_roh: Math.round(statisch.reduce((a, x) => a + x.roh, 0) / 1024),
    chunks: statisch.filter((x) => /\.js$/.test(x.k)).map((x) => `${x.k.replace(/^assets\//, "")}:${Math.round(x.roh / 1024)}`),
    // avant « utilisable » (le démarrage vrai) / après (travail de fond : planFolger, préchargement au repos à 8 s)
    vor_bedienbar_n: statisch.filter((x) => x.s <= ev.bedienbar).length, vor_bedienbar_kb_gz: Math.round(statisch.filter((x) => x.s <= ev.bedienbar).reduce((a, x) => a + x.b, 0) / 1024), vor_bedienbar_kb_roh: Math.round(statisch.filter((x) => x.s <= ev.bedienbar).reduce((a, x) => a + x.roh, 0) / 1024),
chunks_vor_bedienbar: statisch.filter((x) => x.s <= ev.bedienbar && /\.js$/.test(x.k)).map((x) => `${x.k.replace(/^assets\//, "")}:${Math.round(x.roh / 1024)}`),
    chunks_nach_bedienbar: statisch.filter((x) => x.s > ev.bedienbar && /\.js$/.test(x.k)).map((x) => `${x.k.replace(/^assets\//, "")}:${Math.round(x.roh / 1024)}@${x.s - ev.bedienbar}ms`),
    req_vor_bedienbar_n: reqs.filter((x) => x.s <= ev.bedienbar).length, req_vor_bedienbar_kb_roh: Math.round(reqs.filter((x) => x.s <= ev.bedienbar).reduce((a, x) => a + x.roh, 0) / 1024),
    req_n: reqs.length, req_kb_roh: Math.round(reqs.reduce((a, x) => a + x.roh, 0) / 1024), req_kb_gz: Math.round(reqs.reduce((a, x) => a + x.b, 0) / 1024),
    req_top: [...reqs].sort((a, b) => b.roh - a.roh).slice(0, 8).map((x) => `${x.m} ${x.k} ${Math.round(x.roh / 1024)}KB`),
    commits: await page.evaluate(() => window.__commits), lt_n: (await page.evaluate(() => window.__lt)).length,
    lt_summe: (await page.evaluate(() => window.__lt)).reduce((a, [, d]) => a + d, 0), lt_max: Math.max(0, ...(await page.evaluate(() => window.__lt)).map(([, d]) => d)),
    fehler: reqs.filter((x) => x.st >= 400).map((x) => `${x.st} ${x.m} ${x.k}`).slice(0, 10) };

  /** Une action : klick (dans la page) puis `fertig` (expression JS). */
  const aktion = async (klickFn, fertig, a) => {
    const r0 = reqs.length; const s0 = statisch.length;
    const [lt0, c0] = await page.evaluate(() => { window.__ev = []; return [(window.__lt || []).length, window.__commits]; });
    const m0 = await metrik(); const tS = performance.now();
    const ok = await page.evaluate(klickFn, a);
    if (ok === false) return { fehlt: true };
    const da = fertig ? await page.waitForFunction(fertig, undefined, { timeout: 20000, polling: 16 }).then(() => true).catch(() => false) : true;
    const t = Math.round(performance.now() - tS);
    await ruhig();
    const tr = Math.round(performance.now() - tS - 400);
    const m1 = await metrik(); const neu = reqs.slice(r0); const st = statisch.slice(s0);
    const [lt, evs, c1] = await page.evaluate((i) => [(window.__lt || []).slice(i).map(([, d]) => d), window.__ev || [], window.__commits], lt0);
    return { ms: da ? t : null, ruhig: tr, req: neu.length, req_roh: neu.reduce((x, y) => x + y.roh, 0), req_gz: neu.reduce((x, y) => x + y.b, 0), schreib: neu.filter((x) => x.m !== "GET" && !/\/rpc\/.*lesen|rpc\/kv_/.test(x.k)).length,
      chunks_n: st.filter((x) => /\.js$/.test(x.k)).length, chunks_gz: st.reduce((x, y) => x + y.b, 0), chunks_roh: st.reduce((x, y) => x + y.roh, 0),
      commits: c1 - c0, lt_n: lt.length, lt_summe: lt.reduce((x, y) => x + y, 0), lt_max: Math.max(0, ...lt), ev_max: Math.max(0, ...evs),
      script_ms: Math.round((m1.ScriptDuration - m0.ScriptDuration) * 1000), layout_ms: Math.round((m1.LayoutDuration - m0.LayoutDuration) * 1000), knoten: m1.Nodes,
      keys: neu.map((x) => (x.m !== "GET" ? x.m + " " : "") + x.k + (x.sel ? " select=" + x.sel.slice(0, 40) : "") + " " + x.roh + "o " + (x.e - x.s) + "ms"), chunks: st.map((x) => `${x.k.replace(/^assets\//, "")}:${Math.round(x.roh / 1024)}`),
      fehler: neu.filter((x) => x.st >= 400).map((x) => `${x.st} ${x.m} ${x.k}`) };
  };
  const menue = (id) => { let b = document.querySelector(`nav.side-nav button[data-view="${id}"]`);
    if (!b) { for (const h of document.querySelectorAll("nav.side-nav .side-grp:not(.gopen) button.side-grp-h")) { h.click(); } return "gruppe"; }
    b.click(); return true; };
  const oeffnen = async (id) => {
    // menu replié (téléphone) : l'ouvrir d'abord, hors mesure
    await page.evaluate(() => { const b = document.querySelector('button[aria-controls="side-nav"][aria-expanded="false"]'); if (b && !document.querySelector("nav.side-nav button[data-view]")) b.click(); });
    for (let i = 0; i < 6 && !(await page.evaluate((x) => !!document.querySelector(`nav.side-nav button[data-view="${x}"]`), id)); i++) {
      await page.evaluate(() => { const h = [...document.querySelectorAll("nav.side-nav .side-grp:not(.gopen) button.side-grp-h")]; const n = (window.__grp = ((window.__grp ?? -1) + 1) % Math.max(1, h.length)); if (h[n]) h[n].click(); });
      await warten(120);
    }
    return aktion(menue, `document.querySelector('nav.side-nav button[data-view="${id}"].on, nav.side-nav button[data-view="${id}"][data-zentrale]') && (document.querySelector(".content") || {}).childElementCount > 0 && ${LAEDT}`, id);
  };
  /** Ce que l'écran rend : lignes, images, pagination. */
  const liste = () => page.evaluate(() => {
    const c = document.querySelector(".content") || document.body;
    const imgs = [...c.querySelectorAll("img")];
    const voll = imgs.filter((i) => i.naturalWidth && i.clientWidth && i.naturalWidth > 2 * i.clientWidth * (window.devicePixelRatio || 1));
    const dataImg = imgs.filter((i) => (i.currentSrc || i.src || "").startsWith("data:"));
    const gr = (sel) => c.querySelectorAll(sel).length;
    const txt = c.innerText || "";
    const hoch = Math.max(c.scrollHeight, document.documentElement.scrollHeight);
    return { tr: gr("tbody tr"), li: gr("li"), karten: gr(".card, .karte, [class*='-karte'], [class*='-card'], [class*='-zeile']"), knoten: c.querySelectorAll("*").length,
      img: imgs.length, img_voll: voll.length, img_data: dataImg.length, img_data_kb: Math.round(dataImg.reduce((a, i) => a + (i.currentSrc || i.src).length, 0) / 1024), img_lazy: imgs.filter((i) => i.loading === "lazy").length,
      pager: /Mehr anzeigen|Weitere (laden|anzeigen)|Alle anzeigen|Seite \d+ von|\d+ weitere/i.test(txt) || !!c.querySelector(".pager, [data-anker*='mehr'], [data-anker*='seite']"),
      hoehe_px: hoch, schirme: Math.round((hoch / window.innerHeight) * 10) / 10, eingaben: gr("input, select, textarea"), knoepfe: gr("button") };
  });
  /** Une frappe dans le premier champ de filtre / recherche visible de l'écran. */
  const tippen = async () => {
    const hat = await page.evaluate(() => { const c = document.querySelector(".content") || document.body;
      const i = [...c.querySelectorAll('input[type="search"], input.search, input.msearch, input[placeholder*="uch"], input[placeholder*="ilter"]')].find((x) => x.offsetParent && !x.disabled && !x.readOnly);
      if (!i) return null; i.setAttribute("data-verw-l", "1"); i.scrollIntoView({ block: "center" }); return i.placeholder || i.getAttribute("aria-label") || i.className; });
    if (!hat) return { fehlt: true };
    const feld = page.locator('[data-verw-l="1"]').first();
    await feld.focus().catch(() => {});
    await ruhig(3000, 300);
    const r = await aktion(() => true, null);
    void r;
    const r0 = reqs.length; const [lt0, c0] = await page.evaluate(() => { window.__ev = []; return [(window.__lt || []).length, window.__commits]; });
    const m0 = await metrik();
    await page.keyboard.type("a");
    await warten(700); await ruhig(5000, 400);
    const m1 = await metrik();
    const [lt, evs, c1] = await page.evaluate((i) => [(window.__lt || []).slice(i).map(([, d]) => d), window.__ev || [], window.__commits], lt0);
    const neu = reqs.slice(r0);
    await page.keyboard.press("Backspace"); await warten(300);
    await page.evaluate(() => { const i = document.querySelector('[data-verw-l="1"]'); if (i) i.removeAttribute("data-verw-l"); });
    return { feld: String(hat).slice(0, 50), commits: c1 - c0, req: neu.length, req_roh: neu.reduce((x, y) => x + y.roh, 0), lt_n: lt.length, lt_summe: lt.reduce((x, y) => x + y, 0), lt_max: Math.max(0, ...lt), ev_max: Math.max(0, ...evs),
      script_ms: Math.round((m1.ScriptDuration - m0.ScriptDuration) * 1000), layout_ms: Math.round((m1.LayoutDuration - m0.LayoutDuration) * 1000), keys: neu.map((x) => (x.m !== "GET" ? x.m + " " : "") + x.k) };
  };
  const tabs = () => page.evaluate(() => { const c = document.querySelector(".content") || document.body;
    return [...c.querySelectorAll('.seg2 button, [role="tab"], .tabs button, .seg button')].filter((b) => b.offsetParent && !b.disabled).map((b) => b.innerText.replace(/\s+\d+$/, "").trim()).filter(Boolean).slice(0, 12); });

  for (const id of (ANSICHTEN[drole] || []).filter((x) => !NUR.length || NUR.includes(x))) {
    const a = {};
    if (id === "lage") { a.oeffnen = { hinweis: "écran de départ : voir start" }; }
    else a.oeffnen = await oeffnen(id);
    if (a.oeffnen.fehlt) { aus.ansichten[id] = a; continue; }
    a.liste = await liste();
    a.tippen = await tippen();
    if (!OHNE_TABS && id !== "lage") {
      const namen = await tabs(); a.onglets = {};
      for (const n of namen) {
        const r = await aktion((t) => { const c = document.querySelector(".content") || document.body; const b = [...c.querySelectorAll('.seg2 button, [role="tab"], .tabs button, .seg button')].find((x) => x.offsetParent && x.innerText.replace(/\s+\d+$/, "").trim() === t); if (!b) return false; b.click(); return true; }, LAEDT, n);
        if (!r.fehlt) { r.liste = await liste(); a.onglets[n] = r; }
      }
    }
    if (id !== "lage") {
      const weg = await oeffnen("lage");
      if (!weg.fehlt) { a.warm = await oeffnen(id); delete a.warm.keys; }
    }
    aus.ansichten[id] = a;
  }
  // Recherche globale (loupe / Ctrl+K) : une frappe.
  aus.suche = await (async () => {
    const offen = await aktion(() => { const b = document.querySelector('[data-anker*="suche"][role="button"], button[data-anker*="suche"], button[aria-label*="uche"], .mainbar-tools button[title*="uch"]'); if (!b) return false; b.click(); return true; },
      `document.querySelector('input[type="search"]:focus, [role="dialog"] input, .suche input, input[data-anker*="suche"]')`);
    if (offen.fehlt || offen.ms == null) return { offen };
    const r0 = reqs.length; const [lt0, c0] = await page.evaluate(() => { window.__ev = []; return [(window.__lt || []).length, window.__commits]; });
    const m0 = await metrik();
    await page.keyboard.type("a"); await warten(700); await ruhig(5000, 400);
    const eins = { commits: (await page.evaluate(() => window.__commits)) - c0 };
    await page.keyboard.type("nk"); await warten(700); await ruhig(5000, 400);
    const m1 = await metrik();
    const [lt, evs, c1] = await page.evaluate((i) => [(window.__lt || []).slice(i).map(([, d]) => d), window.__ev || [], window.__commits], lt0);
    const neu = reqs.slice(r0);
    return { offen, tippen: { commits_1: eins.commits, commits_3: c1 - c0, req: neu.length, req_roh: neu.reduce((x, y) => x + y.roh, 0), lt_n: lt.length, lt_summe: lt.reduce((x, y) => x + y, 0), lt_max: Math.max(0, ...lt), ev_max: Math.max(0, ...evs),
      script_ms: Math.round((m1.ScriptDuration - m0.ScriptDuration) * 1000), keys: neu.map((x) => (x.m !== "GET" ? x.m + " " : "") + x.k).slice(0, 30), treffer: await page.evaluate(() => document.querySelectorAll('[role="dialog"] li, [role="dialog"] button, .suche li').length) } };
  })().catch((e) => ({ fehler: String(e).slice(0, 120) }));
  aus.cache_n = cacheN; aus.fremd = fremd.length; aus.doppel_ersatz = ersatz.n;
  await ctx.close();
  return aus;
}

/** Médiane et étendue (min–max) de chaque nombre ; le reste : valeur du premier passage. */
const median = (l) => { const s = l.filter((x) => x != null).sort((a, b) => a - b); return s.length ? s[Math.floor((s.length - 1) / 2)] : null; };
export function verdichten(laeufe) {
  const geh = (werte) => {
    const erst = werte.find((w) => w != null);
    if (erst == null) return null;
    if (typeof erst === "number") { const z = werte.filter((w) => typeof w === "number"); return { med: median(z), min: Math.min(...z), max: Math.max(...z) }; }
    if (Array.isArray(erst) || typeof erst !== "object") return erst;
    const aus = {}; for (const k of new Set(werte.flatMap((w) => (w && typeof w === "object" ? Object.keys(w) : [])))) aus[k] = geh(werte.map((w) => (w && typeof w === "object" ? w[k] : null)));
    return aus;
  };
  return geh(laeufe);
}

if (import.meta.url === new URL(process.argv[1], "file:").href || process.argv[1].endsWith("verw-l-sonde.mjs")) {
  const starten = () => chromium.launch({ ...(CHROME ? { executablePath: CHROME } : {}), args: ["--no-sandbox", "--disable-background-networking", "--disable-component-update", "--disable-sync", "--no-first-run", "--disable-default-apps", `--host-resolver-rules=MAP ${HOST} 127.0.0.1, EXCLUDE localhost`, "--proxy-server=direct://"] });
  let browser;
  try { browser = await starten(); }
  catch (e) { console.error("BANC CASSÉ (chromium): " + e.message); process.exit(2); }
  const ergebnis = { werkzeug: "scripts/profils-1111/verw-l-sonde.mjs", befehl: "TZ=UTC node " + process.argv.slice(1).map((x) => (x === arg("dist") ? "<build>" : x === arg("json") || x === arg("roh") ? path.basename(x) : path.isAbsolute(x) ? path.relative(ROOT, x) : x)).join(" "), ma: Number(arg("ma", 66)), jahre: Number(arg("jahre", 0)), echte_groesse: "inconnue (la prod ne se lit pas)", kopf: execSync("git rev-parse --short=10 HEAD").toString().trim(), laeufe: LAEUFE, saat: SAAT, saat_zahlen: saat,
    leitung: LEITUNG ? { rtt: RTT, bw: BW, verbindungen: VERB } : "aus", messungen: [] };
  const roh = [];
  for (const rolle of ROLLEN) for (const geraet of GERAETE) {
    const l = [];
    for (let i = 0; i < LAEUFE; i++) {
      const tS = Date.now();
      if (!browser.isConnected()) browser = await starten();   // Chromium tombé : on le relance, le passage est rejoué tel quel
      try { l.push(await lauf(rolle, geraet, browser)); } catch (e) { console.error(`  ${rolle} ${geraet} passage ${i + 1}: ${String(e).slice(0, 200)}`); }
      console.error(`${rolle} ${geraet} passage ${i + 1}/${LAEUFE} : ${Math.round((Date.now() - tS) / 1000)} s`);
    }
    if (l.length) { ergebnis.messungen.push(verdichten(l)); roh.push(l[0]); }
    if (arg("json")) fs.writeFileSync(arg("json"), JSON.stringify(ergebnis));
  }
  if (arg("roh")) fs.writeFileSync(arg("roh"), JSON.stringify(roh, null, 1));
  if (arg("json")) fs.writeFileSync(arg("json"), JSON.stringify(ergebnis)); else console.log(JSON.stringify(ergebnis, null, 1));
  await browser.close(); server.close(); process.exit(0);
}
