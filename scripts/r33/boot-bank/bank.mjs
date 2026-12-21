#!/usr/bin/env node
// ============================================================
//  R3.3 · PERF · DIE BOOT-BANK (27.10.2026) — P1 und P2, lokal, ohne Netz.
//
//  Die GEBAUTE App (vite build, Schein-Staging-Adresse https://bank.supabase.co)
//  läuft in Chromium unter http://bank.staging.localhost:<port>. JEDER Aufruf an
//  Supabase wird per page.route vom Double pgrest.mjs auf PGlite beantwortet
//  (alle Migrationen, RLS je Konto). Alles andere außer localhost wird
//  abgebrochen und gezählt: nichts erreicht Staging oder Produktion.
//
//  NETZMODELL (Staging-Mitschnitt W2-P17: http/1.1, Einzel-Request 400–500 ms):
//  höchstens 6 gleichzeitige Verbindungen (HTTP/1.1 je Host), je Request
//  RTT + Serverzeit (PGlite gemessen) + Bytes/Bandbreite. Parameter per Flag.
//
//  Gemessen je Rolle: ms bis das Menü steht (Boot-Schirm weg, Navigation da),
//  Requests und Bytes bis dahin, Requests/Bytes bis Ruhe, längste Kette,
//  Schreibvorgänge OHNE Nutzeraktion (P2: Boot + Ruhe, optional Rundgang).
//
//    node scripts/r33/boot-bank/bank.mjs [--rollen kraftstoff,lnb,master] [--rtt 250] [--bw 2e6]
//        [--dist <dir>] [--neu-bauen] [--json <datei>] [--rundgang] [--lesetuer staging] [--blockieren]
//        [--ma N (Mitarbeiter wie Staging)] [--cpu 4 (longtask je Ansicht)] [--ansichten <regex>] [--profil <dir>]
//
//  R3.4 · WÄCHTER (27.10.2026) — `--waechter` = `--rundgang --blockieren`, alle
//  16 Rollen, und die STRENGE Lesart des lesenden Prod-Rundgangs: jeder
//  Nicht-GET an /rest/v1/ oder /functions/v1/ ist ein Schreibversuch, außer
//  den benannten Lese-Aufrufen (src/lib/leseAufrufe.js). Zählt Versuche,
//  nicht Erfolge (gesperrt = 403). Exit 1, sobald eine Ansicht beim Öffnen
//  schreibt:  node scripts/r33/boot-bank/bank.mjs --waechter
// ============================================================
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { execSync } from "node:child_process";
import zlib from "node:zlib";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT, LESETUER_STAGING } from "./welt.mjs";
import { PgRest } from "./pgrest.mjs";
import { ROLLE_ZU_DROLE } from "../../../src/lib/rechteSpeicher.js";
import { istLeseRpc, istLeseFunktion, benannteAusnahme, glockenWaechterQuelle } from "../../../src/lib/leseAufrufe.js";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const flag = (n) => process.argv.includes("--" + n);
const WAECHTER = flag("waechter");
const RTT = Number(arg("rtt", WAECHTER ? 20 : 250));
// R3.5.4 (EXT-25, « Lesen schreibt nie ») : `--durchlassen` — im Wächter die Schreibungen AUSFÜHREN statt sperren
// (wie der Prod-Sweep 3.5.3 sie sah : ein gelungener Dépôt zieht seinen Verlauf nach) ; gezählt wird gleich.
const BLOCK = (process.argv.includes("--blockieren") || WAECHTER) && !process.argv.includes("--durchlassen");
const GEO_FALSCH = process.argv.includes("--geo");   // R3.5 : Geodienste antworten (ERFUNDEN)
let geoFragen = 0;
const RUNDGANG = flag("rundgang") || WAECHTER;
const BW = Number(arg("bw", 2e6));          // Bytes/s
const VERB = Number(arg("verbindungen", 6));
const ROLLEN = String(arg("rollen", WAECHTER ? Object.values(ROLLE_ZU_DROLE).join(",") : "kraftstoff,lnb,material,statistiker,master")).split(",");
const ROOT = process.cwd();
const DIST = path.resolve(arg("dist", path.join(process.env.BANK_TMP || "/tmp", "josan-bank-dist")));
const FAKE = "https://bank.supabase.co";
const GZ = new Map();   // M3.perf (11.11) : taille gzip d'un fichier de dist (mise en cache)
function gzGroesse(p) { if (GZ.has(p)) return GZ.get(p); let n = 0; try { const f = path.join(DIST, p); if (f.startsWith(DIST) && fs.statSync(f).isFile()) n = zlib.gzipSync(fs.readFileSync(f), { level: 9 }).length; } catch { n = 0; } GZ.set(p, n); return n; }

// M3 (12.11, règle durcie A …dw0m / M3) : « local seulement (vite) ; on ne sert jamais un build ».
// --vite-dev : AUCUN build, AUCUN dist servi — un serveur vite de DÉVELOPPEMENT (vite.config.js, plugin bancOhneProd)
// sur 127.0.0.1, adresses Supabase bidon posées AVANT son démarrage. Chiffres RELATIFS (modules non groupés), pas absolus.
const VITE_DEV = flag("vite-dev");
if (!VITE_DEV && (flag("neu-bauen") || !fs.existsSync(path.join(DIST, "index.html")))) {
  console.error("vite build → " + DIST);
  execSync(`npx vite build --outDir ${JSON.stringify(DIST)} --emptyOutDir`, { stdio: ["ignore", "ignore", "inherit"],
    env: { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^VITEST|^NODE_ENV$|^TEST$|^MODE$/.test(k))), NODE_ENV: "production",   // 12.11 : sous vitest (lanceur sondes-garde), le build ne doit pas hériter de NODE_ENV=test (280 assets > MAX_ASSETS, constat M2 p021) — la borne ne bouge pas
      VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank",
      // M3 (12.11, règle …8eg9) : la machine porte les vraies clés PROD dans son environnement — jamais dans le build du banc.
      VITE_SUPABASE_URL_PRODUKTION: "http://127.0.0.1:9", VITE_SUPABASE_KEY_PRODUKTION: "bidon", VITE_SUPABASE_URL: "http://127.0.0.1:9", VITE_SUPABASE_ANON_KEY: "bidon" } });
}

// M3 (12.11) : garde — aucun hôte Supabase réel dans le build servi (sinon on s'arrête, sans afficher l'hôte).
if (!VITE_DEV) { const echt = fs.readdirSync(path.join(DIST, "assets")).filter((f) => f.endsWith(".js")).some((f) => /https:\/\/(?!bank\.)[a-z0-9]+\.supabase\.co/.test(fs.readFileSync(path.join(DIST, "assets", f), "utf8")));
  if (echt) { console.error("bank : le build porte un hôte Supabase réel — refait avec --neu-bauen (clés bidon) ; arrêt."); process.exit(2); } }
// --- statischer Server (SPA) ---
const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".pdf": "application/pdf", ".wasm": "application/wasm" };
let server, PORT;
if (VITE_DEV) {
  Object.assign(process.env, { VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank",
    VITE_SUPABASE_URL_PRODUKTION: "http://127.0.0.1:9", VITE_SUPABASE_KEY_PRODUKTION: "bidon", VITE_SUPABASE_URL: "http://127.0.0.1:9", VITE_SUPABASE_ANON_KEY: "bidon" });
  const { createServer } = await import("vite");
  server = await createServer({ root: process.cwd(), configFile: path.join(process.cwd(), "vite.config.js"), logLevel: "error",
    server: { host: "127.0.0.1", port: 0, hmr: false, allowedHosts: ["bank.staging.localhost"] } });
  await server.listen();
  PORT = server.httpServer.address().port;
  console.error("bank : vite DEV sur 127.0.0.1:" + PORT + " (aucun build servi ; chiffres relatifs)");
} else {
  server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let f = path.join(DIST, p);
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" });
  fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
  PORT = server.address().port;
}
const APP = `http://bank.staging.localhost:${PORT}/`;

const groessen = arg("groessen") ? JSON.parse(fs.readFileSync(arg("groessen"), "utf8")) : {};
const { db } = await weltBauen({ groessen, prodLage: WAECHTER && arg("prod-lage", "ja") !== "nein", log: (s) => console.error("[welt] " + s), lesetuer: arg("lesetuer", "") === "staging" ? LESETUER_STAGING : null, ma: Number(arg("ma", 0)), geburtstag: process.argv.includes("--geburtstag") });
const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
// R3.5.1 (RETEST B7, kaskade_journal) : `--kaskade` — deux cascades OUVERTES comme en Prod (fsg-bruchsal, test), dernière reprise il y a 2 jours.
if (flag("kaskade")) { const vor = new Date(Date.now() - 2 * 864e5).toISOString(); const e = (ziel) => ({ id: "baustelle_geloescht:" + ziel, art: "baustelle_geloescht", wer: "bank", drole: "master", grund: null, ziele: [ziel], zweige: ["plan", "tabellen"], erledigt: {}, fehler: {}, offen: true, versuche: 1, begonnenAm: vor, letzterVersuchAm: vor, wiederaufnahmen: 3, letzteWiederaufnahmeAm: vor, details: null });
  await db.query(`insert into public.app_state (key, value, version) values ('state:kaskade_journal', $1, 9000) on conflict (key) do update set value = excluded.value, version = excluded.version`, [JSON.stringify([e("fsg-bruchsal"), e("test")])]); }

// Welche RPCs schreiben? volatile und nicht nach Lesen benannt.
const fnInfo = new Map((await db.query(`select p.proname, p.provolatile from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public'`)).rows.map((r) => [r.proname, r.provolatile]));
const LESE_RPC = /(lesen|_read|^get_|status|liste|lesbar|hat_recht|darf|pruefen|zaehl|count|stand|abfrage|suche|karte|kopf|praefix|meine|eigene_rechte|rechte_von|sichtbar)/;
const istSchreibRpc = (name) => WAECHTER ? !istLeseRpc(name) : fnInfo.get(name) === "v" && !LESE_RPC.test(name);
/** Ist dieser Aufruf ein Schreibversuch? Wächter: streng (nur benannte Lese-Aufrufe zählen nicht). */
function istSchreibAufruf(pfad, methode, body) {
  if (pfad.startsWith("/rest/v1/rpc/")) return istSchreibRpc(pfad.slice(13));
  if (pfad.startsWith("/rest/v1/")) return methode !== "GET" && methode !== "HEAD";
  if (WAECHTER && pfad.startsWith("/functions/v1/")) return methode !== "GET" && methode !== "HEAD" && methode !== "OPTIONS" && !istLeseFunktion(pfad.slice(14), body);
  return false;
}

class Netz {
  constructor() { this.frei = VERB; this.warte = []; }
  async slot() { if (this.frei > 0) { this.frei--; return; } await new Promise((r) => this.warte.push(r)); }
  los() { const n = this.warte.shift(); if (n) n(); else this.frei++; }
}

async function messen(drole, { blockieren = BLOCK, vorlauf = false } = {}) {
  const konto = KONTEN.find((k) => k.drole === drole);
  if (!konto) throw new Error("Rolle unbekannt: " + drole);
  const rest = new PgRest(db, nutzer);
  const browser = await chromium.launch({ args: ["--no-sandbox", "--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1"] });
  const istMa = drole === "mitarbeiter";
  // R3.5.5 (EXT-25 Nachtrag, Staging-Boot-Messung « chefin, Handy, kalt ») : `--viewport 390x844` — Handy-Format für jede Rolle.
  const vp = /^(\d+)x(\d+)$/.exec(String(arg("viewport", "")));
  const ctx = await browser.newContext({ viewport: vp ? { width: Number(vp[1]), height: Number(vp[2]) } : istMa ? { width: 400, height: 850 } : { width: 1600, height: 1000 }, serviceWorkers: "block" });
  const page = await ctx.newPage();
  // P5 : longues tâches (> 50 ms) par vue — mesurées seulement avec --cpu N (ralenti comme Staging ×4).
  await page.addInitScript(() => { window.__lt = []; try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lt.push(Math.round(e.duration)); }).observe({ type: "longtask", buffered: true }); } catch { /* pas de longtask */ } });
  const netz = new Netz();
  const statik = [];
  const reqs = []; const fremd = []; const schreib = []; const geblockt = []; const ausnahmen = [];
  let ladungsZaehler = new Map();   // Wächter: Obergrenzen der benannten Ausnahmen gelten je Seitenladung
  let t0 = 0; let aktion = "boot";
  // Echtzeit: Phoenix-Beitritt bestätigen (vsn 2.0.0: JSON-Array), sonst schweigen — kein Netz.
  await ctx.routeWebSocket(/.*/, (ws) => {
    ws.onMessage((roh) => {
      let m; try { m = JSON.parse(String(roh)); } catch { return; }
      const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
      const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
      if (event === "phx_join") antwort({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) });
      else if (event === "heartbeat" || event === "access_token" || event === "phx_leave") antwort({});
    });
  });
  await ctx.route("**/*", async (route) => {
    const r = route.request();
    const url = r.url();
    if (url.startsWith(APP) || url.startsWith(`http://bank.staging.localhost:${PORT}`)) {   // M3.perf (11.11) : Ko gz des fichiers statiques, par vue
      // Playwright coupe le cache HTTP dès qu'une route existe : on compte chaque fichier UNE fois (= cache immutable de la prod).
      const sp = new URL(url).pathname; const erst = !statik.some((x) => x.p === sp);
      statik.push({ p: sp, gz: erst ? gzGroesse(sp) : 0, erst, s: t0 ? Math.round(performance.now() - t0) : -1, aktion });
      return route.continue(); }
    // R3.5 : `--geo` — Nominatim/Photon/OSRM répondent (point fixe, 12,3 km) : le géocodage aboutit et le cache geo:/route: veut s'écrire.
    if (GEO_FALSCH && /nominatim\.openstreetmap\.org|photon\.komoot\.io|router\.project-osrm\.org/.test(url)) { geoFragen++;
      const body = /nominatim/.test(url) ? [{ lat: "49.01", lon: "8.40" }] : /photon/.test(url) ? { features: [{ geometry: { coordinates: [8.40, 49.01] }, properties: { countrycode: "DE", name: "Bank", city: "Karlsruhe", postcode: "76131", street: "Bankstraße", housenumber: "1" } }] } : { routes: [{ distance: 12300 }] };
      return route.fulfill({ status: 200, headers: { "content-type": "application/json", "access-control-allow-origin": "*" }, body: JSON.stringify(body) }); }
    if (!url.startsWith(FAKE)) { fremd.push(url.slice(0, 100)); return route.abort(); }
    const s = t0 ? performance.now() - t0 : -1;
    await netz.slot();
    const q = t0 ? performance.now() - t0 : -1;
    let antwort;
    const tDb = rest.dbMs;
    // --blockieren : wie der lesende Prod-Rundgang — jede Schreibung wird abgewiesen (403), nicht ausgeführt.
    const pfadVorab = new URL(url).pathname;
    const blockiert = blockieren && istSchreibAufruf(pfadVorab, r.method(), r.postData());
    if (blockiert) antwort = { status: 403, body: JSON.stringify({ code: "42501", message: "bank: blockiert" }) };
    else try {
      antwort = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() });
    } catch (e) { antwort = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
    const dbMs = rest.dbMs - tDb;
    const bytes = Buffer.byteLength(antwort.body || "");
    const upBytes = Buffer.byteLength(r.postData() || "");
    await new Promise((res) => setTimeout(res, RTT + ((bytes + upBytes) / BW) * 1000));
    netz.los();
    const u = new URL(url);
    const k = decodeURIComponent((/key=(?:eq|in)\.([^&]+)/.exec(u.search) || [])[1] || u.pathname.replace(/^\/(rest|auth)\/v1\//, ""));
    let bodyKey = "";
    let nKeys = 0;
    try { const b = JSON.parse(r.postData() || "null"); const z = Array.isArray(b) ? b[0] : b; nKeys = z && Array.isArray(z.p_keys) ? z.p_keys.length : 0; bodyKey = z ? String(z.key || z.p_key || (Array.isArray(z.p_keys) ? z.p_keys.slice(0, 3).join("+") : "")) : ""; } catch { /* kein JSON */ }
    const m = r.method();
    const schreibt = istSchreibAufruf(u.pathname, m, r.postData());
    if (process.env.BANK_DEBUG && antwort.status >= 400) console.error("[debug]", antwort.status, m, url.slice(0, 120), String(r.headers().authorization || "").slice(0, 30), String(antwort.body).slice(0, 200));
    const e = { k: (bodyKey && m !== "GET" ? k + "[" + bodyKey + "]" : k).slice(0, 90), m, s: Math.round(s), q: Math.round(q), e: t0 ? Math.round(performance.now() - t0) : -1, b: bytes, up: upBytes, db: Math.round(dbMs), st: antwort.status, schreibt, aktion, n: nKeys };
    reqs.push(e);
    if (process.env.BANK_KOERPER && schreibt) console.error("[koerper]", aktion, m, e.k, String(r.postData() || "").slice(0, Number(process.env.BANK_KOERPER) || 400));   // R3.4 : was eine Ansicht schreiben will
    // R3.5.5 (planfolger_geburt) : die Identität einer GEBURT — Fiche in Version 1 ohne Vorgänger (sonst keine).
    let geburt = null;
    if (u.pathname === "/rest/v1/rpc/dokument_setzen") { try { const d = JSON.parse(JSON.parse(r.postData() || "{}").p_dok || "null"); if (d && Number(d.version) === 1 && !d.vorgaenger) geburt = String(d.wurzel || d.id); } catch { /* kein Dokument */ } }
    if (geburt && vorlauf && antwort.status < 300) VORLAUF_GEBURTEN.add(geburt);
    const ausnahme = WAECHTER && schreibt ? benannteAusnahme(u.pathname.startsWith("/rest/v1/rpc/") ? "rpc/" + u.pathname.slice(13) + (bodyKey ? "[" + bodyKey + "]" : "") : (bodyKey || k),
      { boot: aktion === "boot" || aktion === "neustart", vorlauf, zaehler: ladungsZaehler, detail: u.pathname === "/rest/v1/rpc/glocke_senden" ? glockenWaechterQuelle(r.postData()) : geburt }) : null;   // K4-GLOCKE-AUSNAHME : der Wächter hinter dem Lot
    if (ausnahme) ausnahmen.push({ ...e, ausnahme });
    else if (schreibt && (antwort.status < 300 || WAECHTER)) schreib.push(e);
    if (schreibt && blockiert) geblockt.push(e);
    return route.fulfill({ status: antwort.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(antwort.headers || {}) }, body: antwort.body });
  });
  page.__statik = statik;
  const konsole = [];
  page.on("console", (c) => { if (process.env.BANK_DEBUG) console.error("[konsole]", c.type(), c.text().slice(0, 300)); if (c.type() === "error") konsole.push(c.text().slice(0, 160)); });
  await page.goto(APP, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("input[type=email]", { timeout: 60000 });
  if (!istMa) { await page.getByText("Disposition", { exact: true }).first().click().catch(() => {}); await page.waitForTimeout(300); }
  await page.fill("input[type=email]", konto.email);
  await page.fill("input[type=password]", PASSWORT);
  t0 = performance.now();
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  const ev = {};
  const ende = performance.now() + 120000;
  while (performance.now() < ende) {
    const s = await page.evaluate(() => ({ boot: !!document.querySelector(".boot"), nav: !!document.querySelector("nav.side-nav, .ma-nav, nav") , txt: (document.body && document.body.innerText || "").slice(0, 100) })).catch(() => null);
    const dt = Math.round(performance.now() - t0);
    if (s) {
      if (s.boot && ev.bootAn == null) ev.bootAn = dt;
      if (ev.bootAn != null && !s.boot && ev.bootAus == null) { ev.bootAus = dt; ev.txt = s.txt.replace(/\n/g, " | "); }
      if (ev.bootAus != null && s.nav && ev.menue == null) ev.menue = dt;
    }
    // Ruhe: 3 s ohne neuen Request nach dem Menü
    if (ev.menue != null) {
      const letzte = reqs.length ? Math.max(...reqs.map((x) => x.e)) : 0;
      const offen = reqs.length && reqs.some((x) => x.e < 0);
      if (!offen && dt - Math.max(letzte, ev.menue) > 3000) { ev.ruhe = Math.max(letzte, ev.menue); break; }
    }
    await new Promise((r) => setTimeout(r, 40));
  }
  // R3.5 : `--nachlauf <ms>` — après le calme, on reste sur l'écran de départ et on compte encore
  // (Perf : le MA écrivait state:msgs après ~3 s et l'eventlog après ~14 s, hors de la fenêtre).
  if (arg("nachlauf")) await page.waitForTimeout(Number(arg("nachlauf")));
  // R3.5 (d) : `--griff` — le premier geste du MA sur sa boîte (Chat › Disposition), puis on reste `--griff-ms`
  // (20 s) et on compte. Avec --blockieren, chaque écriture tombe en 403 (42501) : le vœu d'anniversaire
  // doit naître au plus UNE fois — pas de cercle relire → réécrire.
  let griff = null;
  if (process.argv.includes("--griff")) {
    const r0 = reqs.length;
    aktion = "griff";
    const klick = (sel, t) => page.evaluate(({ sel, t }) => { const el = [...document.querySelectorAll(sel)].find((x) => (x.innerText || "").includes(t)); if (el) el.click(); return !!el; }, { sel, t }).catch(() => false);
    const chat = await klick("nav.tabbar button, .ma-nav button", "Chat"); await page.waitForTimeout(500);
    const dispo = await klick(".maapp button", "Disposition");
    const gruss = await page.evaluate(() => (document.body.innerText || "").includes("Geburtstag")).catch(() => false);
    await page.waitForTimeout(Number(arg("griff-ms", 20000)));
    const neu = reqs.slice(r0);
    griff = { chat, dispo, gruss_sichtbar: gruss, anfragen: neu.length, kb: Math.round(neu.reduce((a, x) => a + x.b, 0) / 1024),
      schreib: neu.filter((x) => x.schreibt).map((x) => `${x.st} ${x.m} ${x.k}`),
      msgs_schreib: neu.filter((x) => x.schreibt && /^state:msgs/.test(x.k)).length,
      msgs_lesen: neu.filter((x) => !x.schreibt && /state:msgs/.test(x.k)).length,
      ablauf: neu.filter((x) => x.schreibt || /state:msgs|eventlog/.test(x.k)).map((x) => `${x.s} ${x.st} ${x.m} ${x.k}`) };
  }
  const bisMenue = reqs.filter((x) => x.s >= 0 && x.s <= (ev.menue ?? 1e9));
  const sum = (l, f) => l.reduce((a, x) => a + f(x), 0);
  const aus = {
    rolle: drole, ev,
    menue_ms: ev.menue ?? null,
    req_bis_menue: bisMenue.length, kb_bis_menue: Math.round(sum(bisMenue, (x) => x.b) / 1024), statik_kb_gz_bis_menue: Math.round(statik.filter((x) => x.s >= 0 && x.s <= (ev.menue ?? 1e9)).reduce((a, x) => a + x.gz, 0) / 1024), statik_n_bis_menue: statik.filter((x) => x.s >= 0 && x.s <= (ev.menue ?? 1e9)).length,
    req_bis_ruhe: reqs.filter((x) => x.s >= 0).length, kb_bis_ruhe: Math.round(sum(reqs.filter((x) => x.s >= 0), (x) => x.b) / 1024),
    db_ms: Math.round(sum(reqs, (x) => x.db)),
    schreib_ohne_aktion: schreib.length,
    schreib: schreib.map((x) => `${x.m} ${x.k}`),
    fremd: fremd.length, double_fehlt: rest.fremd.slice(0, 8),
    fehler: reqs.filter((x) => x.st >= 400).map((x) => `${x.st} ${x.m} ${x.k}`).slice(0, 12),
    konsole: konsole.slice(0, 5),
    reqs: bisMenue.sort((a, b) => a.s - b.s).map((x) => `${x.s}-${x.e} ${x.m === "GET" ? "" : x.m + " "}${x.k} ${x.b > 50000 ? Math.round(x.b / 1024) + "KB" : ""}`.trim()),
  };
  if (griff) aus.griff = griff;
  if (arg("cpu")) { const cdp = await ctx.newCDPSession(page); await cdp.send("Emulation.setCPUThrottlingRate", { rate: Number(arg("cpu")) }); page.__cdp = cdp; }
  // Zwei Durchgänge: der erste darf Einmal-Nachzüge (erste Ableitung) tragen, der zweite muss 0 sein.
  // Ruhe je Ansicht: bis 1,2 s ohne neuen Request (höchstens 8 s) — späte Schreiber zählen zur Ansicht, die sie auslöste.
  // Wächter : fenêtre plus courte (comme le rundgang Prod : 3,5 s par vue) — 16 rôles × 2 × ~110 vues.
  const RUHE_MAX = Number(arg("ruhe-max", WAECHTER ? 3500 : 8000)), RUHE_STILL = Number(arg("ruhe-still", WAECHTER ? 800 : 1200));
  const ruhig = async () => { const bis = performance.now() + RUHE_MAX; let n = -1; let seit = performance.now();
    while (performance.now() < bis) { if (reqs.length !== n) { n = reqs.length; seit = performance.now(); } else if (performance.now() - seit > RUHE_STILL) return; await new Promise((r) => setTimeout(r, 100)); } };
  // M3.perf (11.11) : `--pfad "TEAM>Team"` — UN écran, ouvert à froid après le menu (clics par texte de menu).
  // Mesure : ms du premier clic au dernier octet (statique ou Supabase), Ko gz statiques depuis la connexion
  // (« avant écran utilisable »), requêtes de l'écran, nœuds DOM, tâches longues (avec --cpu).
  if (arg("pfad")) {
    if (arg("vor-klick-ms")) await page.waitForTimeout(Number(arg("vor-klick-ms")));   // laisser passer la queue du démarrage (préchargement au repos)
    const st0 = statik.length, r0 = reqs.length;
    await page.evaluate(() => { window.__lt = []; }).catch(() => {});
    const tKlick = Math.round(performance.now() - t0);
    const treffer = [];
    for (const seg of String(arg("pfad")).split(">")) {
      const ok = await page.evaluate(({ sel, seg }) => { const norm = (x) => (x.innerText || x.getAttribute("aria-label") || "").trim().split("\n")[0].replace(/[›»]/g, "").trim().toLowerCase();
        const z = seg.trim().toLowerCase();
        const m = /^(view|anker):(.+)$/.exec(seg.trim());   // view:<clé> = [data-view], anker:<x> = [data-anker]
        if (m) { const el = document.querySelector(m[1] === "view" ? `[data-view="${m[2]}"]` : `[data-anker="${m[2]}"]`); if (el) { el.click(); return true; } return false; }
        const alle = [...document.querySelectorAll(sel)];
        const el = alle.find((x) => norm(x) === z) || [...document.querySelectorAll("button, a, [role=tab]")].find((x) => norm(x) === z);
        if (el) { el.click(); return true; } return false; }, { sel: NAV, seg }).catch(() => false);
      if (!ok) treffer.push(seg + " (introuvable ; menu : " + (await navPunkte(page)).map((x) => x.t).join(" | ") + ")"); else treffer.push(seg);
      await page.waitForTimeout(300); await ruhig();
    }
    const neuR = reqs.slice(r0), neuS = statik.slice(st0);
    const ende = Math.max(tKlick, ...neuR.map((x) => x.e), ...neuS.map((x) => x.s));
    const dom = await page.evaluate(() => ({ lt: window.__lt || [], knoten: document.getElementsByTagName("*").length, h1: (document.querySelector("main h1, main h2, h1, h2") || {}).innerText || "" })).catch(() => ({ lt: [] }));
    const dup = {}; for (const x of neuR) { const k = x.m + " " + x.k; dup[k] = (dup[k] || 0) + 1; }
    aus.pfad = { pfad: treffer, ms_klick_bis_letztes: ende - tKlick, statik_kb_gz_gesamt: Math.round(statik.reduce((a, x) => a + x.gz, 0) / 1024),
      statik_kb_gz_schirm: Math.round(neuS.reduce((a, x) => a + x.gz, 0) / 1024), statik_schirm: neuS.filter((x) => x.erst && /\.(js|css)$/.test(x.p)).map((x) => x.p.replace(/^\/assets\//, "") + " " + Math.round(x.gz / 1024)),
      req_schirm: neuR.length, kb_schirm: Math.round(neuR.reduce((a, x) => a + x.b, 0) / 1024), doppelt: Object.entries(dup).filter(([, n]) => n > 1).map(([k, n]) => k + " ×" + n),
      req_liste: neuR.map((x) => `${x.m === "GET" ? "" : x.m + " "}${x.k} ${Math.round(x.b / 1024)}KB`).slice(0, 30),
      knoten: dom.knoten, titel: String(dom.h1).slice(0, 60), lt_n: dom.lt.length, lt_max: Math.max(0, ...dom.lt), lt_summe: dom.lt.reduce((a, x) => a + x, 0) };
  }
  if (RUNDGANG) {
    const r1 = await rundgang(page, () => schreib.length, (a) => { aktion = a; }, schreib, ruhig, reqs);
    // Der erste Durchgang endet auf irgendeinem Schirm (Mitarbeiter-Ansicht, Vollbild …):
    // neu laden — die Sitzung bleibt — und den zweiten Start mitzählen (auch er: 0).
    const n0 = schreib.length; aktion = "neustart"; ladungsZaehler = new Map();
    await page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
    await page.waitForSelector("nav.side-nav, .ma-nav", { timeout: 60000 }).catch(() => {});
    await ruhig();
    const neustart = schreib.slice(n0).map((x) => `${x.m} ${x.k}`);
    const r2 = await rundgang(page, () => schreib.length, (a) => { aktion = a; }, schreib, ruhig, reqs);
    aus.rundgang = [r1, { ...r2, neustart }];
  }
  { const je = {}; for (const x of reqs) if (x.schreibt && /(^|\[)(geo|route|geoadr):/.test(x.k)) je[x.k] = (je[x.k] || 0) + 1;   // R3.5 : Versuche je Cache-Schlüssel
    aus.geo = { fragen: geoFragen, schluessel: Object.keys(je).length, versuche: Object.values(je).reduce((a, n) => a + n, 0), max_je_schluessel: Math.max(0, ...Object.values(je)) }; }
  // R3.5.5 (EXT-25 ↔ EXT-27) : `--zaehle-lesen <regex>` — GET-Lesungen der passenden Schlüssel über die GANZE Sitzung, je Aktion.
  if (arg("zaehle-lesen")) { const re = new RegExp(arg("zaehle-lesen")); const je = {}; for (const x of reqs) if (x.m === "GET" && re.test(x.k)) je[x.aktion] = (je[x.aktion] || 0) + 1; aus.lesungen = je; }
  aus.ausnahmen = ausnahmen.map((x) => `${x.ausnahme} | ${x.aktion} | ${x.m} ${x.k.replace(/^(geo|route|geoadr):.*/, "$1:*")}`);
  aus.versuche = schreib.map((x) => `${x.aktion} | ${x.m} ${x.k.replace(/^(geo|route|plan:praesenz):.*/, "$1:*")}`);
  if (blockieren) { const je = {}; for (const x of geblockt) { const t = x.k.replace(/\[.*$/, "").replace(/^(geo|route|plan:praesenz):.*/, "$1:*"); je[t] = (je[t] || 0) + 1; } aus.geblockt = { gesamt: geblockt.length, je }; }
  // P4 : la porte kv_tabellen_lesen — combien d'appels, combien de clés par appel.
  const tuer = reqs.filter((x) => /kv_tabellen_lesen/.test(x.k));
  aus.tuer = { bis_menue: tuer.filter((x) => x.s >= 0 && x.s <= (ev.menue ?? 1e9)).length, bis_ruhe: tuer.filter((x) => x.s >= 0 && x.s <= (ev.ruhe ?? 1e9)).length,
    gesamt: tuer.length, req_gesamt: reqs.length, schluessel: tuer.reduce((a, x) => a + (x.n || 1), 0) };
  await browser.close();
  return aus;
}

/** P2: alle Menüpunkte der Rolle nacheinander öffnen, ohne etwas anzufassen. */
const NAV = "nav.side-nav button, nav.side-nav a, .ma-nav button, nav.tabbar button";   // R3.4 : la tabbar du Mitarbeiter (sans elle, le rundgang MA visitait 0 vue)
const navPunkte = (page) => page.evaluate((sel) => [...document.querySelectorAll(sel)]
  .map((el, i) => ({ i, t: (el.innerText || el.getAttribute("aria-label") || "").trim().split("\n")[0] })).filter((x) => x.t && !/abmelden|logout/i.test(x.t)), NAV).catch(() => []);
async function rundgang(page, zaehler, setzeAktion, schreib, ruhig, reqs) {
  const vor = zaehler();
  let punkte = await navPunkte(page);
  // Der letzte Punkt des vorigen Durchgangs kann das Menü verdecken (Vollbild, Dialog): Escape, dann erneut suchen.
  for (let v = 0; !punkte.length && v < 3; v++) { await page.keyboard.press("Escape").catch(() => {}); await page.waitForTimeout(500); punkte = await navPunkte(page); }
  const je = [];
  const lesen = [];   // P5a : ce que CHAQUE changement de vue recharge (octets, clés)
  for (const p of punkte) {
    const n0 = zaehler();
    const r0 = reqs.length;
    const st0 = (page.__statik || []).length;
    if (arg("ansichten") && !new RegExp(arg("ansichten"), "i").test(p.t)) continue;
    setzeAktion("ansicht:" + p.t);
    await page.evaluate(() => { window.__lt = []; }).catch(() => {});
    if (arg("profil") && page.__cdp) { await page.__cdp.send("Profiler.enable"); await page.__cdp.send("Profiler.start"); }
    // per Text, nicht per Index: Menüs mit aufklappenden Gruppen verschieben die Indizes.
    await page.evaluate(({ sel, t, i }) => { const alle = [...document.querySelectorAll(sel)];
      const el = alle.find((x) => (x.innerText || x.getAttribute("aria-label") || "").trim().split("\n")[0] === t) || alle[i]; if (el) el.click(); }, { sel: NAV, t: p.t, i: p.i }).catch(() => {});
    await page.waitForTimeout(300);
    await ruhig();
    const n1 = zaehler();
    const neu = reqs.slice(r0);
    const proKey = {};
    for (const x of neu) { const k = x.k.replace(/\[.*$/, ""); proKey[k] = (proKey[k] || 0) + x.b; }
    if (arg("profil") && page.__cdp) { const { profile } = await page.__cdp.send("Profiler.stop");
      fs.mkdirSync(arg("profil"), { recursive: true }); fs.writeFileSync(path.join(arg("profil"), p.t.replace(/[^\wäöüÄÖÜß-]+/g, "_") + "-" + Date.now() + ".cpuprofile"), JSON.stringify(profile)); }
    const dom = await page.evaluate(() => ({ lt: window.__lt || [], knoten: document.getElementsByTagName("*").length, felder: document.querySelectorAll("input,select,textarea").length })).catch(() => ({ lt: [] }));
    lesen.push({ ansicht: p.t, lt_max: Math.max(0, ...dom.lt), lt_summe: dom.lt.reduce((a, x) => a + x, 0), lt_n: dom.lt.length, knoten: dom.knoten, felder: dom.felder, statik_n: (page.__statik || []).slice(st0).filter((x) => /\.(js|mjs|css)$/.test(x.p)).length, statik_kb_gz: Math.round((page.__statik || []).slice(st0).reduce((a, x) => a + x.gz, 0) / 1024), statik_neu: (page.__statik || []).slice(st0).filter((x) => /\.(js|mjs|css)$/.test(x.p)).map((x) => x.p.replace(/^\/assets\//, "") + " " + Math.round(x.gz / 1024)), req: neu.length, kb: Math.round(neu.reduce((a, x) => a + x.b, 0) / 1024),
      top: Object.entries(proKey).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, b]) => k + " " + Math.round(b / 1024) + "KB") });
    if (n1 > n0) je.push({ ansicht: p.t, schreib: schreib.slice(n0, n1).map((x) => `${x.m} ${x.k}`) });
  }
  return { menuepunkte: punkte.length, schreib: zaehler() - vor, je, lesen };
}

// VORLAUF: ein ungemessener master-Boot bis zur Ruhe. Die frische Welt trägt
// Einmal-Nachzüge (Brett→Anschläge, Verzeichnis-Eintrag, Register …), die auf
// Staging längst gelaufen sind; gemessen wird der Dauerzustand.
const VORLAUF_GEBURTEN = new Set();   // R3.5.5 : Plan-Dokumente, die der Vorlauf geboren hat (für --plan-geburt)
let VORLAUF = null;   // R3.4 : le Vorlauf est jugé (erststart seul), voir plus bas
if (arg("vorlauf", "master") !== "nein") {
  const v = await messen(arg("vorlauf", "master"), { blockieren: false, vorlauf: true });   // der Vorlauf trägt die Einmal-Nachzüge: nie gesperrt
  console.error(`[vorlauf] ${v.rolle}: Menü ${v.menue_ms} ms, ${v.schreib_ohne_aktion} Schreibvorgänge (Einmal-Nachzüge): ${v.schreib.join(", ")}`);
  VORLAUF = v;
}
// R3.5.4 (EXT-25) : `--lohnkosten-veraltet` — nach dem Vorlauf trägt state:lohnkosten für jede Periode ein
// ÄLTERES Aggregat (wie Prod : seit dem letzten Dépôt kamen Stunden dazu). Das Öffnen der Rentabilität
// fände es « verändert » ; ohne Geste darf es trotzdem nichts schreiben.
if (flag("lohnkosten-veraltet")) {
  const r = (await db.query(`select value from public.app_state where key = 'state:lohnkosten'`)).rows[0];
  const alt = r ? (typeof r.value === "string" ? JSON.parse(r.value) : r.value) : {};
  const veraltet = Object.fromEntries(Object.entries(alt || {}).map(([p, ag]) => [p, { ...Object.fromEntries(Object.entries(ag || {}).map(([k, v]) => [k, Number.isFinite(v) ? v - 100 : v])), _ts: "2026-10-01T00:00:00.000Z" }]));
  // Hat der Vorlauf nichts abgelegt (mit Fix: keine Geste, kein Dépôt), sät die Bank ein altes Aggregat des Jahres (Standard-Periode der Rentabilität).
  if (!Object.keys(veraltet).length) veraltet[String(new Date().getFullYear())] = { "Bank-Altbaustelle": 100, _ts: "2026-10-01T00:00:00.000Z" };
  await db.query(`insert into public.app_state (key, value, version) values ('state:lohnkosten', $1, 9000) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`, [JSON.stringify(veraltet)]);
  console.error(`[lohnkosten-veraltet] ${Object.keys(veraltet).length} Perioden zurückgesetzt`);
}
// R3.5.5 (Nachtrag EXT-25, planfolger_geburt) : `--plan-geburt` — die vom Vorlauf geborenen Plan-Dokumente
// verschwinden wieder aus state:dokumente (nur Bank-Welt) : die gemessene Rolle findet sie FEHLEND und gebiert
// sie beim Öffnen — deterministisch, statt je nach Rennen im Vorlauf. Zweites Öffnen und Neustart : 0.
if (flag("plan-geburt") && VORLAUF_GEBURTEN.size) {
  const r = (await db.query(`select value from public.app_state where key = 'state:dokumente'`)).rows[0];
  const alt = r ? (typeof r.value === "string" ? JSON.parse(r.value) : r.value) : [];
  const neu = (Array.isArray(alt) ? alt : []).filter((d) => !VORLAUF_GEBURTEN.has(String(d && (d.wurzel || d.id))));
  await db.exec("set session_replication_role = replica");   // nur Bank-Welt : die Notbremse (kein Schrumpfen von state:dokumente) schützt Echtdaten, nicht diese Fixture
  try { await db.query(`update public.app_state set value = $1, version = version + 1 where key = 'state:dokumente'`, [JSON.stringify(neu)]); }
  finally { await db.exec("set session_replication_role = origin"); }
  console.error(`[plan-geburt] ${alt.length - neu.length} Plan-Dokumente des Vorlaufs entfernt`);
}
const ergebnisse = [];
// R3.4 · Koordinator : im Wächter zählt der Vorlauf mit — nur die benannte Ausnahme
// « erststart » (leseAufrufe.js) darf dort schreiben, alles andere ist ein Versuch.
// R3.4 : --parallel N rôles à la fois (Wächter : 3) ; la base sérialise (pgrest.mjs), l'ordre de sortie reste celui de ROLLEN.
const PARALLEL = Math.max(1, Number(arg("parallel", WAECHTER ? 3 : 1)));
const fertig = new Array(ROLLEN.length);
let naechste = 0;
await Promise.all(Array.from({ length: Math.min(PARALLEL, ROLLEN.length) }, async () => {
  while (naechste < ROLLEN.length) {
    const i = naechste++;
    const e = await messen(ROLLEN[i]);
    fertig[i] = e;
    const { reqs, ...kurz } = e;
    console.log(JSON.stringify(kurz));
    if (flag("verbose")) console.log(reqs.join("\n"));
  }
}));
ergebnisse.push(...fertig);
if (arg("json")) fs.writeFileSync(arg("json"), JSON.stringify({ rtt: RTT, bw: BW, verbindungen: VERB, ergebnisse }, null, 1));
console.log("\nRolle".padEnd(14), "Menü ms".padStart(9), "Req".padStart(5), "KB".padStart(7), "Req Ruhe".padStart(9), "Schreib".padStart(8));
for (const e of ergebnisse) console.log(e.rolle.padEnd(14), String(e.menue_ms).padStart(9), String(e.req_bis_menue).padStart(5), String(e.kb_bis_menue).padStart(7), String(e.req_bis_ruhe).padStart(9), String(e.schreib_ohne_aktion).padStart(8));
server.close();
await db.close();
if (WAECHTER) {
  // Ansicht × Rolle: jeder Versuch mit seiner Ansicht ("boot", "ansicht:<Menüpunkt>", "neustart").
  const zeilen = [];
  for (const e of ergebnisse) {
    const je = {};
    for (const v of e.versuche || []) je[v] = (je[v] || 0) + 1;
    for (const [v, n] of Object.entries(je)) zeilen.push(`${e.rolle} | ${v} | ${n}`);
  }
  const vorlaufRest = VORLAUF ? (VORLAUF.versuche || []).length : 0;
  if (VORLAUF) {
    console.log(`\nVORLAUF (${VORLAUF.rolle}, frische Welt): Erststart ${(VORLAUF.ausnahmen || []).length}, sonstige Schreibungen ${vorlaufRest}`);
    for (const a of VORLAUF.ausnahmen || []) console.log("  " + a);
    for (const x of VORLAUF.versuche || []) console.log("  NICHT ERSTSTART | " + x);
  }
  const summe = ergebnisse.reduce((a, e) => a + (e.versuche || []).length, 0) + vorlaufRest;
  console.log(`\nWÄCHTER — Schreibversuche ohne Geste (Boot + 2 Rundgänge, ${ergebnisse.length} Rollen): ${summe}`);
  for (const z of zeilen) console.log("  " + z);
  const ausn = ergebnisse.reduce((a, e) => a + (e.ausnahmen || []).length, 0);
  console.log(`Benannte Ausnahmen (src/lib/leseAufrufe.js, innerhalb ihrer Obergrenze): ${ausn}`);
  for (const e of ergebnisse) for (const a of e.ausnahmen || []) console.log(`  ${e.rolle} | ${a}`);
  // R3.5.1 (RETEST B7) : `--kaskade` — offene Kaskaden : Öffnen = 0 Schreibungen der Reprise (auch nicht als benannte Ausnahme beim Boot).
  if (flag("kaskade")) { const K = /state:kaskade_journal|state:baustelle_delete_audit|baustellen_loeschlauf|baustelle_tabellen_loeschen|divergenz_/;
    const n = ergebnisse.reduce((a, e) => a + [...(e.versuche || []), ...(e.ausnahmen || [])].filter((x) => K.test(x)).length, 0);
    console.log(`KASKADE — Schreibversuche der Reprise ohne Geste: ${n}`); if (n > 0) { console.error("KASKADE ROT: die Reprise schreibt beim Öffnen."); process.exit(3); } }
  if (summe > 0) { console.error("WÄCHTER ROT: eine Ansicht schreibt beim Öffnen."); process.exit(1); }
  console.log("WÄCHTER GRÜN: 0 Schreibversuche.");
}
