// ============================================================
//  C2-VITESSE (22.12.2026, compte 2) — banc Chromium : démarrage et écran Lage de l'app montée.
//  Build local (adresses factices) + monde de banc PGlite (scripts/r33/boot-bank/welt.mjs grossi par ./gross.mjs, données
//  INVENTÉES) + double PostgREST (scripts/r33/boot-bank/pgrest.mjs). read_from = le monde + les clés --cles (« an »)
//  + --an k1,k2 ; --ohne k1,k2 absentes.
//  Par cas (profil × largeur × fuseau) : JS/CSS chargés (octets bruts, du disque) avant la connexion et jusqu'à la Lage
//  calme ; appels au double (méthode, chemin, rpc, début/fin relatifs au clic « connexion », temps serveur) ; appels en
//  DOUBLE (même méthode + adresse + corps) ; cascade (profondeur : un appel qui part après la fin d'un autre, à < 30 ms).
//  Rend « ERGEBNIS {json} » ; --json <fichier> : tout le détail.
//  node scripts/c2-vitesse/app.mjs --dist <dist> --cles <liste> [--an …] [--rollen chefin] [--breiten 390,1280] [--tz UTC,Europe/Berlin] [--laeufe 1]
//  Aucun réseau hors 127.0.0.1 ; aucun vrai nom, aucun montant.
// ============================================================
import fs from "node:fs";
import http from "node:http";
import zlib from "node:zlib";
const GZ = new Map();
import path from "node:path";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../r33/boot-bank/welt.mjs";
import { PgRest } from "../r33/boot-bank/pgrest.mjs";
import { weltGross } from "./gross.mjs";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const liste = (n, d) => String(arg(n, d) || "").split(",").map((x) => x.trim()).filter(Boolean);
const FAKE = "https://bank.supabase.co";
const HOST = "bank.staging.localhost";
const DIST = path.resolve(arg("dist", "dist"));
const ROLLEN = liste("rollen", "chefin");
const BREITEN = liste("breiten", "390,1280").map(Number);
const ZONEN = liste("tz", "UTC,Europe/Berlin");
const LAEUFE = Number(arg("laeufe", 1));
const ANS = liste("an", ""), OHNE = liste("ohne", "");
const BR_Q = arg("br") ? Number(arg("br")) : 0; let AE_VU = false;
// pré-compression sur disque (<dist>.br<q>/…), faite une fois avant le serveur : la qualité 11 à la volée dépasse les délais
const brPfad = (f) => path.join(DIST + ".br" + BR_Q, path.relative(DIST, f) + ".br");
const brLesen = (f) => { const z = brPfad(f); if (fs.existsSync(z) && fs.statSync(z).mtimeMs >= fs.statSync(f).mtimeMs) return fs.readFileSync(z);
  const b = zlib.brotliCompressSync(fs.readFileSync(f), { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: BR_Q, [zlib.constants.BROTLI_PARAM_SIZE_HINT]: fs.statSync(f).size } });
  fs.mkdirSync(path.dirname(z), { recursive: true }); fs.writeFileSync(z, b); return b; };
if (BR_Q) { const t0 = Date.now(); let n = 0; const gehen = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name);
  if (e.isDirectory()) gehen(f); else if (/\.(js|css|html|json|svg|mjs|wasm)$/.test(f)) { brLesen(f); n++; } } }; gehen(DIST); console.error(`[br${BR_Q}] ${n} fichiers prêts en ${Date.now() - t0} ms`); }
const BYTES = new Map();   // octets envoyés sur le fil, par chemin (compressés)
const warten = (ms) => new Promise((r) => setTimeout(r, ms));

const MIME = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm", ".pdf": "application/pdf", ".mjs": "text/javascript" };
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let f = path.join(DIST, p);
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  // --br <q> : brotli de qualité q (Cloudflare sert du brotli) ; sinon gzip ; --roh : sans compression ; tampons gardés en mémoire
  if (!AE_VU) { AE_VU = true; console.error("[accept-encoding] " + (req.headers["accept-encoding"] || "")); }
  if (BR_Q && /\bbr\b/.test(req.headers["accept-encoding"] || "") && /\.(js|css|html|json|svg|mjs|wasm)$/.test(f)) {
    let z = GZ.get("br:" + f); if (!z) { z = brLesen(f); GZ.set("br:" + f, z); }
    BYTES.set(p, z.length);
    res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream", "content-encoding": "br" }); res.end(z); return;
  }
  if (!process.argv.includes("--roh") && /gzip/.test(req.headers["accept-encoding"] || "") && /\.(js|css|html|json|svg|mjs|wasm)$/.test(f)) {
    let z = GZ.get(f); if (!z) { z = zlib.gzipSync(fs.readFileSync(f), { level: 6 }); GZ.set(f, z); }
    BYTES.set(p, z.length);
    res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream", "content-encoding": "gzip" }); res.end(z); return;
  }
  res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" });
  fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const APP = `http://${HOST}:${server.address().port}/`;
const { db } = await weltBauen({ log: (s) => console.error("[welt] " + s) });
console.error("[gross] " + JSON.stringify((await weltGross(db, 1)).n));
const cles = !arg("cles") ? [] : fs.readFileSync(path.resolve(arg("cles")), "utf8").split("\n").map((z) => z.trim()).filter((z) => z && !z.startsWith("#"));
const rf = ((await db.query("select value from public.app_config where key = 'read_from'")).rows[0] || {}).value || {};
for (const k of [...cles, ...ANS]) rf[k] = "an";
for (const k of OHNE) delete rf[k];
await db.query("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value", [JSON.stringify(rf)]);
console.error(`[read_from] ${Object.keys(rf).length} clés ; an : ${ANS.join(" ") || "—"} ; absentes : ${OHNE.join(" ") || "—"}`);
const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
const browser = await chromium.launch({ args: ["--no-sandbox", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] });
const groesse = (url) => { try { const f = path.join(DIST, decodeURIComponent(new URL(url).pathname)); return fs.statSync(f).size; } catch { return 0; } };
const kurzUrl = (u) => { const x = new URL(u); const rpc = x.pathname.match(/\/rpc\/([^/?]+)/); return rpc ? "rpc:" + rpc[1] : x.pathname.replace(/^\/rest\/v1\//, "rest:").replace(/^\/auth\/v1\//, "auth:").replace(/^\/storage\/v1\//, "storage:") + (x.searchParams.get("key") ? "?key=" + x.searchParams.get("key") : x.searchParams.get("key") === null && x.search ? "?" + [...x.searchParams.keys()].slice(0, 3).join("&") : ""); };

async function fall(drole, breite, tz) {
  const konto = KONTEN.find((k) => k.drole === drole);
  const rest = new PgRest(db, nutzer);
  const tel = breite < 600;
  const ctx = await browser.newContext({ viewport: { width: breite, height: tel ? 844 : 900 }, serviceWorkers: "block", reducedMotion: "reduce", deviceScaleFactor: 1, isMobile: tel, hasTouch: tel, timezoneId: tz, locale: "de-DE" });
  const page = await ctx.newPage();
  const fehler = [], wer = {};
  if (arg("initiator")) {   // qui demande chaque .js (pile d'appel, CDP)
    const cdp = await ctx.newCDPSession(page); await cdp.send("Network.enable");
    cdp.on("Network.requestWillBeSent", (e) => { if (!/\.js$/.test(e.request.url)) return; const st = e.initiator && e.initiator.stack;
      const fr = []; for (let s0 = st; s0 && fr.length < 6; s0 = s0.parent) for (const f of s0.callFrames || []) if (fr.length < 6) fr.push(`${f.functionName || "?"}@${f.url.split("/").pop()}:${f.lineNumber}:${f.columnNumber}`);
      wer[new URL(e.request.url).pathname] = (e.initiator.type || "") + " " + (e.initiator.url ? e.initiator.url.split("/").pop() : "") + " " + fr.join(" < "); });
  }
  if (arg("drossel")) {   // --drossel cpu,kbit,rtt : téléphone simulé (CDP), ex. 4,9000,60
    const [cpu, kbit, rtt] = String(arg("drossel")).split(",").map(Number);
    const c2 = await ctx.newCDPSession(page); await c2.send("Emulation.setCPUThrottlingRate", { rate: cpu || 1 });
    await c2.send("Network.enable"); await c2.send("Network.emulateNetworkConditions", { offline: false, latency: rtt || 0, downloadThroughput: (kbit || 0) * 128, uploadThroughput: (kbit || 0) * 128 });
  }
  page.on("pageerror", (e) => fehler.push(String(e && e.message).slice(0, 160)));
  if (arg("wer-laedt")) {   // essai : la pile JS au moment où un <link> vers ce chunk est posé (le préchargement de Vite cache l'initiateur)
    await page.addInitScript((muster) => { const orig = Node.prototype.appendChild; window.__werLaedt = [];
      Node.prototype.appendChild = function (k) { try { if (k && k.tagName === "LINK" && String(k.href || "").includes(muster)) window.__werLaedt.push(String(new Error().stack).split("\n").slice(2, 12).join(" | ")); } catch {} return orig.call(this, k); }; }, arg("wer-laedt"));
    page.on("console", () => {});
  }
  await ctx.routeWebSocket(/.*/, (ws) => {
    ws.onMessage((roh) => {
      let m; try { m = JSON.parse(String(roh)); } catch { return; }
      const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
      const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
      if (event === "phx_join") antwort({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) });
      else if (event === "heartbeat" || event === "access_token" || event === "phx_leave") antwort({});
    });
  });
  let T0 = performance.now(), imFlug = 0, letzte = performance.now(), phase = "vor";
  const assets = [], rufe = [];
  await ctx.route("**/*", async (route) => {
    const rq = route.request(); const url = rq.url();
    if (url.startsWith(APP.slice(0, -1))) {
      if (/\.(js|css|wasm)$/.test(new URL(url).pathname)) assets.push({ phase, url: new URL(url).pathname, bytes: groesse(url), t: Math.round(performance.now() - T0) });
      letzte = performance.now(); return route.continue();
    }
    if (!url.startsWith(FAKE)) return route.abort();
    imFlug++;
    const r = { phase, m: rq.method(), u: kurzUrl(url), voll: url, body: rq.postData() || "", start: Math.round(performance.now() - T0) };
    rufe.push(r);
    const s0 = performance.now(); let a;
    try { a = await rest.behandeln({ method: rq.method(), url, headers: rq.headers(), body: rq.postData() }); }
    catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
    r.server = Math.round(performance.now() - s0);   // PGlite sert un appel à la fois : attente comprise
    r.status = a.status; r.bytes = (a.body || "").length;
    await route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body }).catch(() => {});
    r.ende = Math.round(performance.now() - T0);
    imFlug--; letzte = performance.now();
  });
  const ruhe = async (stille = 1500, max = 30000) => { const ende = performance.now() + max; await warten(200);
    while (performance.now() < ende) { if (!imFlug && performance.now() - letzte > stille) return; await warten(50); } };
  T0 = performance.now();
  await page.goto(APP + "lage", { waitUntil: "domcontentloaded" });
  await page.waitForSelector("input[type=email]", { timeout: 120000 });
  const tLogin = Math.round(performance.now() - T0);
  await ruhe(800, 10000);
  if (arg("vorlade-login")) await page.evaluate((muster) => {   // essai : modulepreload au repos de l'écran de connexion (rien de livré)
    for (const m of muster.split(",")) { const l = document.createElement("link"); l.rel = "modulepreload"; l.href = "/assets/" + m; document.head.appendChild(l); }
  }, arg("vorlade-login"));
  if (arg("tippen")) await warten(Number(arg("tippen")));   // temps de frappe simulé (des deux côtés de la comparaison)
  await page.getByText("Disposition", { exact: true }).first().click().catch(() => {});
  await page.fill("input[type=email]", konto.email);
  await page.fill("input[type=password]", PASSWORT);
  let prof = null;
  if (arg("trace")) await browser.startTracing(page, { path: arg("trace"), categories: ["devtools.timeline", "v8", "v8.execute", "disabled-by-default-devtools.timeline", "blink", "loading"] });
  if (arg("profil")) { prof = await ctx.newCDPSession(page); await prof.send("Profiler.enable"); await prof.send("Profiler.setSamplingInterval", { interval: 500 }); await prof.send("Profiler.start"); }
  if (arg("vorlade-klick")) await page.evaluate((muster) => {   // essai : demande ces fichiers dès le clic (modulepreload / preload css)
    const namen = performance.getEntriesByType("resource").map((e) => e.name);
    for (const m of muster.split(",")) { const l = document.createElement("link"); const css = m.endsWith(".css"); l.rel = css ? "preload" : "modulepreload"; if (css) l.as = "style"; l.href = "/assets/" + m; document.head.appendChild(l); }
  }, arg("vorlade-klick"));
  let cssCdp = null; let cssPruef = null;
  if (arg("css-ersatz")) {   // essai : la feuille de l'app remplacée par un sous-ensemble (mesure du gain, rien de livré)
    const ersatz = fs.readFileSync(arg("css-ersatz"), "utf8");
    await page.evaluate((e) => { const d = Object.getOwnPropertyDescriptor(Node.prototype, "textContent");
      Object.defineProperty(Node.prototype, "textContent", { configurable: true, get: d.get, set(v) { if (this.id === "josan-app-stil" && typeof v === "string" && v.length > 1e6) v = e; return d.set.call(this, v); } }); }, ersatz);
  }
  if (arg("css-nutzung")) { cssCdp = await ctx.newCDPSession(page); await cssCdp.send("DOM.enable"); await cssCdp.send("CSS.enable"); await cssCdp.send("CSS.startRuleUsageTracking"); }
  // temps CPU du fil principal entre le clic et la Lage (CDP Performance.getMetrics : moins bruité que l'horloge)
  const perfCdp = await ctx.newCDPSession(page); await perfCdp.send("Performance.enable");
  const metriken = async () => Object.fromEntries((await perfCdp.send("Performance.getMetrics")).metrics.filter((m) => /^(ScriptDuration|TaskDuration|LayoutDuration|RecalcStyleDuration|JSHeapUsedSize)$/.test(m.name)).map((m) => [m.name, m.value]));
  const mVor = await metriken();
  phase = "nach"; const T1 = performance.now();
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  try { await page.waitForFunction(() => !document.querySelector("input[type=email]") && !document.querySelector(".boot"), null, { timeout: 120000 }); }
  catch (e) { if (arg("bild")) await page.screenshot({ path: arg("bild") }); console.error("[offen] " + rufe.filter((r) => r.ende === undefined).map((r) => r.u).join(" ")); throw e; }
  const tDrin = Math.round(performance.now() - T1);
  try { await page.waitForSelector('[data-anker="lage.schirm"]', { state: "attached", timeout: (arg("css-nutzung") || arg("css-pruefen")) ? 15000 : 60000 }); }
  catch (e) { if (arg("css-nutzung") || arg("css-pruefen")) { console.error("[css] pas de Lage pour " + drole + " : premier écran pris au calme"); } else { if (arg("bild")) await page.screenshot({ path: arg("bild") }); console.error("[pfad] " + await page.evaluate(() => location.pathname + " " + document.body.innerText.slice(0, 300).replace(/\s+/g, " "))); throw e; } }
  const tLage = Math.round(performance.now() - T1);
  if (arg("wer-laedt")) console.error("[wer-laedt] " + JSON.stringify(await page.evaluate(() => window.__werLaedt || [])));
  const mNach = await metriken();
  const cpu = Object.fromEntries(Object.keys(mNach).map((k) => [k, /Size$/.test(k) ? Math.round((mNach[k] - mVor[k]) / 1048576) : Math.round((mNach[k] - mVor[k]) * 1000)]));
  // perf:css_kritisch_1221 : les règles de la feuille de l'app qui touchent VRAIMENT un élément (ou son ::before/::after…),
  // par CSS.getMatchedStylesForNode — la couverture de Chromium (ruleUsage) en oublie. Rend des positions (début du sélecteur).
  const trefferSammeln = async () => {
    const tx = await page.evaluate(() => { const el = document.getElementById("josan-app-stil"); return el ? el.textContent : ""; });
    if (!tx) return [];
    const postcss = (await import("node:module")).createRequire(import.meta.url)("postcss");
    const zeilen = [0]; for (let i = 0; i < tx.length; i++) if (tx[i] === "\n") zeilen.push(i + 1);
    const liste = []; postcss.parse(tx).walkRules((r) => {
      const kette = []; let sel = r.selector;
      for (let q = r.parent; q && q.type !== "root"; q = q.parent) { if (q.type === "atrule") kette.unshift([q.name.toLowerCase(), q.params]); else if (q.type === "rule") sel = sel.includes("&") ? sel.replace(/&/g, q.selector) : q.selector + " " + sel; }
      if (kette.some(([n]) => /keyframes$/.test(n))) return;
      liste.push([zeilen[r.source.start.line - 1] + r.source.start.column - 1, sel, kette]); });
    return page.evaluate((liste) => {
      const PSEUDO_EL = /::?(before|after|first-line|first-letter)\b|::[a-z-]+(\([^)]*\))?/gi;
      const ZUSTAND = /:(hover|focus-visible|focus-within|focus|active|visited|target)\b/gi;
      const aus = []; const mq = new Map();
      const bed = ([n, p]) => { if (n === "media") { if (!mq.has(p)) mq.set(p, matchMedia(p).matches); return mq.get(p); } if (n === "supports") { try { return CSS.supports(p); } catch { return false; } } return true; };
      for (const [o, sel, kette] of liste) {
        if (!kette.every(bed)) continue;
        const s = sel.replace(PSEUDO_EL, "").replace(ZUSTAND, "").split(",").map((t) => t.trim() || "*").join(",");
        let m = false; try { m = !!document.querySelector(s); } catch { m = false; }
        if (m) aus.push(o);
      }
      return aus;
    }, liste);
  };
  const trefferLage = cssCdp ? await trefferSammeln() : [];
  if (arg("trace")) await browser.stopTracing();
  if (prof) { const { profile } = await prof.send("Profiler.stop"); fs.writeFileSync(arg("profil"), JSON.stringify(profile)); }
  await ruhe(3000, 90000);
  if (arg("css-pruefen")) {   // preuve perf:css_kritisch_1221 : feuille entière vs feuille critique, styles calculés de chaque élément
    const { teilmenge } = await import("./css-teilmenge.mjs");
    const gen = JSON.parse(fs.readFileSync(arg("css-pruefen"), "utf8"));
    const voll = await page.evaluate(() => { const el = document.getElementById("josan-app-stil"); return el ? el.textContent : ""; });
    const { css: krit } = teilmenge(voll, gen.regeln);
    const bild = () => page.evaluate(() => { const aus = []; const els = document.querySelectorAll("body *"); let i = 0;
      for (const el of els) { i++; for (const ps of [null, "::before", "::after"]) { const cs = getComputedStyle(el, ps); let t = ""; for (let k = 0; k < cs.length; k++) { const n = cs[k]; t += n + ":" + cs.getPropertyValue(n) + ";"; } aus.push(t); } }
      return { n: i, aus }; });
    const a = await bild();
    await page.evaluate((k) => { document.getElementById("josan-app-stil").textContent = k; }, krit);
    const b = await bild();
    await page.evaluate((v) => { document.getElementById("josan-app-stil").textContent = v; }, voll);
    let diff = 0; const bsp = [];
    if (a.n !== b.n) diff = -1; else for (let i = 0; i < a.aus.length; i++) if (a.aus[i] !== b.aus[i]) { diff++; if (bsp.length < 5) { const x = a.aus[i].split(";"), y = b.aus[i].split(";"); bsp.push({ i: Math.floor(i / 3), ps: i % 3, d: x.filter((v, j) => v !== y[j]).slice(0, 4) }); } }
    // diagnostic : les règles de la feuille entière qui touchent un élément différent et manquent à la critique
    const { alleSchluessel, regelSchluessel } = await import("./css-teilmenge.mjs");
    const kritSet = new Set(alleSchluessel(krit));
    const diffIdx = []; if (diff > 0) for (let i = 0; i < a.aus.length; i++) if (a.aus[i] !== b.aus[i]) diffIdx.push(Math.floor(i / 3));
    const fehlend = diff > 0 ? await page.evaluate(({ idx }) => {
      const els = [...document.querySelectorAll("body *")].filter((_, i) => idx.includes(i));
      const sheet = document.getElementById("josan-app-stil").sheet; const aus = new Set();
      const lauf = (rules, kette) => { for (const r of rules) {
        if (r.type === 1) { const sel = r.selectorText; for (const el of els) { let m = false; try { m = el.matches(sel.replace(/::?(before|after|placeholder|marker|selection|-webkit-[a-z-]+)/g, "")); } catch { m = false; } if (m) { aus.add(JSON.stringify([kette, sel])); break; } } if (r.cssRules && r.cssRules.length) lauf(r.cssRules, [...kette, sel]); }
        else if (r.cssRules && r.type !== 7) { const cond = r.conditionText || r.media && r.media.mediaText || ""; if (r.type === 4 && !matchMedia(cond).matches) continue; lauf(r.cssRules, [...kette, "@" + (r.type === 4 ? "media" : r.type === 12 ? "supports" : "x") + " " + cond]); } } };
      lauf(sheet.cssRules, []); return [...aus].map((x) => JSON.parse(x)); }, { idx: [...new Set(diffIdx)] }) : [];
    const postcss = (await import("node:module")).createRequire(import.meta.url)("postcss");
    const vollRegeln = []; postcss.parse(voll).walkRules((r) => vollRegeln.push({ k: regelSchluessel(r), sel: r.selector }));
    const norm = (x) => x.replace(/\s+/g, " ").trim();
    const fehlt = []; for (const [, sel] of fehlend) { const t = vollRegeln.filter((r) => norm(r.sel) === norm(sel) || norm(r.sel).replace(/\s*([>+~,])\s*/g, "$1") === norm(sel).replace(/\s*([>+~,])\s*/g, "$1")); if (!t.some((r) => kritSet.has(r.k))) fehlt.push(sel + (t.length ? "" : "  (non retrouvée dans le texte)")); }
    cssPruef = { elemente: a.n, diff, krit: krit.length, voll: voll.length, bsp, fehlt };
    if (fehlt.length) console.error(`[css-pruefen] ${drole}|${breite} règles manquantes (${fehlt.length}) : ` + fehlt.slice(0, 12).join(" ‖ "));
    console.error(`[css-pruefen] ${drole}|${breite} : ${a.n} éléments × 3 ; différences ${diff} ; critique ${krit.length} car. / entière ${voll.length}` + (bsp.length ? " " + JSON.stringify(bsp).slice(0, 600) : ""));
  }
  if (cssCdp) {   // couverture de la feuille de l'app (#josan-app-stil) : règles utilisées à la Lage, au calme
    const { ruleUsage } = await cssCdp.send("CSS.stopRuleUsageTracking");
    const tx = await page.evaluate(() => { const el = document.getElementById("josan-app-stil"); return el ? el.textContent : ""; });
    const ids = new Map(); for (const u of ruleUsage) { const k = u.styleSheetId; if (!ids.has(k)) ids.set(k, []); ids.get(k).push(u); }
    let best = null; for (const [id, l] of ids) { const { text } = await cssCdp.send("CSS.getStyleSheetText", { styleSheetId: id }).catch(() => ({ text: "" })); if (text.length === tx.length && (!best || l.length > best.l.length)) best = { id, l }; }
    const l = best ? best.l : []; const benutzt = l.filter((u) => u.used);
    const treffer = [...new Set([...trefferLage, ...(await trefferSammeln())])];
    fs.writeFileSync(arg("css-nutzung").replace(/\.json$/, "") + `-${drole}-${breite}.json`, JSON.stringify({ text: tx, laenge: tx.length, regeln: l.length, benutzt: benutzt.map((u) => [u.startOffset, u.endOffset]), treffer }));
    console.log(`[css] ${drole}|${breite} : règles touchant un élément (Lage + calme) ${treffer.length}`);
    console.log(`[css] feuille ${tx.length} car. ; règles suivies ${l.length} ; utilisées ${benutzt.length} (${benutzt.reduce((a, u) => a + u.endOffset - u.startOffset, 0)} car.)`);
  }
  const tRuhe = Math.round(letzte - T1);
  await ctx.close();
  // relatif au clic
  const off = Math.round(T1 - T0);
  for (const r of rufe) { r.start -= off; r.ende -= off; }
  for (const a of assets) a.t -= off;
  const nach = rufe.filter((r) => r.phase === "nach");
  const schluessel = (r) => r.m + " " + r.voll + " " + r.body;
  const zaehl = new Map(); for (const r of nach) zaehl.set(schluessel(r), (zaehl.get(schluessel(r)) || 0) + 1);
  const doppelt = [...zaehl.entries()].filter(([, n]) => n > 1).map(([k, n]) => ({ n, was: k.slice(0, 200).replace(FAKE, "") }));
  // cascade : profondeur = 1 + max(profondeur d'un appel fini < 30 ms avant mon départ)
  const sortiert = [...nach].sort((a, b) => a.start - b.start);
  for (const r of sortiert) { const vor = sortiert.filter((x) => x !== r && x.ende <= r.start && r.start - x.ende < 30); r.tiefe = 1 + Math.max(0, ...vor.map((x) => x.tiefe || 1)); }
  const proName = {}; for (const r of nach) { const k = r.u; proName[k] = proName[k] || { n: 0, server: 0 }; proName[k].n++; proName[k].server += r.server || 0; }
  const js = (ph) => assets.filter((a) => a.phase === ph && a.url.endsWith(".js"));
  return {
    tLogin, tDrin, tLage, tRuhe, cpu, fehler, wer, cssPruef,
    vorJs: { n: js("vor").length, bytes: js("vor").reduce((s, a) => s + a.bytes, 0), liste: js("vor").map((a) => `${a.url} ${a.bytes}`) },
    nachJsBisLage: { n: js("nach").filter((a) => a.t <= tLage).length, bytes: js("nach").filter((a) => a.t <= tLage).reduce((s, a) => s + a.bytes, 0) },
    nachJs: { n: js("nach").length, bytes: js("nach").reduce((s, a) => s + a.bytes, 0), liste: js("nach").map((a) => `${a.t} ${a.url} ${a.bytes}`) },
    vorRufe: rufe.filter((r) => r.phase === "vor").length,
    rufe: nach.length, rufeBisLage: nach.filter((r) => r.start <= tLage).length, serverSumme: nach.reduce((s, r) => s + (r.server || 0), 0),
    tiefe: Math.max(0, ...nach.map((r) => r.tiefe || 0)), doppelt, doppeltZahl: doppelt.reduce((s, d) => s + d.n - 1, 0),
    proName: Object.entries(proName).sort((a, b) => b[1].server - a[1].server).map(([k, v]) => `${k} ×${v.n} ${v.server}ms`),
    detail: nach.map((r) => `${r.start}-${r.ende} t${r.tiefe} ${r.m} ${r.u} s${r.server} ${r.status} ${r.bytes}B`),
  };
}

const aus = {};
let verpasst = 0;   // passages ratés (le hasard du banc : l'app part ailleurs que la Lage) : notés, refaits, jamais comptés
for (const r of ROLLEN) for (const b of BREITEN) for (const tz of ZONEN) for (let l = 0, versuch = 0; l < LAEUFE; l++) {
  const k = `${r}|${b}|${tz}|${l}`;
  try { aus[k] = await fall(r, b, tz); }
  catch (e) { verpasst++; console.error(`[${k}] RATÉ (${String(e && e.message).split("\n")[0].slice(0, 120)})`);
    for (const c of browser.contexts()) await c.close().catch(() => {});
    if (++versuch <= LAEUFE) l--; continue; }
  const x = aus[k];
  console.error(`[${k}] login ${x.tLogin} ms ; drin ${x.tDrin} ms ; Lage ${x.tLage} ms ; calme ${x.tRuhe} ms ; JS avant ${x.vorJs.n}/${(x.vorJs.bytes / 1e6).toFixed(2)} Mo, après ${x.nachJs.n}/${(x.nachJs.bytes / 1e6).toFixed(2)} Mo ; appels ${x.rufe} (avant Lage ${x.rufeBisLage}), doubles ${x.doppeltZahl}, cascade ${x.tiefe}, serveur Σ ${x.serverSumme} ms ; err ${x.fehler.length}`);
}
await browser.close(); server.close();
if (arg("json")) fs.writeFileSync(arg("json"), JSON.stringify(aus, null, 1));
console.log("ERGEBNIS " + JSON.stringify(Object.fromEntries(Object.entries(aus).map(([k, x]) => [k, { tLage: x.tLage, script: x.cpu && x.cpu.ScriptDuration, task: x.cpu && x.cpu.TaskDuration, tRuhe: x.tRuhe, vorJs: x.vorJs.bytes, nachJs: x.nachJs.bytes, rufe: x.rufe, doppelt: x.doppeltZahl, tiefe: x.tiefe, fehler: x.fehler.length }]))));
console.log("DRAHT " + JSON.stringify({ verpasst, dateien: BYTES.size, bytes: [...BYTES.values()].reduce((a, b) => a + b, 0), br: BR_Q || null }));
process.exit(0);
