#!/usr/bin/env node
// ============================================================
//  R3.4 · LOHN-PERF · DIE LOHN-BANK (27.10.2026).
//
//  Owner: « dans le module Lohn tout est toujours très lent … très très lent ».
//  Mesure CHAQUE vue du module Lohn, pour lohn, chefin et master, dans la
//  GEBAUTE App (vite build, Schein-Staging https://bank.supabase.co) sur la
//  monde VT2609 (welt.mjs : 120 MA, 26 semaines), l'horloge du navigateur au
//  10.12.2026 09:00 (la fenêtre du VT2609). Le double PostgREST est celui de la
//  Boot-Bank (r33/pgrest.mjs) ; même modèle de réseau : 6 connexions,
//  RTT (Vorgabe 250 ms) + temps PGlite + octets/bande passante.
//
//  Par vue, à partir du CLIC :
//    erst_ms   premier dessin utile (le contenu de <main> a changé, sans squelette)
//    bereit_ms données prêtes : plus de requête en vol, plus de squelette, et
//              <main> stable 1,5 s — l'instant du dernier changement
//    lt_max    la plus longue tâche (> 50 ms) — une interaction bloquée
//    req / kb  requêtes et octets ; schreib = écritures sans geste (règle ohne-Geste)
//    zeilen    plus grande liste (<tr> dans <main>)
//  et le TEXTE de la vue (normalisé) → --texte <datei> : le banc des résultats
//  identiques compare deux passages (avant/après) au mot près.
//
//    node scripts/r34/lohn-bank/bank.mjs [--rollen lohn,chefin,master] [--rtt 250]
//        [--cpu 1] [--json <datei>] [--texte <datei>] [--ansichten <regex>] [--dist <dir>] [--neu-bauen]
// ============================================================
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { execSync } from "node:child_process";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "./welt.mjs";
import { PgRest } from "../../r33/boot-bank/pgrest.mjs";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const flag = (n) => process.argv.includes("--" + n);
const RTT = Number(arg("rtt", 250));
const BW = Number(arg("bw", 2e6));
const VERB = Number(arg("verbindungen", 6));
const CPU = Number(arg("cpu", 1));
const ROLLEN = String(arg("rollen", "lohn,chefin,master")).split(",");
const DIST = path.resolve(arg("dist", path.join(process.env.BANK_TMP || "/tmp", "josan-lohn-bank-dist")));
const FAKE = "https://bank.supabase.co";
const UHR = new Date(arg("uhr", "2026-12-10T09:00:00+01:00"));

// Les vues du module Lohn : entrées du menu, et les onglets à l'intérieur.
const ANSICHTEN = [
  { menue: "Lohn", tabSel: ".lohn-bar .seg2 button", tabs: ["Lohn-Monat", "Mitarbeiter-Verlauf", "Nachweis", "Büro", "Abzüge", "Klärung", "Konditionen"] },
  { menue: "Lohnabrechnungen" },
  { menue: "Lohn-Monat", tabSel: "main.main .seg2 button", tabs: ["Alle Mitarbeiter", "Mitarbeiter-Verlauf", "Zuschläge & Feiertage", "Zeiterfassung"] },
  { menue: "Stundenlöhne" },
  { menue: "Bestätigungen" },
  { menue: "Durchführung", tabSel: "[data-anker=df-volet] button", tabs: ["Durchführungs-Board", "Zeiterfassung"] },
  { menue: "Anträge" },
  { menue: "Abwesenheiten", tabSel: "[data-anker=abw-volet] button", tabs: ["-", "Zeiterfassung"] },
];

if (flag("neu-bauen") || !fs.existsSync(path.join(DIST, "index.html"))) {
  console.error("vite build → " + DIST);
  execSync(`node node_modules/vite/bin/vite.js build --outDir ${JSON.stringify(DIST)} --emptyOutDir`, { stdio: ["ignore", "ignore", "inherit"],
    env: { ...process.env, VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank" } });
}

const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".pdf": "application/pdf", ".wasm": "application/wasm" };
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let f = path.join(DIST, p);
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" });
  fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const PORT = server.address().port;
const APP = `http://bank.staging.localhost:${PORT}/`;

const { db } = await weltBauen({ log: (s) => console.error("[welt] " + s), wochen: Number(arg("wochen", 26)) });
const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
const fnInfo = new Map((await db.query(`select p.proname, p.provolatile from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public'`)).rows.map((r) => [r.proname, r.provolatile]));
const LESE_RPC = /(lesen|_read|^get_|status|liste|lesbar|hat_recht|darf|pruefen|zaehl|count|stand|abfrage|suche|karte|kopf|praefix|meine|eigene_rechte|rechte_von|sichtbar)/;
const istSchreibRpc = (name) => fnInfo.get(name) === "v" && !LESE_RPC.test(name);

class Netz {
  constructor() { this.frei = VERB; this.warte = []; }
  async slot() { if (this.frei > 0) { this.frei--; return; } await new Promise((r) => this.warte.push(r)); }
  los() { const n = this.warte.shift(); if (n) n(); else this.frei++; }
}

const NAV = "nav.side-nav button, nav.side-nav a";
const ZUSTAND = () => {
  const m = document.querySelector("main.main") || document.body;
  const t = m.textContent || "";   // textContent : sans mise en page forcée (innerText la forçait à chaque sondage — l'instrument pesait sur la mesure)
  return { len: t.length, kopf: t.slice(0, 200), busy: m.querySelectorAll(".skel,[aria-busy=true]").length, zeilen: m.querySelectorAll("tr").length, platz: m.querySelectorAll("[data-platzhalter]").length, knoten: m.getElementsByTagName("*").length };
};
const norm = (t) => t.replace(/\b\d{1,2}:\d{2}(:\d{2})?\b/g, "hh:mm").replace(/vor \d+ (Sek|Min|Std)\.?\w*/g, "vor n").replace(/[ \t]+/g, " ");

async function messen(drole, texte, nurBoot = false) {
  const konto = KONTEN.find((k) => k.drole === drole);
  const rest = new PgRest(db, nutzer);
  const browser = await chromium.launch({ args: ["--no-sandbox", "--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1"] });
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 1000 }, serviceWorkers: "block" });
  if (arg("uhr") !== "echt") await ctx.clock.install({ time: UHR });
  const page = await ctx.newPage();
  await page.addInitScript(() => { window.__loaf = []; try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__loaf.push({ d: Math.round(e.duration), stil: Math.round(e.startTime + e.duration - (e.styleAndLayoutStart || e.startTime + e.duration)), skript: Math.round((e.scripts || []).reduce((a, x) => a + x.duration, 0)), wer: (e.scripts || []).sort((a, b) => b.duration - a.duration).slice(0, 2).map((x) => `${x.invoker || ""}@${String(x.sourceURL || "").split("/").pop()}:${x.sourceFunctionName || ""} ${Math.round(x.duration)}`) }); }).observe({ type: "long-animation-frame", buffered: true }); } catch { /* */ } });
  await page.addInitScript(() => { window.__lt = []; try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lt.push(Math.round(e.duration)); }).observe({ type: "longtask", buffered: true }); } catch { /* */ } });
  const netz = new Netz();
  const reqs = []; let offen = 0; let letzteAntwort = 0; let aktion = "boot";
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
    if (url.startsWith(`http://bank.staging.localhost:${PORT}`)) return route.continue();
    if (!url.startsWith(FAKE)) return route.abort();
    offen++;
    const tStart = performance.now();
    await netz.slot();
    let antwort;
    try { antwort = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); }
    catch (e) { antwort = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
    const bytes = Buffer.byteLength(antwort.body || ""); const up = Buffer.byteLength(r.postData() || "");
    await new Promise((res) => setTimeout(res, RTT + ((bytes + up) / BW) * 1000));
    netz.los();
    const u = new URL(url); const m = r.method();
    const k = decodeURIComponent((/key=(?:eq|in)\.([^&]+)/.exec(u.search) || [])[1] || u.pathname.replace(/^\/(rest|auth)\/v1\//, ""))
      + (/\/rpc\//.test(u.pathname) && /"p_key"/.test(r.postData() || "") ? " " + (JSON.parse(r.postData()).p_key || "") : "");
    const schreibt = u.pathname.startsWith("/rest/v1/rpc/") ? istSchreibRpc(u.pathname.slice(13)) : u.pathname.startsWith("/rest/v1/") && m !== "GET" && m !== "HEAD";
    if (process.env.BANK_SCHREIB && schreibt) console.error("[schreib]", aktion, m, k, String(r.postData() || "").slice(-400));
    reqs.push({ t0: tStart, t1: performance.now(), k: k.slice(0, 90), m, b: bytes, st: antwort.status, schreibt: schreibt && antwort.status < 300, aktion });
    offen--; letzteAntwort = performance.now();
    return route.fulfill({ status: antwort.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(antwort.headers || {}) }, body: antwort.body });
  });
  await page.goto(APP, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("input[type=email]", { timeout: 60000 });
  await page.getByText("Disposition", { exact: true }).first().click().catch(() => {});
  await page.waitForTimeout(300);
  await page.fill("input[type=email]", konto.email);
  await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  await page.waitForSelector("nav.side-nav", { timeout: 120000 }).catch(async (e) => {
    console.error("[boot] kein Menü:", (await page.evaluate(() => document.body.innerText).catch(() => "")).slice(0, 600)); throw e; });
  // Ruhe nach dem Boot
  await stabil(page, () => offen, () => letzteAntwort, performance.now(), 90000, null, 4000);
  if (nurBoot) { await browser.close(); return { schreib: reqs.filter((x) => x.schreibt).length }; }
  const cdp = await ctx.newCDPSession(page);
  // --wer <regex> : la pile JS qui a lancé chaque requête dont l'URL ou le corps correspond.
  if (arg("wer")) { await cdp.send("Debugger.enable"); await cdp.send("Debugger.setAsyncCallStackDepth", { maxDepth: 32 }); await cdp.send("Network.enable"); cdp.on("Network.requestWillBeSent", (e) => {
    if (!new RegExp(arg("wer")).test(e.request.url + " " + (e.request.postData || ""))) return;
    const fr = []; for (let st = e.initiator && e.initiator.stack; st; st = st.parent) for (const c of st.callFrames) fr.push(`${c.functionName || "?"}@${c.url.split("/").pop()}:${c.lineNumber + 1}`);
    console.error("    [wer]", aktion, e.request.url.split("/").pop().slice(0, 60), (e.request.postData || "").slice(0, 60), "\n      " + fr.slice(0, 40).join("\n      ")); }); }
  if (CPU > 1) await cdp.send("Emulation.setCPUThrottlingRate", { rate: CPU });

  const zeilen = [];
  if (flag("nav")) console.error("[nav]", JSON.stringify(await page.evaluate((sel) => [...document.querySelectorAll(sel)].map((x) => (x.innerText || "").trim()), NAV)));
  const klick = async (sel, text) => page.evaluate(({ sel, text }) => {
    const el = [...document.querySelectorAll(sel)].find((x) => (x.innerText || "").replace(/^[^\wÄÖÜäöü]+/, "").trim().split("\n")[0] === text);
    if (el) { el.click(); return true; } return false; }, { sel, text });
  const eineAnsicht = async (name, tun) => {
    if (arg("ansichten") && !new RegExp(arg("ansichten"), "i").test(name)) return;
    const r0 = reqs.length;
    await page.evaluate(() => { window.__lt = []; window.__loaf = []; });
    const vor = await page.evaluate(ZUSTAND);
    aktion = name;
    if (arg("profil")) { await cdp.send("Profiler.enable"); await cdp.send("Profiler.start"); }
    const t0 = performance.now();
    const ok = await tun();
    if (!ok) { zeilen.push({ ansicht: name, fehlt: true }); return; }
    if (process.env.BANK_EVAL) { await page.waitForTimeout(Number(process.env.BANK_EVAL_MS || 200)); console.error("    [eval]", name, JSON.stringify(await page.evaluate(process.env.BANK_EVAL).catch((e) => String(e))).slice(0, 1500)); }
    const s = await stabil(page, () => offen, () => letzteAntwort, t0, 30000, vor);
    const lt = await page.evaluate(() => window.__lt || []);
    if (flag("loaf")) { const lf = await page.evaluate(() => window.__loaf || []); console.error(`    [loaf] ${name}: ${lf.length} Bilder > 50 ms, Summe ${lf.reduce((a, x) => a + x.d, 0)} ms, davon Stil+Layout ${lf.reduce((a, x) => a + x.stil, 0)}, Skript ${lf.reduce((a, x) => a + x.skript, 0)}`);
      for (const x of lf.sort((a, b) => b.d - a.d).slice(0, 4)) console.error(`      ${x.d} ms (Stil+Layout ${x.stil}, Skript ${x.skript}) ${x.wer.join(" · ")}`); }
    if (arg("profil")) { const { profile } = await cdp.send("Profiler.stop"); fs.mkdirSync(arg("profil"), { recursive: true });
      fs.writeFileSync(path.join(arg("profil"), (drole + "-" + name).replace(/[^\wäöüÄÖÜß-]+/g, "_") + ".cpuprofile"), JSON.stringify(profile)); }
    const neu = reqs.slice(r0);
    const proKey = {};
    for (const x of neu) proKey[x.k] = (proKey[x.k] || 0) + x.b;
    const z = { ansicht: name, erst_ms: s.erst, bereit_ms: s.bereit, lt_max: Math.max(0, ...lt), lt_summe: lt.reduce((a, x) => a + x, 0),
      req: neu.length, kb: Math.round(neu.reduce((a, x) => a + x.b, 0) / 1024), schreib: neu.filter((x) => x.schreibt).map((x) => `${x.m} ${x.k}`),
      zeilen: s.zustand.zeilen, knoten: s.zustand.knoten,
      top: Object.entries(proKey).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, b]) => k + " " + Math.round(b / 1024) + "KB") };
    // Interaction : focus sur trois cases de saisie (Zeiterfassung, `data-zelle`) —
    // du geste au prochain dessin. Une case focalisée re-rend la ligne, pas l'écran.
    z.klick_ms = await page.evaluate(async () => {
      const zellen = [...document.querySelectorAll("main.main [data-zelle]")];
      if (!zellen.length) return null;
      let max = 0;
      for (const el of [zellen[0], zellen[Math.min(4, zellen.length - 1)], zellen[Math.min(8, zellen.length - 1)]]) {
        const t = performance.now();
        el.focus(); el.click();
        await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));
        max = Math.max(max, performance.now() - t);
      }
      return Math.round(max);
    }).catch(() => null);
    if (flag("reqs")) for (const x of neu) console.error(`      ${Math.round(x.t0 - t0)}–${Math.round(x.t1 - t0)} ${x.m} ${x.k} ${Math.round(x.b / 1024)}KB`);
    zeilen.push(z);
    // --texte : SichtbarZeilen pose toutes ses lignes à l'impression ; le texte
    // compare donc la vue ENTIÈRE. Ce passage-là ne sert qu'au texte (les lignes
    // restent posées ensuite) : ses temps ne se lisent pas.
    if (texte) { await page.evaluate(() => window.dispatchEvent(new Event("beforeprint"))); await stabil(page, () => offen, () => letzteAntwort, performance.now(), 8000); }
    if (texte) texte[drole + " · " + name] = norm(await page.evaluate(() => (document.querySelector("main.main") || document.body).innerText));
    console.error(`  ${drole} ${name}: erst ${z.erst_ms} · bereit ${z.bereit_ms} ms · lt_max ${z.lt_max} · klick ${z.klick_ms} · ${z.req} req ${z.kb} KB · ${z.zeilen} Zeilen${z.schreib.length ? " · SCHREIB " + z.schreib.join(",") : ""}`);
  };
  for (const a of ANSICHTEN) {
    const da = await page.evaluate(({ sel, t }) => [...document.querySelectorAll(sel)].some((x) => (x.innerText || "").trim().split("\n")[0] === t), { sel: NAV, t: a.menue });
    if (!da) continue;
    await eineAnsicht(a.menue, () => klick(NAV, a.menue));
    // Onglets : le premier est déjà ouvert ; les autres, puis retour au premier.
    for (const t of (a.tabs || []).slice(1)) await eineAnsicht(a.menue + " › " + t, () => klick(a.tabSel, t));
    // Hors du module, pour que le prochain clic de menu monte la vue à froid.
    await klick(NAV, "Mein Konto"); await stabil(page, () => offen, () => letzteAntwort, performance.now(), 8000);
  }
  await browser.close();
  return zeilen;
}

/** Attend : aucune requête en vol, aucun squelette, <main> inchangé 1,5 s. */
async function stabil(page, offen, letzte, t0, max, vor = null, still = 1500) {
  let sig = ""; let seit = performance.now(); let erst = null; let zustand = null;
  const ende = t0 + max;
  while (performance.now() < ende) {
    const z = await page.evaluate(ZUSTAND).catch(() => null);
    const jetzt = performance.now();
    if (z) {
      zustand = z;
      const s = `${z.len}|${z.busy}|${z.zeilen}|${z.kopf}`;
      if (s !== sig) { sig = s; seit = jetzt; if (process.env.BANK_SPUR && vor) console.error(`    [spur] ${Math.round(jetzt - t0)} ms len ${z.len} platz ${z.platz} busy ${z.busy}`); }
      if (vor && erst == null && !z.busy && (z.len !== vor.len || z.kopf !== vor.kopf)) erst = Math.round(jetzt - t0);
    }
    const ruhe = Math.max(seit, letzte());
    if (offen() === 0 && z && !z.busy && jetzt - ruhe > still) return { erst, bereit: Math.round(Math.max(ruhe - t0, erst ?? 0)), zustand };
    await new Promise((r) => setTimeout(r, 30));
  }
  return { erst, bereit: null, zustand };
}

// Le jeton du double (pgrest.mjs) vaut 30 jours à partir de Date.now() : au
// 16.12 du navigateur, un jeton du 27.10 serait expiré. Le double lit donc la
// même horloge que le navigateur.
if (arg("uhr") !== "echt") { const ab = UHR.getTime() - Date.now(); const echt = Date.now.bind(Date); Date.now = () => echt() + ab; }
// VORLAUF : un démarrage master non mesuré jusqu'au calme. La monde fraîche
// porte des rattrapages uniques (notifications, Leistungsnachweise dérivés,
// journal) qui sur Staging ont tourné depuis longtemps — on mesure l'état durable.
if (arg("vorlauf", "master") !== "nein") for (const r of String(arg("vorlauf", "master")).split(",")) {
  const v = await messen(r, null, true); console.error(`[vorlauf] ${r}: ${v.schreib} écritures (rattrapages uniques)`); }
const alle = {}; const texte = arg("texte") ? {} : null;
for (const r of ROLLEN) { console.error(`[${r}]`); alle[r] = await messen(r, texte); }
if (arg("json")) fs.writeFileSync(arg("json"), JSON.stringify({ rtt: RTT, cpu: CPU, uhr: UHR.toISOString(), alle }, null, 1));
if (texte) fs.writeFileSync(arg("texte"), JSON.stringify(texte, null, 1));
console.log("\nRolle".padEnd(9) + "Ansicht".padEnd(42) + "erst".padStart(7) + "bereit".padStart(8) + "lt_max".padStart(8) + "req".padStart(5) + "KB".padStart(7) + "Zeilen".padStart(8) + "klick".padStart(7) + "  schreib");
for (const [r, zs] of Object.entries(alle)) for (const z of zs)
  console.log(r.padEnd(8) + z.ansicht.slice(0, 41).padEnd(42) + String(z.erst_ms ?? "-").padStart(7) + String(z.bereit_ms ?? "∞").padStart(8) + String(z.lt_max ?? "").padStart(8) + String(z.req ?? "").padStart(5) + String(z.kb ?? "").padStart(7) + String(z.zeilen ?? "").padStart(8) + String(z.klick_ms ?? "-").padStart(7) + "  " + ((z.schreib || []).length ? z.schreib.join(",") : (z.fehlt ? "FEHLT" : "0")));
server.close();
await db.close();
