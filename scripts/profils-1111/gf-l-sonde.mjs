#!/usr/bin/env node
// ============================================================
//  PROFILS-1111 · M2.p-gf-l · SONDE DE LENTEUR, écran par écran
//  Profil Geschäftsführung (chefin) / Admin (master).
//
//  LOCAL SEULEMENT : build de prod (vite build, adresse Supabase de banc),
//  monde de banc scripts/r33/boot-bank/welt.mjs (PGlite, toutes les migrations,
//  comptes p-rolle-<drole>@bank.test), double PostgREST pgrest.mjs.
//  Tout ce qui n'est ni l'app locale ni le double est ABANDONNÉ et compté
//  (« etranger » : il en faut 0). Aucune donnée réelle : DONNÉES INVENTÉES.
//
//  Pour chaque écran du menu (bouton [data-view]) :
//    pret     ms  clic → première image où l'adresse est celle de l'écran et
//                 où le contenu ne dit plus « Lädt … »
//    calme    ms  clic → dernière mutation du DOM avant 500 ms de silence
//                 (aucune requête en vol)
//    req      requêtes Supabase (nombre, octets bruts), doublons, liste
//    chunks   fichiers statiques chargés À L'OUVERTURE (nombre, octets gzip, noms)
//    commits  rendus React (onCommitFiberRoot) pendant l'ouverture
//    lt       tâches longues > 50 ms (nombre, somme, max)
//    dom      nœuds sous <main>, plus grand nombre d'enfants d'un même parent, lignes <tr>
//    frappe   une lettre dans le premier champ de recherche/filtre de l'écran :
//             commits, tâches longues, requêtes, ms jusqu'au calme
//
//    TZ=UTC node scripts/profils-1111/gf-l-sonde.mjs --dist <dir> [--rollen master,chefin]
//        [--geraete 1440,390] [--laeufe 5] [--cpu 4] [--ansichten a,b,c] [--json <fichier>] [--neu-bauen] [--detail] [--ma N] [--verbose]
//    --detail : ajoute l'URL entière de chaque requête du 1er passage (lecture du serveur derrière l'écran)
//  Sortie : JSON (médiane, min, max par écran × rôle × taille) ; code 0 = mesuré, 2 = banc cassé.
// ============================================================
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import zlib from "node:zlib";
import { execSync } from "node:child_process";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../r33/boot-bank/welt.mjs";
import { PgRest } from "../r33/boot-bank/pgrest.mjs";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const flag = (n) => process.argv.includes("--" + n);
const ROLLEN = String(arg("rollen", "master,chefin")).split(",");
const GERAETE = String(arg("geraete", "1440,390")).split(",");
const LAEUFE = Number(arg("laeufe", 5));
const CPU = Number(arg("cpu", 4));
const NUR = String(arg("ansichten", "")).split(",").filter(Boolean);
const DIST = path.resolve(arg("dist", path.join(process.env.BANK_TMP || "/tmp", "josan-gf-l-dist")));
const FAKE = "https://bank.supabase.co";
const HOST = "bank.staging.localhost";
const CHROME = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && fs.existsSync(p));
const GERAET = { 1440: { viewport: { width: 1440, height: 900 }, cpu: 1 }, 390: { viewport: { width: 390, height: 844 }, cpu: CPU, mobil: true } };
const STILLE = 500;

try {
  if (flag("neu-bauen") || !fs.existsSync(path.join(DIST, "index.html"))) {
    console.error("vite build → " + DIST);
    execSync(`npx vite build --outDir ${JSON.stringify(DIST)} --emptyOutDir`, { stdio: ["ignore", "ignore", "inherit"],
      env: { ...process.env, VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank", VITE_MA_SCHLANK: "aus" } });
  }
} catch (e) { console.error("BANC CASSÉ (build): " + e.message); process.exit(2); }

const warten = (ms) => new Promise((r) => setTimeout(r, ms));

// --- serveur statique (SPA, gzip) : pas de modèle de ligne, on mesure le calcul et le nombre, pas le débit ---
const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".woff2": "font/woff2", ".wasm": "application/wasm" };
const GZ = new Map();
let statisch = [];
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let f = path.join(DIST, p);
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  if (!GZ.has(f)) { const roh = fs.readFileSync(f); GZ.set(f, { roh: roh.length, gz: zlib.gzipSync(roh, { level: 6 }) }); }
  const { roh, gz } = GZ.get(f);
  statisch.push({ k: path.relative(DIST, f), b: gz.length, roh, t: performance.now() });
  res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream", "content-encoding": "gzip", "cache-control": "no-store" });
  res.end(gz);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const PORT = server.address().port;
const APP = `http://${HOST}:${PORT}/`;

let db;
const MA = Number(arg("ma", 0));   // --ma N : N Mitarbeiter inventés (« Bank Person NNN »), le volume que voit la GF ; 0 = monde de banc nu (5)
try { ({ db } = await weltBauen({ ma: MA, log: (s) => console.error("[welt] " + s) })); }
catch (e) { console.error("BANC CASSÉ (welt): " + e.message); process.exit(2); }
const nutzer = new Map(KONTEN.map((k) => [k.email, k]));

/** Dans la page : compteurs (commits React, tâches longues, mutations). Posé AVANT tout script de l'app. */
function initSkript() {
  const g = (window.__gfl = { commits: 0, lt: [], mut: 0, mutN: 0 });
  // Le crochet des outils React : react-dom l'appelle à chaque commit, même en build de prod.
  window.__REACT_DEVTOOLS_GLOBAL_HOOK__ = { supportsFiber: true, isDisabled: false, renderers: new Map(), inject() { return 1; }, checkDCE() {},
    onCommitFiberRoot() { g.commits++; }, onCommitFiberUnmount() {}, onPostCommitFiberRoot() {}, onScheduleFiberRoot() {}, setStrictMode() {} };
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) g.lt.push([e.startTime, e.duration]); }).observe({ type: "longtask", buffered: true }); } catch { /* pas de longtask */ }
  const start = () => { try { new MutationObserver((m) => { g.mut = performance.now(); g.mutN += m.length; }).observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true }); } catch { /* */ } };
  if (document.documentElement) start(); else document.addEventListener("readystatechange", start, { once: true });
}

const artefakte = { n: 0 };
const LAEDT = "Lädt …|Lade …|wird geladen|Wird geladen";

async function sitzung(drole, geraet, browser) {
  const konto = KONTEN.find((k) => k.drole === drole);
  if (!konto) throw new Error("rôle inconnu: " + drole);
  const g = GERAET[geraet];
  const rest = new PgRest(db, nutzer);
  const ctx = await browser.newContext({ viewport: g.viewport, isMobile: !!g.mobil, hasTouch: !!g.mobil, serviceWorkers: "block", locale: "de-DE", timezoneId: "Europe/Berlin" });
  const page = await ctx.newPage();
  await page.addInitScript(initSkript);
  if (g.cpu > 1) { const cdp = await ctx.newCDPSession(page); await cdp.send("Emulation.setCPUThrottlingRate", { rate: g.cpu }); }
  const reqs = []; const fremd = []; let imFlug = 0; let letzte = performance.now();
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
    const r = route.request(); const url = r.url();
    if (url.startsWith(`http://${HOST}:${PORT}`)) { letzte = performance.now(); return route.continue(); }
    if (!url.startsWith(FAKE)) { fremd.push(url.slice(0, 100)); return route.abort(); }
    imFlug++; const tAn = performance.now();
    let antwort;
    try { antwort = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); }
    catch (e) { antwort = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
    const u = new URL(url);
    // ARTEFACT DU DOUBLE (pas de l'app) : pgrest.mjs ne sait pas lire `alias:colonne->>champ` (select du Papierkorb) et
    // répond 400 ; react-query réessaie 3 fois (≈ 3 s de « Lädt … »). La table est vide dans le monde de banc : on rend [].
    if (antwort.status >= 400 && r.method() === "GET" && u.pathname === "/rest/v1/papierkorb" && /->>/.test(decodeURIComponent(u.search))) { antwort = { status: 200, body: "[]" }; artefakte.n++; }
    const bytes = Buffer.byteLength(antwort.body || "");
    const k = decodeURIComponent((/key=(?:eq|in)\.([^&]+)/.exec(u.search) || [])[1] || u.pathname.replace(/^\/(rest|auth)\/v1\//, ""));
    let bodyKey = "";
    try { const b = JSON.parse(r.postData() || "null"); const z = Array.isArray(b) ? b[0] : b; bodyKey = z ? String(z.key || z.p_key || (Array.isArray(z.p_keys) ? z.p_keys.slice(0, 3).join("+") + (z.p_keys.length > 3 ? "+…" + z.p_keys.length : "") : "")) : ""; } catch { /* pas de JSON */ }
    const sel = u.searchParams.get("select");
    reqs.push({ tAn, tAb: performance.now(), k: (bodyKey ? k + "[" + bodyKey + "]" : k).slice(0, 120), m: r.method(), roh: bytes, st: antwort.status, stern: r.method() === "GET" && u.pathname.startsWith("/rest/v1/") && !u.pathname.includes("/rpc/") && (!sel || sel === "*"),
      q: (u.pathname.replace(/^\/rest\/v1\//, "") + "?" + [...u.searchParams.keys()].sort().join("&")).slice(0, 160), voll: r.method() + " " + u.pathname + u.search + "|" + (r.postData() || "") });
    await route.fulfill({ status: antwort.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(antwort.headers || {}) }, body: antwort.body });
    imFlug--; letzte = performance.now();
  });
  /** Attend le silence : rien en vol, aucune requête ni mutation depuis STILLE ms. Rend l'instant (horloge de la page) de la dernière mutation. */
  const ruhe = async (maxMs = 20000) => {
    const ende = performance.now() + maxMs;
    while (performance.now() < ende) {
      const s = await page.evaluate(() => ({ jetzt: performance.now(), mut: window.__gfl.mut })).catch(() => null);
      if (s && imFlug === 0 && performance.now() - letzte > STILLE && s.jetzt - s.mut > STILLE) return { ok: true, mut: s.mut };
      await warten(50);
    }
    return { ok: false, mut: null };
  };
  const stand = () => page.evaluate(() => ({ jetzt: performance.now(), commits: window.__gfl.commits, lt: window.__gfl.lt.length }));
  const ltSeit = (i, t0, t1) => page.evaluate(([i, t0, t1]) => window.__gfl.lt.slice(i).filter(([s]) => s >= t0 - 1 && s <= t1 + 1).map(([, d]) => Math.round(d)), [i, t0, t1]);
  return { page, ctx, konto, reqs, fremd, ruhe, stand, ltSeit };
}

const dubl = (liste) => { const m = new Map(); for (const x of liste) m.set(x.voll, (m.get(x.voll) || 0) + 1); return [...m.values()].reduce((a, n) => a + (n > 1 ? n - 1 : 0), 0); };
const reqBild = (liste, ab = liste.length ? liste[0].tAn : 0) => ({ n: liste.length, octets: liste.reduce((a, x) => a + x.roh, 0), doublons: dubl(liste), select_etoile: liste.filter((x) => x.stern).length,
  erreurs: liste.filter((x) => x.st >= 400).length, liste: liste.map((x) => `${x.m} ${x.k} ${x.roh}`), urls: flag("detail") ? liste.map((x) => `+${Math.round(x.tAn - ab)}…${Math.round(x.tAb - ab)} ms ${x.st} ${x.voll.slice(0, 700)} → ${x.roh}`) : undefined });

async function lauf(drole, geraet, browser, ansichtenWunsch) {
  const s = await sitzung(drole, geraet, browser);
  const { page, reqs } = s;
  statisch = [];
  const t0 = performance.now();
  await page.goto(APP, { waitUntil: "commit" });
  await page.waitForSelector("input[type=email]", { timeout: 120000 });
  await page.getByText("Disposition", { exact: true }).first().click().catch(() => {});
  await page.fill("input[type=email]", s.konto.email);
  await page.fill("input[type=password]", PASSWORT);
  const klick = performance.now();
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  await page.waitForFunction(() => !document.querySelector("input[type=email]") && !document.querySelector(".boot") && !!document.querySelector("nav.side-nav, nav.tabbar"), null, { timeout: 120000, polling: 25 });
  const menue = performance.now();
  const r0 = await s.ruhe(40000);
  const b = await s.stand();
  const lt0 = await s.ltSeit(0, 0, b.jetzt);
  const aus = { boot: { maske: Math.round(klick - t0), menue: Math.round(menue - klick), calme: r0.ok ? Math.round(performance.now() - klick - STILLE) : null, commits: b.commits,
    lt_n: lt0.length, lt_somme: lt0.reduce((a, d) => a + d, 0), lt_max: Math.max(0, ...lt0), req: reqBild(reqs.slice()), chunks_n: statisch.length, chunks_gz: statisch.reduce((a, x) => a + x.b, 0), chunks_brut: statisch.reduce((a, x) => a + x.roh, 0),
    chunks: statisch.map((x) => `${x.k} ${x.b}`) }, ansichten: {} };
  const vorhanden = await page.evaluate(() => [...new Set([...document.querySelectorAll("nav.side-nav [data-view]")].map((x) => x.getAttribute("data-view")))]);
  aus.menu = vorhanden;
  const ziel = ansichtenWunsch.length ? ansichtenWunsch.filter((v) => vorhanden.includes(v)) : vorhanden;
  for (const v of ziel) {
    await s.ruhe(8000);
    const rI = reqs.length; const sI = statisch.length; const a = await s.stand(); const tKlick = performance.now();
    // Le clic et l'attente de « prêt » dans la page, à l'image près (rAF).
    const pret = await page.evaluate(([v, laedtRe]) => new Promise((fertig) => {
      const knopf = document.querySelector(`nav.side-nav [data-view="${v}"]`);
      if (!knopf) return fertig({ fehlt: true });
      const re = new RegExp(laedtRe); const tA = performance.now(); knopf.click();
      const schau = () => {
        const main = document.querySelector("main.main") || document.body;
        const an = knopf.isConnected ? knopf.classList.contains("on") : true;
        const laedt = re.test(main.innerText || "");
        if (an && !laedt && main.children.length) return fertig({ tA, pret: performance.now() - tA });
        if (performance.now() - tA > 30000) return fertig({ tA, pret: null, an, laedt });
        requestAnimationFrame(schau);
      };
      requestAnimationFrame(schau);
    }), [v, LAEDT]);
    if (pret.fehlt) { aus.ansichten[v] = { fehlt: true }; continue; }
    const r = await s.ruhe(20000);
    const e = await s.stand();
    const tEnde = r.mut != null ? Math.max(r.mut, pret.tA) : e.jetzt;
    const lt = await s.ltSeit(a.lt, pret.tA, tEnde);
    const st = statisch.slice(sI);
    const dom = await page.evaluate(() => { const main = document.querySelector("main.main") || document.body; let max = 0; let wo = "";
      const alle = main.querySelectorAll("*"); for (const el of alle) if (el.children.length > max) { max = el.children.length; wo = el.tagName.toLowerCase() + (el.className && typeof el.className === "string" ? "." + el.className.split(/\s+/).slice(0, 2).join(".") : ""); }
      return { noeuds: alle.length, max_enfants: max, parent: wo.slice(0, 60), tr: main.querySelectorAll("tr").length, pfad: location.pathname.slice(0, 60), an: (document.querySelector("nav.side-nav button.on[data-view]") || { getAttribute: () => "" }).getAttribute("data-view") }; });
    const m = { pret: pret.pret == null ? null : Math.round(pret.pret), calme: r.ok ? Math.round(tEnde - pret.tA) : null, commits: e.commits - a.commits,
      lt_n: lt.length, lt_somme: lt.reduce((x, d) => x + d, 0), lt_max: Math.max(0, ...lt), req: reqBild(reqs.slice(rI), tKlick), chunks_n: st.length, chunks_gz: st.reduce((x, y) => x + y.b, 0), chunks: st.map((x) => `${x.k} ${x.b}`), dom };
    // UNE FRAPPE dans le premier champ de recherche / filtre de l'écran.
    const feld = await page.evaluate(() => { const main = document.querySelector("main.main") || document.body;
      const sicht = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && !el.disabled && !el.readOnly; };
      const kand = [...main.querySelectorAll('input[type=search], input[type=text], input:not([type])')].filter(sicht);
      const el = kand.find((x) => /such|filter|find|name/i.test((x.placeholder || "") + " " + (x.getAttribute("aria-label") || "") + " " + (x.className || ""))) || null;
      if (!el) return null; el.setAttribute("data-gfl-feld", "1"); return { ph: (el.placeholder || el.getAttribute("aria-label") || "").slice(0, 40) }; });
    if (feld) {
      const rF = reqs.length; const f0 = await s.stand();
      const tF = await page.evaluate(() => performance.now());
      await page.focus('[data-gfl-feld="1"]').catch(() => {});
      await page.keyboard.type("e");
      const rr = await s.ruhe(10000);
      const f1 = await s.stand();
      const tFE = rr.mut != null ? Math.max(rr.mut, tF) : f1.jetzt;
      const ltF = await s.ltSeit(f0.lt, tF, tFE);
      m.frappe = { champ: feld.ph, calme: rr.ok ? Math.round(tFE - tF) : null, commits: f1.commits - f0.commits, lt_n: ltF.length, lt_somme: ltF.reduce((x, d) => x + d, 0), lt_max: Math.max(0, ...ltF), req_n: reqs.length - rF };
      await page.keyboard.press("Backspace").catch(() => {});
      await page.evaluate(() => { const el = document.querySelector('[data-gfl-feld="1"]'); if (el) el.removeAttribute("data-gfl-feld"); });
    }
    aus.ansichten[v] = m;
    if (flag("verbose")) console.error(`  ${v} pret ${m.pret} calme ${m.calme} commits ${m.commits} req ${m.req.n} lt ${m.lt_somme} dom ${m.dom.noeuds}${m.frappe ? " frappe " + m.frappe.calme + "/" + m.frappe.commits : ""} (${Math.round(performance.now() - t0)} ms)`);
  }
  aus.etranger = s.fremd.length; aus.etranger_urls = [...new Set(s.fremd.map((u) => u.split("?")[0]))].slice(0, 12);
  await s.ctx.close();
  return aus;
}

const med = (l) => { const a = l.filter((x) => x != null).sort((x, y) => x - y); if (!a.length) return null; return a[Math.floor((a.length - 1) / 2 + 0.5)] ?? a[0]; };
const dreier = (l) => { const a = l.filter((x) => x != null); return a.length ? { med: med(a), min: Math.min(...a), max: Math.max(...a) } : null; };
function verdichten(laeufe, pfad) {
  const hol = (o) => pfad.reduce((x, k) => (x == null ? x : x[k]), o);
  return dreier(laeufe.map(hol));
}
function bild(laeufe) {   // laeufe : mesures d'UN écran sur n passages
  const l = laeufe.filter((x) => x && !x.fehlt);
  if (!l.length) return { fehlt: true };
  const letzter = l[l.length - 1];
  const b = { n: l.length };
  for (const k of ["pret", "calme", "commits", "lt_n", "lt_somme", "lt_max", "chunks_n", "chunks_gz"]) b[k] = verdichten(l, [k]);
  b.req_n = verdichten(l, ["req", "n"]); b.req_octets = verdichten(l, ["req", "octets"]); b.req_doublons = verdichten(l, ["req", "doublons"]); b.select_etoile = verdichten(l, ["req", "select_etoile"]); b.req_erreurs = verdichten(l, ["req", "erreurs"]);
  if (letzter.dom) { b.dom_noeuds = verdichten(l, ["dom", "noeuds"]); b.dom_max_enfants = verdichten(l, ["dom", "max_enfants"]); b.dom_tr = verdichten(l, ["dom", "tr"]); b.dom_parent = letzter.dom.parent; b.actif = letzter.dom.an; b.chemin = letzter.dom.pfad; }
  if (l.some((x) => x.frappe)) { const f = l.filter((x) => x.frappe); b.frappe = { champ: f[0].frappe.champ }; for (const k of ["calme", "commits", "lt_n", "lt_somme", "lt_max", "req_n"]) b.frappe[k] = verdichten(f, ["frappe", k]); }
  // premier passage = à froid dans la session (les chunks ne se rechargent pas ensuite) : la liste vient du 1er
  b.req_liste = l[0].req.liste.slice(0, 60); if (l[0].req.urls) b.req_urls = l[0].req.urls; b.chunks = (l[0].chunks || []).slice(0, 40);
  return b;
}

const browser = await chromium.launch({ args: ["--no-sandbox", "--disable-background-networking", "--disable-component-update", "--disable-sync", "--disable-default-apps", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] });
const ergebnis = { quand: new Date().toISOString(), tete: (() => { try { return execSync("git rev-parse --short=10 HEAD").toString().trim(); } catch { return "?"; } })(),
  commande: "TZ=UTC node " + process.argv.slice(1).map((x) => path.relative(process.cwd(), x).startsWith("..") ? x : path.relative(process.cwd(), x) || x).join(" "),
  passages: LAEUFE, cpu_390: CPU, get artefacts_double_papierkorb() { return artefakte.n; }, mitarbeiter: MA || 5, silence_ms: STILLE, mesures: {} };
let kaputt = false;
for (const drole of ROLLEN) for (const geraet of GERAETE) {
  const laeufe = [];
  for (let i = 0; i < LAEUFE; i++) {
    try { const l = await lauf(drole, geraet, browser, NUR); laeufe.push(l);
      console.error(`${drole} ${geraet} passage ${i + 1}/${LAEUFE} : menu ${l.boot.menue} ms, ${Object.keys(l.ansichten).length} écrans, étranger ${l.etranger}`); }
    catch (e) { kaputt = true; console.error(`${drole} ${geraet} passage ${i + 1} CASSÉ : ${e.message.split("\n")[0]}`); }
  }
  if (!laeufe.length) continue;
  const namen = [...new Set(laeufe.flatMap((l) => Object.keys(l.ansichten)))];
  ergebnis.mesures[`${drole}@${geraet}`] = { menu: laeufe[0].menu, etranger: laeufe.reduce((a, l) => a + l.etranger, 0), etranger_urls: laeufe[0].etranger_urls,
    boot: { ...bild(laeufe.map((l) => ({ ...l.boot, pret: l.boot.menue }))), maske: dreier(laeufe.map((l) => l.boot.maske)), chunks_brut: dreier(laeufe.map((l) => l.boot.chunks_brut)) },
    ecrans: Object.fromEntries(namen.map((v) => [v, bild(laeufe.map((l) => l.ansichten[v]))])) };
}
await browser.close(); server.close();
const json = JSON.stringify(ergebnis, null, 1);
if (arg("json", null)) { fs.mkdirSync(path.dirname(path.resolve(arg("json"))), { recursive: true }); fs.writeFileSync(path.resolve(arg("json")), json); console.error("écrit : " + arg("json")); }
else console.log(json);
process.exit(kaputt && !Object.keys(ergebnis.mesures).length ? 2 : 0);
