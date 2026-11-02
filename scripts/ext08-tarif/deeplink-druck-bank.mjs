#!/usr/bin/env node
// ============================================================
//  EXT-08b · DEEP-LINK UND DRUCK — die zwei Belege, am Schirm (28.10.2026).
//
//  Koordinator (PR #22) : « Der Deep-Link des Prüfassistenten (`satzZiel`)
//  setzt den Block sofort und scrollt hin » und « PDF/Druck enthält die ganze
//  Tabelle (`beforeprint`) ». Seit EXT-08b steht der Abschnitt « Stundenlöhne
//  je Mitarbeiter & Funktion » in einem SichtbarBlock (gesetzt beim Annähern) :
//  beide Wege müssen ihn trotzdem ganz zeigen.
//
//  Welt : die der Lohn-Bank (scripts/r34/lohn-bank/welt.mjs, VT2609, 120 MA,
//  Uhr 10.12.2026), im PGlite-Double, lokal. Damit der Prüfassistent einen
//  Befund « Kein Stundensatz hinterlegt » trägt, nimmt die Bank im DOUBLE allen
//  Mitarbeitern den Satz (state:lohnsaetze und app:stammdaten, loehne = {}).
//
//  ① DEEP-LINK, der echte Weg : Lohn › Lohn-Monat, Prüfassistent, Knopf
//     « Zur Stelle springen » des ersten Befunds « Kein Stundensatz ».
//     Zusicherungen (innerhalb 1,5 s nach dem Klick) : die Ansicht ist
//     Stundenlöhne ; das Suchfeld trägt den Namen ; die Tabelle ist gesetzt
//     (kein Platzhalter-Block) und zeigt die Zeile dieses Namens ; das
//     Suchfeld liegt im sichtbaren Bereich (hingescrollt).
//  ② DRUCK : Stundenlöhne normal geöffnet (Block noch Platzhalter, das wird
//     zugesichert), dann page.pdf() — Chromium löst beforeprint aus. Danach :
//     kein Platzhalter mehr, eine Zeile je Mitarbeiter, Konditionen gesetzt,
//     und der Text des PDF enthält den Namen des LETZTEN Mitarbeiters.
//
//    node scripts/ext08-tarif/deeplink-druck-bank.mjs --dist <dir> [--out <dir>]
//  Ausgang 0 = alle Zusicherungen grün.
// ============================================================
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../r34/lohn-bank/welt.mjs";
import { PgRest } from "../r33/boot-bank/pgrest.mjs";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const DIST = path.resolve(arg("dist", "dist"));
const OUT = path.resolve(arg("out", "tmp/ext08b"));
const FAKE = "https://bank.supabase.co";
const UHR = new Date("2026-12-10T09:00:00+01:00");
// Das Token des Doubles (pgrest.mjs) gilt 30 Tage ab Date.now() : mit der Browser-Uhr am
// 10.12.2026 wäre es sofort abgelaufen (Erneuerungsschleife, « Profil wird geladen »).
// Wie die Lohn-Bank (bank.mjs) : Node läuft auf derselben Uhr.
{ const ab = UHR.getTime() - Date.now(); const echt = Date.now.bind(Date); Date.now = () => echt() + ab; }
fs.mkdirSync(OUT, { recursive: true });

const MIME = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".wasm": "application/wasm", ".mjs": "text/javascript" };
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

const { db } = await weltBauen({ log: () => {} });
// Im Double : kein Mitarbeiter hat einen Satz — der Prüfassistent meldet « Kein Stundensatz ».
for (const key of ["state:lohnsaetze", "app:stammdaten"]) {
  const r = (await db.query("select value from public.app_state where key = $1", [key])).rows[0];
  if (!r) continue;
  const w = typeof r.value === "string" ? JSON.parse(r.value) : r.value;
  if (w && typeof w === "object" && "loehne" in w) {
    w.loehne = {};
    await db.query("update public.app_state set value = $2, version = version + 1 where key = $1", [key, JSON.stringify(w)]);
  }
}
const sdRoh = (await db.query("select value from public.app_state where key = 'app:stammdaten'")).rows[0].value;
const sd = typeof sdRoh === "string" ? JSON.parse(sdRoh) : sdRoh;
const ALLE = (sd.mitarbeiter || []).map((m) => m.name);

const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
const rest = new PgRest(db, nutzer);
const konto = KONTEN.find((k) => k.drole === "master");
const CHROME = process.env.CHROME_PATH || (fs.existsSync("/opt/pw-browsers/chromium") && fs.statSync("/opt/pw-browsers/chromium").isFile() ? "/opt/pw-browsers/chromium" : undefined);
const browser = await chromium.launch({ executablePath: CHROME, args: ["--no-sandbox", "--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1"] });
const ctx = await browser.newContext({ viewport: { width: 1600, height: 1000 }, serviceWorkers: "block", locale: "de-DE" });
await ctx.clock.install({ time: UHR });
const schreib = [];
await ctx.routeWebSocket(/.*/, (ws) => {
  ws.onMessage((roh) => {
    let m; try { m = JSON.parse(String(roh)); } catch { return; }
    const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
    const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
    if (event === "phx_join") antwort({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) });
    else if (event === "heartbeat" || event === "access_token" || event === "phx_leave") antwort({});
  });
});
let aktion = "boot";
let kette = Promise.resolve();
await ctx.route("**/*", async (route) => {
  const r = route.request(); const url = r.url();
  if (url.startsWith(`http://bank.staging.localhost:${PORT}`)) return route.continue();
  if (!url.startsWith(FAKE)) return route.abort();
  const u = new URL(url);
  if (aktion !== "boot" && r.method() !== "GET" && u.pathname.startsWith("/rest/v1/") && !u.pathname.startsWith("/rest/v1/rpc/")) schreib.push(`${aktion}: ${r.method()} ${u.pathname}${decodeURIComponent((/key=eq\.([^&]+)/.exec(u.search) || [])[1] ? " " + (/key=eq\.([^&]+)/.exec(u.search) || [])[1] : "")}`);
  // Eine Anfrage nach der anderen ins Double (es setzt je Anfrage den JWT-Kontext der Sitzung),
  // mit einer kleinen Netzpause wie die Lohn-Bank : sonst bleibt der Boot bei « Profil wird geladen ».
  let a;
  const lauf = kette.then(async () => {
    try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); }
    catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
  });
  kette = lauf.catch(() => {});
  await lauf;
  await new Promise((z) => setTimeout(z, 30));
  if (process.env.BANK_DEBUG && (a.status >= 400 || process.env.BANK_DEBUG === "alle")) console.error("[debug]", a.status, r.method(), url.slice(0, 140), String(a.body).slice(0, 200));
  return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body });
});
const page = await ctx.newPage();
await page.goto(APP, { waitUntil: "domcontentloaded" });
await page.waitForSelector("input[type=email]", { timeout: 60000 });
await page.getByText("Disposition", { exact: true }).first().click().catch(() => {});
await page.waitForTimeout(300);
await page.fill("input[type=email]", konto.email);
await page.fill("input[type=password]", PASSWORT);
await page.evaluate(() => document.querySelector("form button[type=submit]").click());
await page.waitForSelector("nav.side-nav", { timeout: 120000 }).catch(async (e) => {
  console.error("[boot] kein Menü:", (await page.evaluate(() => document.body.innerText).catch(() => "")).slice(0, 800)); throw e; });
await page.waitForTimeout(4000);

const NAV = "nav.side-nav button, nav.side-nav a";
const oeffnen = (text) => page.evaluate(({ sel, t }) => { const el = [...document.querySelectorAll(sel)].find((x) => (x.innerText || "").replace(/^[^\wÄÖÜäöü]+/, "").trim().split("\n")[0] === t); if (el) { el.click(); return true; } return false; }, { sel: NAV, t: text });
const befunde = [];
const LOHN_SCHLUESSEL = /lohnsaetze|stammdaten|lohnkonditionen|loehne/;
const pruefe = (ok, text) => { if (!ok) befunde.push(text); };

// Zustand des Abschnitts €/h : gesetzt ? Suchfeld ? Zeilen ? sichtbar ?
const ABSCHNITT = () => {
  const sec = [...document.querySelectorAll("main.main section.sec")].find((s) => /STUNDENLÖHNE \(BRUTTO/i.test((s.querySelector(".sec-t") || {}).textContent || ""));
  const suche = sec && sec.querySelector("input.inp.search");
  const tbl = sec && sec.querySelector(".tbl.loehne");
  const zeilen = tbl ? [...tbl.querySelectorAll("tbody > tr")].filter((tr) => !tr.hasAttribute("data-platzhalter")) : [];
  const r = suche && suche.getBoundingClientRect();
  return {
    gesetzt: !!sec, suche: suche ? suche.value : null,
    zeilen: zeilen.length, platzhalterZeilen: tbl ? tbl.querySelectorAll("tbody > tr[data-platzhalter]").length : null,
    namen: zeilen.map((tr) => ((tr.querySelector("td.b") || {}).firstChild || {}).textContent || "").filter(Boolean),
    sichtbar: !!r && r.top >= 0 && r.bottom <= innerHeight, top: r ? Math.round(r.top) : null,
    bloecke: document.querySelectorAll("main.main .block-platzhalter").length,
    konditionen: !!document.querySelector('[data-anker="kondition.schirm"]'),
    titel: (document.querySelector(".top-t, header h1, .tb-t") || {}).textContent || "",
  };
};

// ① DEEP-LINK
aktion = "lohn-monat öffnen";
if (!(await oeffnen("Lohn"))) befunde.push("① Menüpunkt « Lohn » fehlt");
let knopf = null;
// S08 : « le nom part avec la porte » — Prüfassistent « Nach Person », Eintrag « 👤 <Name> », Knopf « Kein Stundensatz ».
for (let i = 0; i < 60 && !knopf; i++) {
  await page.waitForTimeout(250);
  knopf = await page.evaluate(() => {
    const um = document.querySelector('[data-anker="lohn-pruef-nach-person"]'); if (um && um.getAttribute("aria-selected") !== "true") { um.click(); return null; }
    const eintrag = [...document.querySelectorAll(".kf-item.rot")].find((x) => /^👤/.test(((x.querySelector(".kf-item-t") || {}).textContent || "").trim()) && x.querySelector(".kf-item-z-klick"));
    if (!eintrag) return null;
    eintrag.querySelector(".kf-item-z-klick").setAttribute("data-ext08b", "1");
    return eintrag.querySelector(".kf-item-t").textContent.replace(/^👤\s*/, "").trim(); });
}
pruefe(!!knopf, "① Prüfassistent : kein Befund « Kein Stundensatz » mit Sprung-Knopf gefunden");
let ziel = null;
if (knopf) {
  ziel = ALLE.includes(knopf) ? knopf : null;
  pruefe(!!ziel, `① Name des Befunds nicht erkannt : « ${knopf} »`);
  await page.evaluate(() => window.scrollTo(0, 0));
  const vorKlick = schreib.length;
  aktion = "deeplink";
  const t0 = Date.now();
  await page.click("[data-ext08b='1']");
  let z = null;
  while (Date.now() - t0 < 1500) { z = await page.evaluate(ABSCHNITT); if (z.gesetzt && z.suche === ziel && z.zeilen >= 1 && z.sichtbar) break; await page.waitForTimeout(50); }
  const ms = Date.now() - t0;
  await page.screenshot({ path: path.join(OUT, "deeplink.png") });
  pruefe(z && z.gesetzt, "① Abschnitt €/h nach dem Deep-Link nicht gesetzt (Block blieb Platzhalter)");
  pruefe(z && z.suche === ziel, `① Suchfeld trägt « ${z && z.suche} » statt « ${ziel} »`);
  pruefe(z && z.zeilen >= 1 && z.namen.some((n) => n.includes(ziel)), `① Zeile von « ${ziel} » nicht gesetzt (${z && z.zeilen} Zeilen, ${z && z.platzhalterZeilen} Platzhalter)`);
  pruefe(z && z.sichtbar, `① nicht hingescrollt : Suchfeld bei top ${z && z.top} px (Fenster 1000)`);
  // Was EXT-08b berühren könnte : die Lohn-Daten. Das Journal (state:eventlog*) schreibt nach jeder Geste — der Klick IST eine.
  const lohnSchreib = schreib.slice(vorKlick).filter((x) => LOHN_SCHLUESSEL.test(x));
  if (lohnSchreib.length) befunde.push(`① Schreibung auf Lohn-Daten nach dem Sprung-Klick : ${lohnSchreib.slice(0, 4).join(", ")}`);
  console.error(`[①] ${ziel} → ${ms} ms, ${JSON.stringify({ ...z, namen: z && z.namen.slice(0, 3) })}`);
}

// ② DRUCK
aktion = "druck";
await page.reload({ waitUntil: "domcontentloaded" });
await page.waitForSelector("nav.side-nav", { timeout: 120000 });
await page.waitForTimeout(3000);
if (!(await oeffnen("Stundenlöhne"))) befunde.push("② Menüpunkt « Stundenlöhne » fehlt");
await page.waitForTimeout(1500);
await page.evaluate(() => window.scrollTo(0, 0));
const vor = await page.evaluate(ABSCHNITT);
pruefe(!vor.gesetzt && vor.bloecke >= 2, `② vor dem Druck sollte der Abschnitt €/h und die Konditionen Platzhalter sein (gesetzt ${vor.gesetzt}, Blöcke ${vor.bloecke}) — sonst prüft der Druck nichts`);
const pdf = await page.pdf({ path: path.join(OUT, "stundenloehne.pdf"), format: "A4", landscape: true, printBackground: true });
await page.waitForTimeout(800);
const nach = await page.evaluate(ABSCHNITT);
pruefe(nach.gesetzt, "② nach beforeprint : Abschnitt €/h nicht gesetzt");
pruefe(nach.platzhalterZeilen === 0, `② nach beforeprint : ${nach.platzhalterZeilen} Zeilen noch Platzhalter`);
pruefe(nach.zeilen === ALLE.length, `② nach beforeprint : ${nach.zeilen} Zeilen statt ${ALLE.length} Mitarbeiter`);
pruefe(nach.konditionen, "② nach beforeprint : Konditionen mit Gültig-ab nicht gesetzt");
// Der Text des PDF : der letzte Mitarbeiter der Tabelle steht darin.
const { getDocument } = await import("pdfjs-dist/legacy/build/pdf.mjs");
const doc = await getDocument({ data: new Uint8Array(pdf), useSystemFonts: true }).promise;
let text = "";
for (let i = 1; i <= doc.numPages; i++) text += (await (await doc.getPage(i)).getTextContent()).items.map((x) => x.str).join(" ") + "\n";
const letzter = nach.namen[nach.namen.length - 1] || ALLE[ALLE.length - 1];
const normal = (s) => s.replace(/\s+/g, "");
const pdfText = normal(text);
// Der DOM nach dem Druck reicht nicht : React kann NACH dem Schnappschuss setzen (gemessen : der DOM
// hatte 120 Zeilen, das PDF nicht). Also der Text des PDF selbst.
pruefe(/STUNDENLÖHNE\(BRUTTO/i.test(pdfText), `② PDF (${doc.numPages} S.) ohne den Abschnitt « Stundenlöhne (brutto €/h) »`);
pruefe(/KonditionenmitGültig-ab/i.test(pdfText), `② PDF (${doc.numPages} S.) ohne « Konditionen mit Gültig-ab »`);
// … und mit ihrem INHALT : kein Gerüst (« Wird geladen … ») und nicht « Noch nicht gemessen » (Daten nicht gelesen).
pruefe(!/Wirdgeladen/i.test(pdfText), "② PDF : ein Gerüst « Wird geladen … » statt Inhalt");
pruefe(!/Nochnichtgemessen—dieKonditionenwurdennichtgelesen/i.test(pdfText), "② PDF : Konditionen « Noch nicht gemessen » — die Daten waren beim Druck nicht da");
// Jeder Name steht zweimal : Wochenstunden-Tabelle und Stundenlöhne-Tabelle. Der LETZTE der Tabelle
// war vor dem Druck nie gesetzt (Platzhalter) — er prüft, dass der Druck die ganze Tabelle trägt.
const anzahl = pdfText.split(normal(letzter)).length - 1;
pruefe(anzahl >= 2, `② PDF : der letzte Mitarbeiter « ${letzter} » steht ${anzahl}× (erwartet 2× : Wochenstunden und Stundenlöhne)`);
console.error(`[②] vor ${JSON.stringify({ gesetzt: vor.gesetzt, bloecke: vor.bloecke })} · nach ${nach.zeilen} Zeilen, ${nach.platzhalterZeilen} Platzhalter, Konditionen ${nach.konditionen} · PDF ${doc.numPages} Seiten, letzter « ${letzter} »`);
const druckSchreib = schreib.filter((x) => x.startsWith("druck") && LOHN_SCHLUESSEL.test(x));
pruefe(druckSchreib.length === 0, `② Schreibung auf Lohn-Daten beim Öffnen/Drucken : ${druckSchreib.slice(0, 4).join(", ")}`);
const sonst = schreib.filter((x) => !LOHN_SCHLUESSEL.test(x) && !x.startsWith("lohn-monat"));
if (sonst.length) console.error(`[info] andere Schreibungen (Journal, Boot-Nachzüge nach dem Neuladen) : ${[...new Set(sonst.map((x) => x.split(": ")[1]))].join(", ")}`);
// Beim Öffnen von Lohn-Monat (vor dem Klick) schreibt das Lohn-Modul seine Einmal-Nachzüge (frische Welt) : gezählt, nicht EXT-08b.
const vorher = schreib.filter((x) => x.startsWith("lohn-monat"));
if (vorher.length) console.error(`[info] Lohn-Monat öffnen (vor dem Sprung, nicht EXT-08b) : ${vorher.length} Schreibungen — ${[...new Set(vorher.map((x) => x.split(": ")[1]))].join(", ")}`);

console.log(befunde.length ? "ROT\n" + befunde.join("\n") : "GRÜN");
await browser.close(); server.close(); await db.close();
process.exit(befunde.length ? 1 : 0);
