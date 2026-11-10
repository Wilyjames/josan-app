// ============================================================
//  LOT M (11.11.2026) — MESURE : l'app du Mitarbeiter, onglet par onglet, au téléphone.
//
//  Build de prod (celui de scripts/faul-hors-ligne/ma-offline.mjs, même dossier),
//  monde de banc local (PGlite + PgRest), Chromium en émulation téléphone
//  390×844, CPU ralenti ×4, tout le réseau hors 127.0.0.1 coupé.
//  Par onglet : temps jusqu'à l'écran stable (dernière mutation du DOM après le
//  tap), requêtes Supabase (nombre, octets) à la 1re ouverture et au RETOUR,
//  tâches longues > 50 ms, nœuds du DOM, images sans dimensions / non paresseuses.
//  --chat-bilanz : allume read_from["chat:bilanz"] = "server" dans le monde de banc (mesure seulement).
//  --faden N : chaque fil de chantier demandé par l'app reçoit N messages inventés ; le banc
//  ouvre alors le fil dans Team et mesure 20 frappes dans la saisie (ms par frappe, tâches longues).
//
//  node scripts/lot-m/ma-onglets-messen.mjs [--dist DIR] [--cpu 4] [--json f] [--onglets heute,plan]
//  Code 0 = mesure faite ; 2 = banc cassé. DONNÉES INVENTÉES, localhost seulement.
// ============================================================
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT, LESETUER_STAGING } from "../r33/boot-bank/welt.mjs";
import { PgRest } from "../r33/boot-bank/pgrest.mjs";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const DIST = path.resolve(arg("dist", path.join(process.env.BANK_TMP || "/tmp", "josan-ma-offline-dist")));
const CPU = Number(arg("cpu", 4));
const ONGLETS = String(arg("onglets", "heute,plan,stunden,chat,tank,material,profil")).split(",");
const FAKE = "https://bank.supabase.co";
const HOST = "bank.staging.localhost";
const CHROME = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && fs.existsSync(p));
const warten = (ms) => new Promise((r) => setTimeout(r, ms));
const kaputt = (w, e) => { console.error(`BANK KAPUTT (${w}): ${e && e.message ? e.message : e}`); process.exit(2); };
if (!fs.existsSync(path.join(DIST, "index.html"))) kaputt("dist", DIST + " absent — lancer d'abord scripts/faul-hors-ligne/ma-offline.mjs --neu-bauen");

const MIME = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm" };
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let f = path.join(DIST, p);
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream", "cache-control": "no-store" });
  res.end(fs.readFileSync(f));
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const PORT = server.address().port;
const APP = `http://${HOST}:${PORT}/`;

let db;
try { ({ db } = await weltBauen({ log: (s) => console.error("[welt] " + s), lesetuer: process.argv.includes("--lesetuer") ? LESETUER_STAGING : null })); } catch (e) { kaputt("welt", e); }
// --chat-bilanz : l'interrupteur existant read_from["chat:bilanz"] = "server" (EXT-32 P11, éteint par défaut) — pour chiffrer ce qu'il épargne
if (process.argv.includes("--chat-bilanz")) await db.query(`insert into public.app_config (key, value) values ('read_from', '{"chat:bilanz":"server"}'::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value`);
const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
const konto = KONTEN.find((k) => k.drole === "mitarbeiter");

const browser = await chromium.launch({ ...(CHROME ? { executablePath: CHROME } : {}), args: ["--no-sandbox", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] });
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: "block", locale: "de-DE", timezoneId: "Europe/Berlin" });
await ctx.addInitScript(() => {
  window.__lt = []; window.__mut = 0; window.__mutT = 0;
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lt.push([Math.round(e.startTime), Math.round(e.duration)]); }).observe({ entryTypes: ["longtask"] }); } catch { /* ohne */ }
  const an = () => { new MutationObserver((m) => { window.__mut += m.length; window.__mutT = performance.now(); }).observe(document.documentElement, { subtree: true, childList: true, attributes: true, characterData: true }); };
  if (document.documentElement) an(); else document.addEventListener("readystatechange", an, { once: true });
});
const rest = new PgRest(db, nutzer);
const FADEN = Number(arg("faden", 0)); const gesaet = new Set();
/** N messages inventés dans un fil de chantier (une fois par clé, avant la première lecture). */
async function fadenSaeen(key) {
  if (gesaet.has(key)) return; gesaet.add(key);
  const messages = Array.from({ length: FADEN }, (_, i) => ({ id: "lotm-" + i, vonId: i % 3 ? "kollege-" + (i % 5) : "ich", vonName: "Bank Kollege " + (i % 5),
    text: i % 7 ? "Zufahrt über die Ostseite, Schranke ist offen. *Bitte* Warnweste nicht vergessen (" + i + ")." : "Alles klar, bin um 6:40 da.", ts: new Date(Date.UTC(2026, 10, 1, 6, 0) + i * 600000).toISOString() }));
  await db.query("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do nothing", [key, JSON.stringify({ messages })]);
}
const fremd = []; let anfragen = []; let offen = 0; const sockets = [];
await ctx.routeWebSocket(/.*/, (ws) => {
  const s = { ws, topics: new Map(), arr: false }; sockets.push(s);
  ws.onMessage((roh) => {
    let m; try { m = JSON.parse(String(roh)); } catch { return; }
    const arr = Array.isArray(m); s.arr = arr; const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
    const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
    if (event === "phx_join") { const pc = ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })); s.topics.set(topic, { jr, pc }); antwort({ postgres_changes: pc }); }
    else if (event === "phx_leave") { s.topics.delete(topic); antwort({}); }
    else if (event === "heartbeat" || event === "access_token") antwort({});
  });
});
await ctx.route("**/*", async (route) => {
  const r = route.request(); const url = r.url();
  if (url.startsWith(`http://${HOST}:${PORT}`)) return route.continue();
  if (!url.startsWith(FAKE)) { fremd.push(url.slice(0, 100)); return route.abort(); }
  offen++; let a;
  if (FADEN > 0) { for (const k of new Set(decodeURIComponent(url + " " + (r.postData() || "")).match(/chat:konv:[ab]_[^,)"\s]+/g) || [])) await fadenSaeen(k); }
  try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); }
  catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
  const u = new URL(url);
  anfragen.push({ m: r.method(), p: u.pathname.replace("/rest/v1", "") + (u.search ? decodeURIComponent(u.search).slice(0, 110) : ""), s: a.status, b: (a.body || "").length, k: (r.postData() || "").slice(0, 90) });
  try { await route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body }); } finally { offen--; }
});

const page = await ctx.newPage();
const cdp = await ctx.newCDPSession(page);
const fehler = []; page.on("pageerror", (e) => fehler.push(String(e.message).slice(0, 160)));

/** Attend le calme : aucune requête en vol et DOM muet depuis `still` ms. Rend le temps de la dernière mutation. */
async function ruhe(still = 700, max = 25000) {
  const t0 = Date.now(); let seit = Date.now(); let letzte = await page.evaluate(() => window.__mutT);
  for (;;) {
    await warten(100);
    const m = await page.evaluate(() => window.__mutT);
    if (m !== letzte || offen > 0) { letzte = m; seit = Date.now(); }
    if (Date.now() - seit >= still || Date.now() - t0 > max) return letzte;
  }
}
const summe = (l) => ({ n: l.length, ko: Math.round(l.reduce((s, a) => s + a.b, 0) / 102.4) / 10 });
const bild = () => page.evaluate(() => {
  const imgs = [...document.querySelectorAll("img")];
  return { knoten: document.querySelectorAll("*").length, bilder: imgs.length,
    ohneMass: imgs.filter((i) => !(i.getAttribute("width") && i.getAttribute("height")) && !(i.style.width && i.style.height)).length,
    nichtFaul: imgs.filter((i) => i.loading !== "lazy").length };
});
async function schritt(tun) {
  anfragen = [];
  const vor = await page.evaluate(() => ({ t: performance.now(), lt: window.__lt.length }));
  await tun();
  const letzte = await ruhe();
  const lt = await page.evaluate((n) => window.__lt.slice(n), vor.lt);
  return { ms: Math.max(0, Math.round(letzte - vor.t)), anfragen: [...anfragen], ...summe(anfragen), lt: lt.length, ltMs: lt.reduce((s, e) => s + e[1], 0), ltMax: lt.reduce((s, e) => Math.max(s, e[1]), 0) };
}
// Un onglet sans bouton dans la barre (Profil, Anträge) s'ouvre par son adresse /ma/<onglet>, comme le fait « retour » du navigateur.
const tippe = (id) => page.evaluate((i) => { const b = document.querySelector(`[data-anker="ma-tab-${i}"]`); if (b) { b.click(); return; } window.history.pushState({}, "", "/ma/" + i); window.dispatchEvent(new PopStateEvent("popstate", { state: {} })); }, id);

const PROFIL = process.argv.includes("--profil");
/** Les fonctions les plus chères d'un profil CPU (temps propre), par fichier:ligne du bundle. */
function profilSagen(titel, prof) {
  const dt = prof.timeDeltas || []; const self = new Map(); const idx = new Map(prof.nodes.map((n) => [n.id, n]));
  prof.samples.forEach((id, i) => { self.set(id, (self.get(id) || 0) + (dt[i] || 0)); });
  const nach = new Map();
  for (const [id, us] of self) { const n = idx.get(id); const c = n.callFrame; const k = `${c.functionName || "(anonyme)"} ${path.basename(c.url || "")}:${c.lineNumber}:${c.columnNumber}`; nach.set(k, (nach.get(k) || 0) + us); }
  const top = [...nach].filter(([k]) => !k.startsWith("(idle)") && !k.startsWith("(program)")).sort((a, b) => b[1] - a[1]).slice(0, 14);
  console.error(`  profil ${titel} : ` + top.map(([k, us]) => `${Math.round(us / 1000)}ms ${k}`).join(" | "));
}
const erg = { cpu: CPU, start: null, onglets: {} };
try {
  await page.goto(APP, { waitUntil: "load" });
  await page.waitForSelector("input[type=email]", { timeout: 120000 });
  await page.fill("input[type=email]", konto.email);
  await page.fill("input[type=password]", PASSWORT);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: CPU });
  if (PROFIL) { await cdp.send("Profiler.enable"); await cdp.send("Profiler.setSamplingInterval", { interval: 500 }); await cdp.send("Profiler.start"); }
  // démarrage : de la connexion à la barre d'onglets, puis au calme
  anfragen = [];
  const t0 = Date.now();
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  await page.waitForSelector('[data-anker="ma-tabbar"]', { timeout: 120000 });
  const bar = Date.now() - t0;
  await ruhe(1500, 40000);
  if (PROFIL) profilSagen("démarrage", (await cdp.send("Profiler.stop")).profile);
  erg.start = { barreMs: bar, calmeMs: Date.now() - t0 - 1500, ...summe(anfragen), anfragen: [...anfragen], lt: await page.evaluate(() => window.__lt.length), ltMs: await page.evaluate(() => window.__lt.reduce((s, e) => s + e[1], 0)) };

  for (const id of ONGLETS) {
    if (id !== "heute") { await tippe("heute").catch(() => {}); await ruhe(); }
    else { await tippe("plan"); await ruhe(); }
    if (PROFIL) await cdp.send("Profiler.start");
    const erste = await schritt(() => tippe(id));
    if (PROFIL) profilSagen(id + " 1re", (await cdp.send("Profiler.stop")).profile);
    const dom = await bild();
    await tippe(id === "heute" ? "plan" : "heute"); await ruhe();
    const retour = await schritt(() => tippe(id));
    erg.onglets[id] = { erste, retour, dom };
    console.error(`[${id}] 1re ${erste.ms} ms · ${erste.n} req ${erste.ko} Ko · LT ${erste.lt}/${erste.ltMs} ms (max ${erste.ltMax}) | retour ${retour.ms} ms · ${retour.n} req ${retour.ko} Ko · LT ${retour.lt}/${retour.ltMs} ms | DOM ${dom.knoten} nœuds, img ${dom.bilder} (sans mesure ${dom.ohneMass}, non paresseuses ${dom.nichtFaul})`);
  }
  if (FADEN > 0) {
    await tippe("chat"); await ruhe();
    const zeilen = await page.evaluate(() => [...document.querySelectorAll('[data-a="w-open"]')].map((b) => b.getAttribute("data-v")));
    const n = zeilen.length;
    let da = 0; let oeffnen = null;
    for (const v of zeilen) {
      if (da) break;
      await tippe("heute"); await ruhe(); await tippe("chat"); await ruhe();
      const ok = await page.evaluate((w) => !![...document.querySelectorAll('[data-a="w-open"]')].find((b) => b.getAttribute("data-v") === w), v);
      if (!ok) continue;
      oeffnen = await schritt(() => page.evaluate((w) => [...document.querySelectorAll('[data-a="w-open"]')].find((b) => b.getAttribute("data-v") === w).click(), v));
      da = await page.evaluate(() => document.querySelectorAll('[data-anker^="ma-team-b1.nachricht."]').length);
    }
    if (!da) console.error("[fil] aucun fil avec messages trouvé (" + n + " lignes : " + zeilen.join(" ") + " ; clés semées : " + [...gesaet].join(", ") + ")");
    else {
      const vor = await page.evaluate(() => window.__lt.length);
      const zeiten = await page.evaluate(async () => {
        const el = document.querySelector('[data-anker="ma-team-b1.fil"] .mx-comp input:not([type=file])');
        const setze = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set; const z = [];
        for (let i = 0; i < 20; i++) { const t = performance.now(); setze.call(el, el.value + "a"); el.dispatchEvent(new Event("input", { bubbles: true })); await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0))); z.push(performance.now() - t); }
        return z;
      });
      const lt = await page.evaluate((v) => window.__lt.slice(v), vor);
      const sort = [...zeiten].sort((a, b) => a - b);
      erg.fil = { messages: da, oeffnenMs: oeffnen.ms, oeffnenLt: oeffnen.ltMs, frappeMedianMs: Math.round(sort[10]), frappeMaxMs: Math.round(sort[19]), lt: lt.length, ltMs: lt.reduce((x, e) => x + e[1], 0) };
      console.error(`[fil] ${da} messages · ouverture ${oeffnen.ms} ms (LT ${oeffnen.ltMs} ms) · 20 frappes : médiane ${erg.fil.frappeMedianMs} ms, max ${erg.fil.frappeMaxMs} ms, tâches longues ${erg.fil.lt} (${erg.fil.ltMs} ms)`);
    }
  }
} catch (e) { await browser.close(); server.close(); await db.close(); kaputt("parcours", e); }
await browser.close(); server.close(); await db.close();
if (fremd.length) console.error("réseau extérieur bloqué (" + fremd.length + ") : " + [...new Set(fremd)].slice(0, 5).join(" "));
if (fehler.length) console.error("erreurs de page : " + [...new Set(fehler)].slice(0, 5).join(" | "));

console.log(`\nDÉMARRAGE (CPU ×${CPU}) : barre d'onglets ${erg.start.barreMs} ms · calme ${erg.start.calmeMs} ms · ${erg.start.n} requêtes, ${erg.start.ko} Ko · tâches longues ${erg.start.lt} (${erg.start.ltMs} ms)`);
console.log("onglet    | 1re ms | req | Ko     | LT n/ms   | retour ms | req | Ko    | LT n/ms  | DOM");
for (const [id, o] of Object.entries(erg.onglets)) {
  const z = (v, n) => String(v).padStart(n);
  console.log(`${id.padEnd(9)} | ${z(o.erste.ms, 6)} | ${z(o.erste.n, 3)} | ${z(o.erste.ko, 6)} | ${z(o.erste.lt + "/" + o.erste.ltMs, 9)} | ${z(o.retour.ms, 9)} | ${z(o.retour.n, 3)} | ${z(o.retour.ko, 5)} | ${z(o.retour.lt + "/" + o.retour.ltMs, 8)} | ${o.dom.knoten}`);
}
if (process.argv.includes("--detail")) { console.log("\n— démarrage —"); for (const a of erg.start.anfragen) console.log(`  ${a.m} ${a.p} ${a.k} → ${a.s} ${a.b} o`); for (const [id, o] of Object.entries(erg.onglets)) for (const w of ["erste", "retour"]) { if (!o[w].anfragen.length) continue; console.log(`— ${id} ${w} —`); for (const a of o[w].anfragen) console.log(`  ${a.m} ${a.p} ${a.k} → ${a.s} ${a.b} o`); } }
if (erg.fil) console.log(`FIL ${erg.fil.messages} messages : ouverture ${erg.fil.oeffnenMs} ms · frappe médiane ${erg.fil.frappeMedianMs} ms, max ${erg.fil.frappeMaxMs} ms · tâches longues pendant 20 frappes ${erg.fil.lt} (${erg.fil.ltMs} ms)`);
const json = arg("json", null);
if (json) fs.writeFileSync(json, JSON.stringify(erg, null, 1));
process.exit(0);
