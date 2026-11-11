#!/usr/bin/env node
// ============================================================
//  A.l-perf · 11.11.2026 — LENTEUR GLOBALE : LA MESURE DU DÉMARRAGE, REJOUABLE.
//
//  OUTIL DE MESURE, PAS DE CODE D'APP. Rejoué à l'identique « avant » et
//  « après » chaque correction (RAPPORT-a-l-perf-1111.md).
//
//  1. BUILD : `vite build` (adresse Supabase factice, comme scripts/r355/boot-zeit.mjs)
//     → chaque fichier de assets/ (brut, gzip 9), total, nombre, ce que
//     index.html charge d'office (script d'entrée + modulepreload + CSS).
//  2. DÉMARRAGE, build servi par un serveur statique local (gzip, RTT par
//     réponse, ligne partagée — le modèle réseau de boot-zeit), Supabase joué
//     par le double local (PGlite + toutes les migrations, monde de la
//     boot-bank : DONNÉES INVENTÉES), contexte froid, sans Service Worker :
//       · l'écran de connexion (jusqu'au champ e-mail, puis jusqu'au repos :
//         ce que la page précharge pendant qu'on tape) ;
//       · le premier écran de chaque profil (`--profils`).
//     Par cas : requêtes statiques et Supabase jusqu'à « utilisable », octets
//     JS transférés (gzip), temps (médiane de `--laeufe`), requêtes Supabase
//     en double (même méthode + URL + corps), vagues (cascade), et — course à
//     part, sans frein, couverture V8 — la part de chaque fichier JS réellement
//     exécutée à « utilisable » (ce qui part au réseau avant d'être utile).
//
//    node scripts/l-perf/demarrage-mesure.mjs [--neu-bauen] [--dist DIR] [--json FICHIER]
//        [--profils mitarbeiter:390,einsatzleiter:1440,lohn:1440] [--laeufe 3]
//        [--rtt 150] [--bw 1.5e6] [--cpu 4] [--nur-build] [--ohne-deckung] [--verbose]
//        [--karte] [--module-zeilen 25]
//
//  --karte : build AVEC sourcemap, et les caractères non exécutés rendus à leur
//     module source. Les TEMPS d'une course --karte ne se comparent pas à ceux
//     d'une course normale (le build n'est pas le même) : c'est une course
//     d'attribution, pas une mesure « avant » / « après ».
//
//  LOCAL SEULEMENT : tout ce qui n'est ni le serveur local ni l'adresse
//  factice est coupé et compté (« fremd ») ; code 2 s'il y en a.
//  Code 0 = mesuré (ce n'est pas un seuil) ; 1 = un profil n'arrive pas à
//  « utilisable » ; 2 = banc cassé.
// ============================================================
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import zlib from "node:zlib";
import { execSync } from "node:child_process";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const flag = (n) => process.argv.includes("--" + n);
const PROFILS = String(arg("profils", "mitarbeiter:390,einsatzleiter:1440,lohn:1440")).split(",").filter(Boolean).map((p) => { const [rolle, b] = p.split(":"); return { rolle, breite: Number(b || 1440) }; });
const LAEUFE = Number(arg("laeufe", 3));
const RTT = Number(arg("rtt", 150));
const BW = Number(arg("bw", 1.5e6));
const CPU = Number(arg("cpu", 4));
const VERB = 6;
const ROOT = process.cwd();
const DIST = path.resolve(arg("dist", path.join(process.env.BANK_TMP || "/tmp", "josan-l-perf-dist")));
const FAKE = "https://bank.supabase.co";
const HOST = "bank.staging.localhost";
const kaputt = (w, e) => { console.error(`BANC CASSÉ (${w}) : ${e && e.message ? e.message : e}`); process.exit(2); };
const warten = (ms) => new Promise((r) => setTimeout(r, ms));
const kb = (n) => Math.round(n / 1024);
const median = (l) => { const s = l.filter((x) => x != null).sort((a, b) => a - b); return s.length ? s[Math.floor((s.length - 1) / 2)] : null; };

// ---------- 1. le build et son tableau ----------
/** Pur : le tableau des fichiers d'un dist (brut, gzip 9) et ce que index.html charge d'office. */
export function buildTabelle(dist) {
  const dir = path.join(dist, "assets");
  const dateien = fs.readdirSync(dir).map((f) => { const b = fs.readFileSync(path.join(dir, f)); return { f, roh: b.length, gz: zlib.gzipSync(b, { level: 9 }).length }; }).sort((a, b) => b.gz - a.gz);
  const html = fs.readFileSync(path.join(dist, "index.html"), "utf8");
  const erst = [...html.matchAll(/<(?:script[^>]*\ssrc|link[^>]*rel="(?:modulepreload|stylesheet)"[^>]*\shref)="([^"]+)"/g)].map((m) => m[1]);
  const js = dateien.filter((d) => /\.m?js$/.test(d.f)); const css = dateien.filter((d) => d.f.endsWith(".css"));
  const sum = (l, k) => l.reduce((a, x) => a + x[k], 0);
  const gewicht = (u) => dateien.find((d) => "/assets/" + d.f === u);
  return { dateien, erst, n: dateien.length, n_js: js.length, n_css: css.length, js_roh: sum(js, "roh"), js_gz: sum(js, "gz"), css_roh: sum(css, "roh"), css_gz: sum(css, "gz"), alle_roh: sum(dateien, "roh"), alle_gz: sum(dateien, "gz"),
    erst_gz: erst.reduce((a, u) => a + ((gewicht(u) || {}).gz || 0), 0) };
}
/** Sans empreinte : `App-Da5l291f.js` → `App.js` (pour comparer deux builds). */
export const ohneHash = (f) => String(f).replace(/-[A-Za-z0-9_-]{8}(\.[a-z0-9.]+)$/, "$1");

/** Pur : octets exécutés d'un script, depuis la couverture V8 (blocs imbriqués : le plus intérieur décide). */
export function marken(functions, laenge) {
  const r = [];
  for (const fn of functions || []) for (const x of fn.ranges || []) r.push(x);
  r.sort((a, b) => a.startOffset - b.startOffset || b.endOffset - a.endOffset);
  const m = new Uint8Array(laenge);
  for (const x of r) m.fill(x.count > 0 ? 1 : 0, Math.max(0, x.startOffset), Math.min(laenge, x.endOffset));
  return m;
}
export function gedeckt(functions, laenge) {
  const m = marken(functions, laenge);
  let n = 0; for (let i = 0; i < laenge; i++) n += m[i];
  return n;
}

/** Pur : les caractères NON exécutés d'un chunk, rendus à leur module source.
 *  `karte` = la sourcemap (objet), `text` = le code servi, `m` = le masque de couverture.
 *  Chaque segment de la sourcemap ouvre une tranche du code généré qui court jusqu'au
 *  segment suivant de la même ligne (ou la fin de la ligne) : on compte ses zéros. */
export function nachModul(karte, text, m, dekodiert) {
  const quellen = (karte && karte.sources) || [];
  const zeilen = dekodiert || [];
  const anfang = [0];
  for (let i = 0; i < text.length; i++) if (text[i] === "\n") anfang.push(i + 1);
  const ungenutzt = new Map(); const ganz = new Map();
  for (let z = 0; z < zeilen.length; z++) {
    const seg = zeilen[z]; if (!seg || !seg.length) continue;
    const start = anfang[z]; if (start == null) continue;
    const ende = anfang[z + 1] != null ? anfang[z + 1] - 1 : text.length;
    for (let i = 0; i < seg.length; i++) {
      const s = seg[i]; if (s.length < 2) continue;
      const von = Math.min(start + s[0], ende);
      const bis = i + 1 < seg.length ? Math.min(start + seg[i + 1][0], ende) : ende;
      const q = quellen[s[1]] || "?";
      let frei = 0; for (let k = von; k < bis; k++) if (!m[k]) frei++;
      ungenutzt.set(q, (ungenutzt.get(q) || 0) + frei);
      ganz.set(q, (ganz.get(q) || 0) + (bis - von));
    }
  }
  // le nom lisible : les sourcemaps portent un chemin relatif au dossier du chunk
  // (« ../../../../home/user/…/src/x.js ») — on garde ce qui parle, à partir de src/ ou node_modules/.
  const kurz = (q) => { const m = /\/((?:src|node_modules)\/.*)$/.exec(String(q)); return m ? m[1] : String(q).replace(/^(\.\.\/)+/, ""); };
  return [...ganz].map(([q, zeichen]) => ({ q: kurz(q), zeichen, frei: ungenutzt.get(q) || 0 })).sort((a, b) => b.frei - a.frei);
}
/** Pur : les requêtes identiques (méthode + clé + corps) jouées plus d'une fois. */
export function doppelte(reqs) {
  const z = new Map();
  for (const x of reqs) { const k = x.m + " " + x.id; z.set(k, (z.get(k) || 0) + 1); }
  return [...z].filter(([, n]) => n > 1).map(([k, n]) => ({ k: k.slice(0, 140), n })).sort((a, b) => b.n - a.n);
}
/** Pur : vagues — combien de requêtes attendent la fin d'une précédente. */
export function wellen(l) {
  let n = 0; let grenze = -1;
  for (const x of [...l].sort((a, b) => a.s - b.s)) if (x.s >= grenze) { n++; grenze = Math.min(...l.filter((y) => y.s >= x.s).map((y) => y.e)); }
  return n;
}

const direkt = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname);
if (direkt) await haupt();

async function haupt() {
  try {
    if (flag("neu-bauen") || !fs.existsSync(path.join(DIST, "index.html"))) {
      console.error("vite build → " + DIST);
      execSync(`npx vite build --outDir ${JSON.stringify(DIST)} --emptyOutDir${flag("karte") ? " --sourcemap" : ""}`, { stdio: ["ignore", "ignore", "inherit"],
        env: { ...process.env, VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank", VITE_MA_SCHLANK: arg("ma-schlank", "aus") === "an" ? "an" : "aus" } });
    }
  } catch (e) { kaputt("build", e); }
  const tab = buildTabelle(DIST);
  console.log(`\nBUILD : ${tab.n} fichiers sous assets/ (${tab.n_js} JS, ${tab.n_css} CSS) · JS ${kb(tab.js_roh)} KB brut / ${kb(tab.js_gz)} KB gz · CSS ${kb(tab.css_roh)} / ${kb(tab.css_gz)} KB gz · tout ${kb(tab.alle_roh)} / ${kb(tab.alle_gz)} KB gz`);
  console.log(`index.html charge d'office (${tab.erst.length}, ${kb(tab.erst_gz)} KB gz sous assets/) : ` + tab.erst.join(" "));
  console.log("   brut KB    gz KB  fichier");
  for (const d of tab.dateien.slice(0, Number(arg("zeilen", 30)))) console.log(String(kb(d.roh)).padStart(10), String(kb(d.gz)).padStart(8), " " + d.f);
  const aus = { wann: new Date().toISOString(), kopf: (() => { try { return execSync("git rev-parse --short=10 HEAD").toString().trim(); } catch { return null; } })(), modell: { rtt: RTT, bw: BW, verbindungen: VERB, cpu390: CPU, laeufe: LAEUFE }, build: tab, faelle: [] };
  if (flag("nur-build")) { if (arg("json")) fs.writeFileSync(arg("json"), JSON.stringify(aus, null, 1)); return; }

  const { chromium } = await import("playwright");
  const { weltBauen, KONTEN, PASSWORT } = await import("../r33/boot-bank/welt.mjs");
  const { PgRest } = await import("../r33/boot-bank/pgrest.mjs");
  const CHROME = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && fs.existsSync(p));

  // --- la ligne : bande passante partagée, RTT par réponse (modèle de boot-zeit) ---
  let gebremst = true;
  const aktiv = new Set(); let takt = null;
  const ticken = () => { let vorher = performance.now(); takt = setInterval(() => { const jetzt = performance.now(); const dt = (jetzt - vorher) / 1000; vorher = jetzt;
    if (!aktiv.size) { clearInterval(takt); takt = null; return; } const je = (BW * dt) / aktiv.size;
    for (const t of [...aktiv]) { t.rest -= je; if (t.rest <= 0) { aktiv.delete(t); t.fertig(); } } }, 5); };
  const uebertragen = async (bytes) => { if (!gebremst) return; await warten(RTT); await new Promise((fertig) => { aktiv.add({ rest: bytes, fertig }); if (!takt) ticken(); }); };

  const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".woff2": "font/woff2", ".webmanifest": "application/manifest+json", ".pdf": "application/pdf", ".wasm": "application/wasm" };
  const GZ = new Map(); let statisch = []; let t0 = 0;
  const server = http.createServer(async (req, res) => {
    const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    let f = path.join(DIST, p);
    if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
    if (!GZ.has(f)) { const roh = fs.readFileSync(f); GZ.set(f, { roh: roh.length, gz: zlib.gzipSync(roh, { level: 6 }) }); }
    const { roh, gz } = GZ.get(f); const s = performance.now() - t0;
    await uebertragen(gz.length);
    // C4 · 11.11.2026 : on garde l'URL DEMANDÉE à côté du fichier servi. Une URL
    // sans fichier retombe sur la coquille (index.html) : sans cette ligne, le
    // relevé disait « index.html » deux fois sans dire QUI l'avait demandée.
    statisch.push({ k: path.relative(DIST, f), u: p, s: Math.round(s), e: Math.round(performance.now() - t0), b: gz.length, roh });
    res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream", "content-encoding": "gzip", "cache-control": "no-store" });
    res.end(gz);
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const PORT = server.address().port; const APP = `http://${HOST}:${PORT}/`;

  let db;
  try { ({ db } = await weltBauen({ log: (s) => console.error("[welt] " + s) })); } catch (e) { kaputt("welt", e); }
  const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
  let browser;
  try { browser = await chromium.launch({ ...(CHROME ? { executablePath: CHROME } : {}), args: ["--no-sandbox", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] }); } catch (e) { kaputt("chromium", e); }

  const zustand = () => { const nav = document.querySelector("nav.side-nav, .ma-nav, nav.tabbar, nav.mx-tabbar"); const txt = (document.body && document.body.innerText) || "";
    return { nav: !!nav, boot: !!document.querySelector(".boot"), maske: !!document.querySelector("input[type=email]"), laedt: /Lädt …|Lade …|wird geladen/i.test(txt.replace(/⚠ STAGING · TEST/g, "")) }; };
  const ruhe = async (zaehler, still = 1500, max = 30000) => { const ende = performance.now() + max; let n = -1; let seit = performance.now();
    while (performance.now() < ende) { const m = zaehler(); if (m !== n) { n = m; seit = performance.now(); } else if (performance.now() - seit > still) return; await warten(50); } };

  /** Une course. rolle = null : l'écran de connexion seul. deckung : sans frein, avec couverture V8. */
  async function lauf(rolle, breite, { deckung = false } = {}) {
    gebremst = !deckung;
    const mobil = breite < 700;
    const ctx = await browser.newContext({ viewport: { width: breite, height: mobil ? 844 : 900 }, isMobile: mobil, hasTouch: mobil, serviceWorkers: "block", locale: "de-DE", timezoneId: "Europe/Berlin" });
    const page = await ctx.newPage();
    const cdp = await ctx.newCDPSession(page);
    if (!deckung && mobil && CPU > 1) await cdp.send("Emulation.setCPUThrottlingRate", { rate: CPU });
    if (deckung) { await cdp.send("Profiler.enable"); await cdp.send("Profiler.startPreciseCoverage", { callCount: false, detailed: true }); }
    const rest = new PgRest(db, nutzer); const reqs = []; const fremd = [];
    let frei = VERB; const warte = [];
    const slot = async () => { if (frei > 0) { frei--; return; } await new Promise((r) => warte.push(r)); };
    const los = () => { const n = warte.shift(); if (n) n(); else frei++; };
    await ctx.routeWebSocket(/.*/, (ws) => { ws.onMessage((roh) => { let m; try { m = JSON.parse(String(roh)); } catch { return; }
      const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
      const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
      if (event === "phx_join") antwort({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) });
      else if (event === "heartbeat" || event === "access_token" || event === "phx_leave") antwort({}); }); });
    await ctx.route("**/*", async (route) => {
      const r = route.request(); const url = r.url();
      if (url.startsWith(`http://${HOST}:${PORT}`)) return route.continue();
      if (!url.startsWith(FAKE)) { fremd.push(url.slice(0, 100)); return route.abort(); }
      const s = performance.now() - t0;
      await slot();
      let a; try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); } catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
      const bytes = Buffer.byteLength(a.body || "");
      const gz = bytes > 1024 ? Math.max(zlib.gzipSync(a.body).length, Math.round(bytes / 5)) : bytes;
      await uebertragen(gz + Buffer.byteLength(r.postData() || ""));
      los();
      const u = new URL(url);
      reqs.push({ m: r.method(), id: u.pathname.replace(/^\/(rest|auth)\/v1\//, "") + decodeURIComponent(u.search) + " " + (r.postData() || "").slice(0, 400), s: Math.round(s), e: Math.round(performance.now() - t0), b: gz, roh: bytes, st: a.status });
      return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body });
    });
    statisch = []; t0 = performance.now();
    await page.goto(APP, { waitUntil: "commit" });
    await page.waitForSelector("input[type=email]", { timeout: 120000 });
    const ev = { maske: Math.round(performance.now() - t0) };
    const bisMaske = { n: statisch.length, gz: statisch.reduce((a, x) => a + x.b, 0), dateien: statisch.map((x) => x.k) };
    let bis;
    if (!rolle) { await ruhe(() => statisch.length + reqs.length); ev.ruhe = Math.round(performance.now() - t0) - 1500; bis = 1e9; }
    else {
      const konto = KONTEN.find((k) => k.drole === rolle); if (!konto) kaputt("profil", rolle);
      if (rolle !== "mitarbeiter") await page.getByText("Disposition", { exact: true }).first().click().catch(() => {});
      await page.fill("input[type=email]", konto.email); await page.fill("input[type=password]", PASSWORT);
      await page.evaluate(() => document.querySelector("form button[type=submit]").click());
      ev.klick = Math.round(performance.now() - t0);
      const ende = performance.now() + Number(arg("geduld", 60000));
      while (performance.now() < ende) { const z = await page.evaluate(zustand).catch(() => null); const dt = Math.round(performance.now() - t0);
        if (z && !z.maske && !z.boot && z.nav && ev.menue == null) ev.menue = dt;
        if (z && !z.maske && !z.boot && z.nav && !z.laedt) { ev.bedienbar = dt; break; } await warten(25); }
      bis = ev.bedienbar ?? 1e9;
      if (ev.bedienbar == null) ev.haengt = await page.evaluate(() => ({ nav: [...document.querySelectorAll("nav")].map((n) => n.className), boot: !!document.querySelector(".boot"), text: ((document.body && document.body.innerText) || "").replace(/\s+/g, " ").slice(0, 400) })).catch((e) => String(e));
    }
    let deck = null;
    if (deckung) {
      const { result } = await cdp.send("Profiler.takePreciseCoverage");
      deck = [];
      for (const sc of result) { if (!sc.url.includes("/assets/")) continue; const f = path.join(DIST, new URL(sc.url).pathname); if (!fs.existsSync(f)) continue;
        const text = fs.readFileSync(f, "utf8"); const laenge = text.length; const g = GZ.get(f);
        const e = { f: path.basename(f), zeichen: laenge, genutzt: gedeckt(sc.functions, laenge), gz: g ? g.gz.length : 0 };
        // C2 · 11.11.2026 : avec --karte, les caractères non exécutés sont rendus à leur MODULE
        // source (sourcemap). C'est ce qui dit quel import statique charge du code que le
        // démarrage n'exécute pas — et donc à qui la correction appartient.
        if (flag("karte") && fs.existsSync(f + ".map")) {
          try { const karte = JSON.parse(fs.readFileSync(f + ".map", "utf8"));
            const { decodedMappings, TraceMap } = await import("@jridgewell/trace-mapping");
            e.module = nachModul(karte, text, marken(sc.functions, laenge), decodedMappings(new TraceMap(karte))).slice(0, Number(arg("module-zeilen", 25)));
          } catch (err) { e.module_fehler = String(err && err.message || err); }
        }
        deck.push(e); }
      deck.sort((a, b) => (b.zeichen - b.genutzt) - (a.zeichen - a.genutzt));
    }
    const nachlauf = rolle ? (await ruhe(() => statisch.length + reqs.length, 3000, 45000), { statisch: statisch.filter((x) => x.s > bis), reqs: reqs.filter((x) => x.s > bis) }) : null;
    await ctx.close();
    const st = statisch.filter((x) => x.s <= bis); const sb = reqs.filter((x) => x.s <= bis);
    const js = st.filter((x) => /\.m?js$/.test(x.k));
    return { ...ev, login_bis_bedienbar: ev.bedienbar != null ? ev.bedienbar - ev.klick : null, bis_maske: bisMaske,
      statisch_n: st.length, js_n: js.length, js_gz: js.reduce((a, x) => a + x.b, 0), js_roh: js.reduce((a, x) => a + x.roh, 0), statisch_gz: st.reduce((a, x) => a + x.b, 0),
      statisch: st.map((x) => ({ k: x.k, u: x.u, s: x.s, e: x.e, gz: x.b })), statisch_doppelt: doppelte(st.map((x) => ({ m: "GET", id: x.k }))),
      supabase_n: sb.length, supabase_gz: sb.reduce((a, x) => a + x.b, 0), supabase_doppelt: doppelte(sb), wellen: wellen(sb.filter((x) => x.s >= (ev.klick ?? 0))),
      supabase: sb.map((x) => ({ m: x.m, id: x.id.slice(0, 160), s: x.s, e: x.e, gz: x.b, st: x.st })), fehler: sb.filter((x) => x.st >= 400).map((x) => `${x.st} ${x.m} ${x.id.slice(0, 80)}`),
      nachlauf: nachlauf ? { statisch_n: nachlauf.statisch.length, statisch_gz: nachlauf.statisch.reduce((a, x) => a + x.b, 0), supabase_n: nachlauf.reqs.length, dateien: nachlauf.statisch.map((x) => x.k), supabase_doppelt: doppelte(reqs) } : null,
      deckung: deck, fremd: fremd.length };
  }

  let code = 0;
  try {
    // Course d'échauffement (comme boot-zeit) : le monde frais porte des rattrapages uniques.
    const v = await lauf("master", 1440); console.error(`[échauffement] master : utilisable ${v.bedienbar} ms`);
    const faelle = [{ name: "connexion", rolle: null, breite: 1440 }, { name: "connexion", rolle: null, breite: 390 }, ...PROFILS.map((p) => ({ name: p.rolle, ...p }))];
    for (const c of faelle) {
      const l = []; for (let i = 0; i < LAEUFE; i++) l.push(await lauf(c.rolle, c.breite));
      const d = flag("ohne-deckung") ? null : await lauf(c.rolle, c.breite, { deckung: true });
      const e = l[0];
      const fall = { name: c.name, breite: c.breite, maske: median(l.map((x) => x.maske)), bedienbar: median(l.map((x) => x.bedienbar)), login_bis_bedienbar: median(l.map((x) => x.login_bis_bedienbar)), ruhe: median(l.map((x) => x.ruhe)),
        alle_bedienbar: l.map((x) => x.bedienbar), bis_maske: e.bis_maske, statisch_n: e.statisch_n, js_n: e.js_n, js_gz: e.js_gz, js_roh: e.js_roh, statisch_gz: e.statisch_gz, statisch: e.statisch, statisch_doppelt: e.statisch_doppelt,
        supabase_n: median(l.map((x) => x.supabase_n)), supabase_gz: e.supabase_gz, supabase_doppelt: e.supabase_doppelt, wellen: median(l.map((x) => x.wellen)), supabase: e.supabase, fehler: e.fehler, nachlauf: e.nachlauf,
        deckung: d && d.deckung, fremd: Math.max(...l.map((x) => x.fremd), d ? d.fremd : 0) };
      aus.faelle.push(fall);
      if (c.rolle && fall.bedienbar == null) { code = 1; console.error(`[${c.name}/${c.breite}] N'ARRIVE PAS à « utilisable » : ` + JSON.stringify(l.map((x) => x.haengt)[0])); }
      console.error(`[${c.name}/${c.breite}] masque ${fall.maske} ms` + (c.rolle ? `, utilisable ${fall.bedienbar} ms` : `, repos ${fall.ruhe} ms`) + `, ${fall.statisch_n} statiques, JS ${kb(fall.js_gz)} KB gz, Supabase ${fall.supabase_n}`);
    }
  } catch (e) { await browser.close(); server.close(); await db.close(); kaputt("parcours", e); }
  await browser.close(); server.close(); await db.close();
  if (arg("json")) fs.writeFileSync(arg("json"), JSON.stringify(aus, null, 1));

  console.log(`\nDÉMARRAGE (médiane de ${LAEUFE}, RTT ${RTT} ms, ${BW / 1e6} Mo/s, ${VERB} connexions, 390 = CPU ×${CPU} ; froid, sans SW)`);
  console.log("cas".padEnd(14), "larg.".padStart(5), "masque".padStart(7), "login→".padStart(7), "utilis.".padStart(8), "stat.".padStart(6), "JS n".padStart(5), "JS KB gz".padStart(9), "SB req".padStart(7), "SB KB".padStart(6), "vagues".padStart(7), "doubles".padStart(8));
  for (const f of aus.faelle) console.log(f.name.padEnd(14), String(f.breite).padStart(5), String(f.maske).padStart(7), String(f.login_bis_bedienbar ?? "–").padStart(7), String(f.bedienbar ?? f.ruhe).padStart(8), String(f.statisch_n).padStart(6), String(f.js_n).padStart(5), String(kb(f.js_gz)).padStart(9), String(f.supabase_n).padStart(7), String(kb(f.supabase_gz)).padStart(6), String(f.wellen).padStart(7), String(f.supabase_doppelt.reduce((a, x) => a + x.n - 1, 0)).padStart(8));
  for (const f of aus.faelle) {
    if (f.supabase_doppelt.length) console.log(`\nDOUBLES ${f.name}/${f.breite} :\n` + f.supabase_doppelt.map((x) => `  ×${x.n} ${x.k}`).join("\n"));
    if (f.deckung) { const z = f.deckung.reduce((a, x) => a + x.zeichen, 0); const g = f.deckung.reduce((a, x) => a + x.genutzt, 0);
      console.log(`\nCOUVERTURE ${f.name}/${f.breite} à « utilisable » : ${Math.round(100 * g / z)} % du JS chargé est exécuté (${kb(z - g)} KB bruts chargés sans servir)`);
      for (const x of f.deckung.slice(0, 8)) { console.log(`  ${String(Math.round(100 * x.genutzt / x.zeichen)).padStart(3)} % exécuté · ${String(kb(x.zeichen)).padStart(5)} KB brut · ${String(kb(x.gz)).padStart(5)} KB gz · ${x.f}`);
        if (x.module_fehler) console.log(`        (pas d'attribution : ${x.module_fehler})`);
        for (const d of x.module || []) console.log(`        ${String(kb(d.frei)).padStart(5)} KB non exécutés sur ${String(kb(d.zeichen)).padStart(5)} KB · ${d.q}`); } }
    if (flag("verbose")) console.log(`\nSTATIQUES ${f.name}/${f.breite} :\n` + f.statisch.map((x) => `  ${String(x.s).padStart(5)}-${String(x.e).padEnd(5)} ${String(kb(x.gz)).padStart(5)} KB ${x.k}${x.u && x.u !== "/" + x.k ? `   ← demandé : ${x.u}` : ""}`).join("\n") + (f.nachlauf ? `\n  — après « utilisable » : ${f.nachlauf.statisch_n} fichiers, ${kb(f.nachlauf.statisch_gz)} KB gz, ${f.nachlauf.supabase_n} requêtes Supabase` : ""));
  }
  if (aus.faelle.some((f) => f.fremd > 0)) kaputt("réseau", "requêtes vers l'extérieur");
  process.exit(code);
}
