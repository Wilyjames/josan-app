// T44.9 — M6.nav37 : l'écran VIVANT du Profil MA (ProfilMaquette) sur e27d61b295, build LOCAL, monde INVENTÉ (welt.mjs).
// AUS = carte prod 958 (516c6ad99518) ; AN = la même + les 3 clés « _profil » (P60a, P64/FZ-08, FZ-09). Jamais staging ni prod.
import fs from "node:fs"; import path from "node:path"; import http from "node:http"; import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
const WT = "/home/user/wt-mq"; const req = createRequire(WT + "/package.json");
const { chromium } = req("playwright");
const { weltBauen, KONTEN, PASSWORT } = await import(WT + "/scripts/r33/boot-bank/welt.mjs");
const { PgRest } = await import(WT + "/scripts/r33/boot-bank/pgrest.mjs");
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const DIST = arg("dist", "/home/user/nav-mq/dist"); const BILDER = arg("bilder", "/home/user/nav-mq/bilder");
const BREITEN = arg("breiten", "390,1280").split(",").map(Number); const MODI = arg("modi", "aus,an").split(",");
const CARTE = arg("carte", "/home/user/bus/travail/M4/controle/journal-allumage/prod-attendu-lotFA-1936-01-CTRL.json");
const NEU = ["ma:startpunkt_meldung_profil", "ma:meine_meldungen_profil", "fahrgemeinschaft:handfahrten_ma_profil", ...(process.env.MQ_NEU ? process.env.MQ_NEU.split(",") : [])];
const FAKE = "https://bank.supabase.co"; const HOST = "bank.staging.localhost";
const warten = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(BILDER, { recursive: true });
const PROD = (() => { const j = JSON.parse(fs.readFileSync(CARTE, "utf8")); return j.read_from || j; })();
if (Object.keys(PROD).length !== 958) throw new Error("carte : " + Object.keys(PROD).length + " clés, pas 958");
for (const k of NEU) if (k in PROD) throw new Error("carte : " + k + " déjà présente");
if (!fs.existsSync(path.join(DIST, "index.html"))) {
  console.error("vite build → " + DIST);
  execFileSync(process.execPath, ["node_modules/vite/bin/vite.js", "build", "--outDir", DIST, "--emptyOutDir"], { cwd: WT, stdio: ["ignore", "ignore", "inherit"],
    env: { ...process.env, VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank", VITE_SUPABASE_URL_PRODUKTION: "http://127.0.0.1:9",
      VITE_SUPABASE_KEY_PRODUKTION: "bidon", VITE_SUPABASE_URL: "http://127.0.0.1:9", VITE_SUPABASE_ANON_KEY: "bidon" } });
}
const MIME = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm" };
const server = http.createServer((q, s) => { const p = decodeURIComponent(new URL(q.url, "http://x").pathname); let f = path.join(DIST, p);
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  s.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(s); });
await new Promise((r) => server.listen(0, "127.0.0.1", r)); const APP = `http://${HOST}:${server.address().port}/`;
const { db } = await weltBauen({ log: (s) => console.error("[welt] " + s) });
const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
if (process.env.MQ_DATEN) { const f = await import(process.env.MQ_DATEN); await f.default(db); }
const karteSetzen = async (an) => { const k = { ...PROD }; if (an) for (const n of NEU) k[n] = "an";
  await db.query(`insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value`, [JSON.stringify(k)]);
  return Object.keys(k).length; };
let browser; try { browser = await chromium.launch({ args: ["--no-sandbox", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] }); }
catch { browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--no-sandbox", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] }); }
const klick = (page, sel) => page.evaluate((s) => { const el = document.querySelector(s); if (el) el.click(); return !!el; }, sel);
async function anmelden(bw) {
  const konto = KONTEN.find((k) => k.drole === "mitarbeiter"); const rest = new PgRest(db, nutzer);
  const ctx = await browser.newContext({ viewport: { width: bw, height: bw < 760 ? 844 : 900 }, isMobile: bw < 760, hasTouch: bw < 760, colorScheme: "light", serviceWorkers: "block", deviceScaleFactor: 1 });
  const page = await ctx.newPage(); const konsole = []; const log = []; const fremd = [];
  page.on("console", (m) => { if (m.type() === "error") konsole.push(m.text().slice(0, 200)); });
  page.on("pageerror", (e) => konsole.push("pageerror: " + String(e).slice(0, 200)));
  await ctx.routeWebSocket(/.*/, (ws) => { ws.onMessage((roh) => { let m; try { m = JSON.parse(String(roh)); } catch { return; }
    const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
    const a = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
    if (event === "phx_join") a({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) });
    else if (["heartbeat", "access_token", "phx_leave"].includes(event)) a({}); }); });
  await ctx.route("**/*", async (route) => { const r = route.request(); const url = r.url();
    if (url.startsWith(APP.slice(0, -1))) return route.continue();
    if (!url.startsWith(FAKE)) { fremd.push(url.slice(0, 100)); return route.abort(); }
    if (r.method() === "PUT" && /\/auth\/v1\/user/.test(url) && ctx.__pw) return route.fulfill({ status: 422, headers: { "content-type": "application/json", "access-control-allow-origin": "*" },
      body: JSON.stringify({ code: 422, error_code: "weak_password", msg: "Password should contain at least one character of each: abcdefghijklmnopqrstuvwxyz, ABCDEFGHIJKLMNOPQRSTUVWXYZ, 0123456789.", weak_password: { reasons: ["characters"] } }) });
    if (ctx.__fotoFehler && r.method() !== "GET" && /foto:/.test(String(r.postData() || ""))) { log.push({ m: r.method(), pfad: "SIMULE-403 foto", status: 403, body: "" });
      return route.fulfill({ status: 403, headers: { "content-type": "application/json", "access-control-allow-origin": "*" }, body: JSON.stringify({ code: "42501", message: "permission denied for table app_state" }) }); }
    let a; try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); } catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
    const u = new URL(url); log.push({ m: r.method(), pfad: u.pathname.replace(/^\/rest\/v1\//, ""), q: u.search.slice(0, 160), status: a.status, body: r.method() !== "GET" ? String(r.postData() || "").slice(0, 400) : "" });
    await route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body }); });
  await page.goto(APP, { waitUntil: "domcontentloaded" }); await page.waitForSelector("input[type=email]", { timeout: 120000 });
  await page.fill("input[type=email]", konto.email); await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  await page.waitForFunction(() => !document.querySelector("input[type=email]") && !document.querySelector(".boot") && !!document.querySelector('[data-anker="ma-tabbar"]'), null, { timeout: 120000 });
  await warten(4000);
  return { ctx, page, konsole, log, fremd };
}
async function zumProfil(page) {
  if (!(await klick(page, '[data-anker="ma-tab-profil"]'))) { await klick(page, '[data-anker="ma-kopf-menu"]'); await warten(800);
    (await klick(page, '[data-anker="ma-kopf-gesten"] [data-anker="ma-avatar"]')) || (await klick(page, '[data-anker="ma-avatar"]')); }
  await warten(2500);
  if (!(await page.$('[data-anker="mitarbeiter-meine-daten"]'))) { await page.evaluate(() => { const b = [...document.querySelectorAll('[role="dialog"] button, [role="dialog"] a, .modal button')].find((x) => /^\s*(DH\s*)?Profil\b/.test(x.innerText || "") || /^Profil/.test((x.innerText || "").replace(/^\S+\s+/, ""))); if (b) b.click(); }); await warten(3000); }
}
const ANKER = ["mitarbeiter-meine-daten", "mitarbeiter-aenderung-melden", "fuhrpark-qr-selfservice-ma", "fuhrpark-meine-meldungen-ma", "mitarbeiter-fahrgemeinschaft", "fg-meine-meldungen-ma", "ma-fg-abgesprungen", "mitarbeiter-unterkunft", "mitarbeiter-meine-dokumente"];
const messen = (page) => page.evaluate((A) => { const o = {}; for (const a of A) { const e = document.querySelector(`[data-anker="${a}"]`);
  o[a] = e ? { h: Math.round(e.getBoundingClientRect().height), text: (e.innerText || "").replace(/\s+/g, " ").trim().slice(0, 260) } : null; }
  o.__pwHinweis = (document.querySelector("#pf-pw .mx-hint2")?.innerText || "").trim();
  o.__hand = [...document.querySelectorAll('[data-anker="mitarbeiter-fahrgemeinschaft"] button')].map((b) => (b.innerText || "").trim()).filter(Boolean);
  o.__ueberlauf = document.documentElement.scrollWidth > window.innerWidth + 1; o.__hoehe = document.documentElement.scrollHeight; return o; }, ANKER);
const ergebnis = { carte: { datei: path.basename(CARTE), cles: Object.keys(PROD).length }, neu: NEU, laeufe: [] };
for (const modus of MODI) for (const bw of BREITEN) {
  const n = await karteSetzen(modus === "an"); const s = await anmelden(bw); const { page } = s; const tag = `${modus}-${bw}`;
  await zumProfil(page); const m = await messen(page);
  await page.screenshot({ path: path.join(BILDER, `${tag}-profil-ganz.png`), fullPage: true });
  for (const a of ["mitarbeiter-meine-daten", "fuhrpark-qr-selfservice-ma", "mitarbeiter-fahrgemeinschaft"]) {
    const el = await page.$(`[data-anker="${a}"]`); if (el) { await el.scrollIntoViewIfNeeded(); await warten(400); await el.screenshot({ path: path.join(BILDER, `${tag}-${a}.png`) }); } }
  // P60 (a) : changer le Startpunkt, Speichern, compter les avis envoyés
  const l0 = s.log.length;
  const p60 = await page.evaluate(() => { const d = document.querySelector('[data-anker="mitarbeiter-meine-daten"]'); if (!d) return { da: false };
    const i = [...d.querySelectorAll("input")].find((x) => /start|treff|abfahrt/i.test((x.placeholder || "") + (x.getAttribute("aria-label") || "") + (x.closest("label,div")?.innerText || "")));
    if (!i) return { da: false, inputs: d.querySelectorAll("input").length };
    const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set; set.call(i, "Bankstraße " + Math.floor(Math.random()*900+10) + ", Musterstadt (ERFUNDEN)"); i.dispatchEvent(new Event("input", { bubbles: true }));
    const b = [...d.querySelectorAll("button")].find((x) => /Speichern/.test(x.innerText)); if (b) b.click(); return { da: true, knopf: !!b }; });
  await warten(3000);
  const neueLog = s.log.slice(l0).filter((x) => x.m !== "GET");
  p60.schreiben = neueLog.map((x) => `${x.m} ${x.pfad} ${x.status}`);
  p60.avis = neueLog.filter((x) => /notif/i.test(x.pfad) || /startpunkt/i.test(x.body)).length;
  // P57 A ⑥ : « Änderung melden » ouvre le C2 sonstige — avec quel texte ?
  const p57 = { knopf: await klick(page, '[data-anker="mitarbeiter-aenderung-melden"]') }; await warten(2000);
  p57.dialog = await page.evaluate(() => { const d = document.querySelector('[role="dialog"]'); if (!d) return null; const t = d.querySelector("textarea");
    return { titel: (d.querySelector("b,h2,h3")?.innerText || "").slice(0, 60), textarea: t ? t.value.slice(0, 200) : null }; });
  if (p57.dialog) await page.screenshot({ path: path.join(BILDER, `${tag}-aenderung-melden.png`) });
  // P57 A ② / I5 : photo illisible PUIS refus d'écriture ; P57 A ④ : refus du mot de passe (422 SIMULÉ)
  if (p57.dialog) { await page.keyboard.press("Escape"); await warten(800); await page.evaluate(() => { const x = document.querySelector('[role="dialog"] .m-x, [role="dialog"] button[aria-label*="chlie"]'); if (x) x.click(); }); await warten(800); }
  const toastText = () => page.evaluate(() => [...document.querySelectorAll('.toast, [role="status"], [role="alert"], .toasts *')].map((e) => (e.innerText || "").trim()).filter(Boolean).slice(-3));
  const i5 = {};
  await page.setInputFiles("#pfFoto", { name: "kaputt.jpg", mimeType: "image/jpeg", buffer: Buffer.from("das ist kein bild") }).catch((e) => { i5.err1 = String(e).slice(0, 80); });
  await warten(1500); i5.unlesbar = await toastText(); await page.screenshot({ path: path.join(BILDER, `${tag}-i5-foto-unlesbar.png`) }); await warten(4500);
  const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAEklEQVR4nGP4z8CAFTEMLQkAhTsP8VgjXk8AAAAASUVORK5CYII=", "base64");
  s.ctx.__fotoFehler = true; await page.setInputFiles("#pfFoto", { name: "ok.png", mimeType: "image/png", buffer: PNG }).catch((e) => { i5.err2 = String(e).slice(0, 80); });
  await warten(2500); i5.refus = await toastText(); s.ctx.__fotoFehler = false; await page.screenshot({ path: path.join(BILDER, `${tag}-i5-foto-refus.png`) }); await warten(4500);
  const pw = {}; s.ctx.__pw = true;
  pw.da = await page.evaluate(() => { const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set; const a = document.querySelector("#pw1"), b = document.querySelector("#pw2"); if (!a || !b) return false;
    for (const i of [a, b]) { set.call(i, "abcdefghijkl"); i.dispatchEvent(new Event("input", { bubbles: true })); } return true; });
  await warten(500); await page.evaluate(() => { const s = document.querySelector("#pf-pw"); const b = s && [...s.querySelectorAll("button")].find((x) => /speichern|ändern/i.test(x.innerText)); if (b) b.click(); });
  await warten(1500); pw.toast = await toastText(); await page.screenshot({ path: path.join(BILDER, `${tag}-p57a4-passwort.png`) }); s.ctx.__pw = false;
  const fehler400 = s.log.filter((x) => x.status >= 400).map((x) => `${x.m} ${x.pfad} ${x.status} ${x.q}`.slice(0, 200));
  ergebnis.laeufe.push({ tag, karte: n, i5, pw, fehler400, messung: m, p60, p57, konsole: s.konsole.slice(0, 8), fremd: s.fremd.length });
  console.error(`[${tag}] fait`); await s.ctx.close();
}
fs.writeFileSync(path.join(BILDER, "ergebnis.json"), JSON.stringify(ergebnis, null, 1));
console.log("ERGEBNIS " + JSON.stringify(ergebnis.laeufe.map((l) => ({ tag: l.tag, p60: l.p60.avis, p57: l.p57.dialog && l.p57.dialog.textarea, fz: !!l.messung["fuhrpark-meine-meldungen-ma"], fg: !!l.messung["fg-meine-meldungen-ma"], hand: l.messung.__hand.length, k: l.konsole.length }))));
await browser.close(); server.close(); process.exit(0);
