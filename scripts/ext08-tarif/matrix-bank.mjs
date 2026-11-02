#!/usr/bin/env node
// ============================================================
//  EXT-08 · TARIF-MATRIX (Anzeige 3.5) — die Bank am Schirm, lokal, ohne Netz.
//
//  Die GEBAUTE App läuft wie in der Boot-Bank (scripts/r33/boot-bank) gegen
//  das PGlite-Double ; nichts erreicht Staging oder Produktion. Als master
//  angemeldet, werden die drei Tarif-Tabellen vermessen :
//    · VERWALTUNG › Stundenlöhne (Funktionszusatz, Vertragsvolumen,
//      Stundenlöhne je Mitarbeiter & Funktion) ;
//    · Projekte › Preiskatalog je Kunde ;
//    · Projekte › ein Projekt › Soll/Preis/Ist je Funktion.
//  Je Breite (1440, 1024, 768, 390) und Thema (hell, dunkel) :
//    keine Seitenrolle, Kopfzeile und erste Spalte kleben, Zahlen rechts in
//    Tabellenziffern, Dezimalkomma (Sprache de), Ziele ≥ 44 px bis 1024 px,
//    kein Springen beim Tippen, Kopf/Spalte ohne festes Weiß im Dunkelmodus.
//  Die Werte der Felder werden VOR und NACH dem Rundgang gelesen : gleich.
//
//    node scripts/ext08-tarif/matrix-bank.mjs --dist <dir> --out <dir> [--json <datei>]
//  Ausgang 0 = alle Zusicherungen grün, 1 = mindestens eine rot (Liste in stdout).
// ============================================================
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../r33/boot-bank/welt.mjs";
import { PgRest } from "../r33/boot-bank/pgrest.mjs";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const DIST = path.resolve(arg("dist", "dist"));
const OUT = path.resolve(arg("out", "tmp/ext08"));
const FAKE = "https://bank.supabase.co";
fs.mkdirSync(OUT, { recursive: true });

const MIME = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".wasm": "application/wasm" };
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
// Ein Projekt mit Kunde, damit Preiskatalog und Projekt-Tabelle Zeilen tragen.
const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
const rest = new PgRest(db, nutzer);
const konto = KONTEN.find((k) => k.drole === "master");

const CHROME = process.env.CHROME_PATH || (fs.existsSync("/opt/pw-browsers/chromium") && fs.statSync("/opt/pw-browsers/chromium").isFile() ? "/opt/pw-browsers/chromium" : undefined);
const browser = await chromium.launch({ executablePath: CHROME, args: ["--no-sandbox", "--host-resolver-rules=MAP bank.staging.localhost 127.0.0.1"] });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: "block", locale: "de-DE" });
await ctx.routeWebSocket(/.*/, (ws) => {
  ws.onMessage((roh) => {
    let m; try { m = JSON.parse(String(roh)); } catch { return; }
    const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
    const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
    if (event === "phx_join") antwort({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) });
    else antwort({});
  });
});
await ctx.route("**/*", async (route) => {
  const r = route.request(); const url = r.url();
  if (url.startsWith(`http://bank.staging.localhost:${PORT}`)) return route.continue();
  if (!url.startsWith(FAKE)) return route.abort();
  let a; try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); }
  catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
  return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body });
});
const page = await ctx.newPage();
await page.goto(APP, { waitUntil: "domcontentloaded" });
await page.waitForSelector("input[type=email]", { timeout: 60000 });
await page.getByText("Disposition", { exact: true }).first().click().catch(() => {});
await page.fill("input[type=email]", konto.email);
await page.fill("input[type=password]", PASSWORT);
await page.evaluate(() => document.querySelector("form button[type=submit]").click());
await page.waitForSelector("nav.side-nav", { timeout: 120000 });
await page.waitForTimeout(2500);

const NAV = "nav.side-nav button, nav.side-nav a, .mobbar button, .mobbar a";
async function oeffnen(text) {
  // Bei schmaler Breite ist die Seitenleiste zu : auf 1440 öffnen, dann zurück.
  const vp = page.viewportSize();
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForTimeout(200);
  const ok = await page.evaluate(({ sel, t }) => { const el = [...document.querySelectorAll(sel)].find((x) => (x.innerText || "").trim().split("\n")[0] === t); if (el) { el.click(); return true; } return false; }, { sel: NAV, t: text });
  if (!ok) throw new Error("Menüpunkt fehlt: " + text);
  await page.waitForTimeout(1500);
  await page.setViewportSize(vp);
  await page.waitForTimeout(300);
}

/** Misst jede Tarif-Tabelle (Selektor) im aktuellen Schirm. */
async function messen(sel, breite, mitText) {
  return page.evaluate(async ({ sel, breite, mitText }) => {
    const r = (e) => e.getBoundingClientRect();
    const de = document.documentElement;
    const res = { seitenRolle: de.scrollWidth - de.clientWidth, tabellen: [] };
    for (const tbl of [...document.querySelectorAll(sel)].filter((x) => !mitText || x.textContent.includes(mitText))) {
      const sc = tbl.closest(".table-scroll");
      const t = { anker: tbl.className + " @" + (sc ? sc.className : "—"), fehler: [] };
      if (!sc) { t.fehler.push("keine .table-scroll-Hülle"); res.tabellen.push(t); continue; }
      const cs = getComputedStyle(sc);
      // Die Hülle selbst darf die Seite nicht verbreitern.
      if (r(sc).right > de.clientWidth + 1) t.fehler.push(`Hülle ragt ${Math.round(r(sc).right - de.clientWidth)} px über die Seite`);
      const ths = [...tbl.querySelectorAll("thead th")];
      // Kopfzeile klebt : vertikal rollen (wenn die Hülle rollt), sonst sticky-Erklärung lesen.
      if (ths.length) {
        const pos = getComputedStyle(ths[0]).position;
        if (pos !== "sticky") t.fehler.push("Kopfzeile klebt nicht (position " + pos + ")");
        const bg = getComputedStyle(ths[ths.length - 1]).backgroundColor;
        t.kopfFarbe = bg;
        if (/rgba\(0, 0, 0, 0\)|transparent/.test(bg)) t.fehler.push("Kopfzeile ohne Grund (durchsichtig)");
      }
      // Erste Spalte klebt, wenn die Tabelle eine Zeilenbeschriftung hat.
      const erste = tbl.querySelector("tbody tr > td:first-child");
      // Am Telefon wird eine .tbl-karten-Tabelle zu Karten (kein waagrechtes Rollen) : dort klebt nichts.
      const karten = tbl.classList.contains("tbl-karten") && breite <= 620;
      const hatBeschriftung = !karten && erste && !erste.querySelector("input,select") && tbl.querySelectorAll("tbody tr > td").length > 1;
      if (hatBeschriftung) {
        const p = getComputedStyle(erste).position;
        if (p !== "sticky") t.fehler.push("erste Spalte klebt nicht (position " + p + ")");
        if (sc.scrollWidth > sc.clientWidth + 1) {
          const x0 = r(erste).left; sc.scrollLeft = 120; await new Promise((z) => requestAnimationFrame(() => requestAnimationFrame(z)));
          const x1 = r(erste).left; sc.scrollLeft = 0;
          if (Math.abs(x1 - x0) > 1) t.fehler.push(`erste Spalte wandert beim Rollen um ${Math.round(x0 - x1)} px`);
          // die klebende Zelle deckt, was unter ihr durchläuft
          const bg = getComputedStyle(erste).backgroundColor;
          if (/rgba\(0, 0, 0, 0\)|transparent/.test(bg)) t.fehler.push("erste Spalte ohne Grund (durchsichtig)");
          t.spalteFarbe = bg;
        }
        const kopfErste = tbl.querySelector("thead th:first-child");
        if (kopfErste && getComputedStyle(kopfErste).left !== "0px") t.fehler.push("Kopf der ersten Spalte klebt nicht links");
        // Die Ecke (klebt oben UND links) liegt über den Kopfzellen, die beim waagrechten Rollen unter ihr durchlaufen.
        const kopfZweite = tbl.querySelector("thead th:nth-child(2)");
        if (kopfErste && kopfZweite) {
          const z1 = +getComputedStyle(kopfErste).zIndex || 0; const z2 = +getComputedStyle(kopfZweite).zIndex || 0;
          if (z1 <= z2) t.fehler.push(`Kopfzellen laufen über die Ecke (z-index Ecke ${z1} ≤ Kopf ${z2})`);
        }
      }
      // Zahlenfelder : rechtsbündig, Tabellenziffern, Sprache de (Dezimalkomma), feste Breite.
      const felder = [...tbl.querySelectorAll("input[type=number], input[inputmode=decimal]")];
      // Ein gespeicherter Bruch steht mit Komma da (« 19,5 »), nie mit Punkt.
      const punkt = felder.find((f) => f.type !== "number" && /\d\.\d/.test(f.value || f.placeholder || ""));
      if (punkt) t.fehler.push(`Zahl mit Dezimalpunkt angezeigt (« ${punkt.value || punkt.placeholder} »)`);
      t.felder = felder.length;
      for (const f of felder.slice(0, 40)) {
        const s = getComputedStyle(f);
        if (s.textAlign !== "right" && s.textAlign !== "end") { t.fehler.push(`Zahlenfeld nicht rechtsbündig (${s.textAlign})`); break; }
      }
      for (const f of felder.slice(0, 40)) {
        const s = getComputedStyle(f);
        if (!/tabular-nums/.test(s.fontVariantNumeric)) { t.fehler.push("Zahlenfeld ohne Tabellenziffern"); break; }
      }
      // Dezimalkomma : ein geklontes Feld (ohne React-Handler) an derselben Stelle nimmt « 19,5 » an.
      if (felder[0]) {
        const k = felder[0].cloneNode(); k.value = ""; k.removeAttribute("disabled"); felder[0].parentElement.appendChild(k);
        k.focus(); document.execCommand("insertText", false, "19,5");
        t.komma = k.value; k.remove();
        // Feld mit Komma-Text (inputmode decimal) behält « 19,5 » ; ein Zahlenfeld müsste « 19.5 » liefern.
        if (k.value !== "19.5" && !(k.inputMode === "decimal" && k.value === "19,5")) t.fehler.push(`Dezimalkomma nicht angenommen (« 19,5 » → « ${t.komma} »)`);
      }
      // Ziele ≥ 44 px bis 1024 px (Tablet, Telefon).
      if (breite <= 1024) {
        const ziele = [...tbl.querySelectorAll("input,select,button")].filter((e) => r(e).width > 0);
        const klein = ziele.filter((e) => r(e).height < 44 - 0.5);
        if (klein.length) t.fehler.push(`${klein.length}/${ziele.length} Ziele unter 44 px (z. B. ${klein[0].tagName.toLowerCase()}.${klein[0].className} ${Math.round(r(klein[0]).height)} px)`);
      }
      // Springen : Breite der Spalte vor/nach einer langen Eingabe im geklonten Feld.
      if (felder[0]) {
        const td = felder[0].closest("td"); const w0 = r(td).width; const tw0 = r(tbl).width;
        const k = felder[0].cloneNode(); k.removeAttribute("disabled"); k.style.position = ""; felder[0].replaceWith(k);
        k.value = "12345.75"; await new Promise((z) => requestAnimationFrame(() => requestAnimationFrame(z)));
        const w1 = r(td).width; const tw1 = r(tbl).width; k.replaceWith(felder[0]);
        if (Math.abs(w1 - w0) > 0.5 || Math.abs(tw1 - tw0) > 0.5) t.fehler.push(`Spalte springt beim Tippen (${Math.round(w0)}→${Math.round(w1)} px)`);
      }
      res.tabellen.push(t);
    }
    return res;
  }, { sel, breite, mitText });
}

const werte = () => page.evaluate(() => [...document.querySelectorAll(".tbl input, .tbl select")].map((e) => e.value + "|" + (e.placeholder || "")).join(";"));

const BREITEN = [1440, 1024, 768, 390];
const befunde = []; const protokoll = [];
async function rundgang(name, sel, vorbereiten, mitText) {
  for (const theme of ["light", "dark"]) {
    for (const w of BREITEN) {
      await page.setViewportSize({ width: w, height: w <= 390 ? 844 : 900 });
      await page.evaluate((t) => { document.documentElement.dataset.theme = t; }, theme);
      await page.waitForTimeout(250);
      if (vorbereiten) await vorbereiten();
      const vorher = await werte();
      const m = await messen(sel, w, mitText);
      const nachher = await werte();
      const ctxName = `${name} ${w}px ${theme}`;
      if (m.seitenRolle > 0) befunde.push(`${ctxName}: Seite rollt waagrecht (${m.seitenRolle} px)`);
      if (!m.tabellen.length) befunde.push(`${ctxName}: keine Tabelle gefunden (${sel})`);
      for (const t of m.tabellen) for (const f of t.fehler) befunde.push(`${ctxName}: ${f} — ${t.anker.slice(0, 60)}`);
      if (vorher !== nachher) befunde.push(`${ctxName}: Werte haben sich beim Messen geändert`);
      protokoll.push({ name, w, theme, seitenRolle: m.seitenRolle, tabellen: m.tabellen.map(({ anker, felder, komma, kopfFarbe, spalteFarbe, fehler }) => ({ anker, felder, komma, kopfFarbe, spalteFarbe, fehler: fehler.length })) });
      await page.screenshot({ path: path.join(OUT, `${name}-${w}-${theme}.png`), fullPage: false });
      // Desktop : jede Tabellen-Hülle einzeln (unabhängig von Rollstand und Hinweisen) — Pixel-Vergleich vorher/nachher.
      if (w === 1440 || w === 390) {
        const n = await page.evaluate(({ sel, mitText }) => { let i = 0;
          for (const t of [...document.querySelectorAll(sel)].filter((x) => !mitText || x.textContent.includes(mitText))) { const h = t.closest(".table-scroll"); if (h) h.setAttribute("data-ext08", String(i++)); }
          return i; }, { sel, mitText });
        for (let i = 0; i < n; i++) {
          const h = page.locator(`[data-ext08="${i}"]`);
          await h.scrollIntoViewIfNeeded();
          await page.mouse.move(1, 1);
          // Thema-Übergänge und Einblendungen abwarten : sonst misst der Vergleich die Uhr, nicht die Änderung.
          await page.evaluate(() => Promise.all(document.getAnimations().filter((x) => Number.isFinite(x.effect?.getComputedTiming().iterations)).map((x) => x.finished.catch(() => {}))));
          await page.waitForTimeout(400);
          await page.evaluate(() => document.querySelectorAll(".toast, [role=status]").forEach((e) => { e.style.visibility = "hidden"; }));
          // Am Telefon waagrecht gerollt : die erste Spalte muss stehen bleiben.
          if (w === 390) await h.evaluate((e) => { e.scrollLeft = 160; });
          await h.screenshot({ path: path.join(OUT, `${w === 390 ? "telefon" : "tabelle"}-${name}-${theme}-${i}.png`) });
          if (w === 390) await h.evaluate((e) => { e.scrollLeft = 0; });
        }
        await page.evaluate(() => document.querySelectorAll("[data-ext08]").forEach((e) => e.removeAttribute("data-ext08")));
      }
    }
  }
}

await oeffnen("Stundenlöhne");
await page.waitForSelector(".tbl.loehne", { timeout: 30000 });
// Die Haupttabelle in den Blick : die dritte Sektion (Stundenlöhne je Mitarbeiter).
const loehneVorbereiten = async () => {
  await page.evaluate(() => { const t = document.querySelectorAll(".tbl.loehne"); const z = t[t.length - 1]; if (z) z.closest(".sec, section")?.scrollIntoView({ block: "start" }); });
  // EXT-08b (28.10.2026) : la table des Stundenlöhne se pose quand la page l'approche
  // (SichtbarBlock), ses lignes un cadre plus tard (SichtbarZeilen) — attendre qu'elles soient là.
  await page.waitForFunction(() => { const t = [...document.querySelectorAll(".tarif-matrix .tbl.loehne")]; const z = t[t.length - 1];
    return t.length >= 3 && z && z.querySelector("tbody tr:not([data-platzhalter]) input"); }, null, { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(300);
};
await loehneVorbereiten();
const loehneWerte0 = await werte();
await rundgang("loehne", ".tbl.loehne", loehneVorbereiten);
const loehneWerte1 = await werte();
if (loehneWerte0 !== loehneWerte1) befunde.push("loehne: Werte vor/nach dem Rundgang verschieden");
fs.writeFileSync(path.join(OUT, "loehne-werte.txt"), loehneWerte1);

// 28.10.2026 · EXT-06 · 3.5.1 (Koordinator #23 10:32Z, RETEST Lohn ff22fba06) — AM TELEFON DECKTE DIE
// KLEBENDE NAMENSSPALTE DAS FELD « DATEV-PNr. » UND SEINEN HINWEIS ZU. Mechanik : der Browser rollt ein
// fokussiertes Feld an den LINKEN Rand der Hülle — dorthin, wo die klebende Spalte liegt. Je Thema bei
// 390 px, wie die Person : Feld antippen (Fokus), eine ungültige Nummer tippen, Enter (der Hinweis
// erscheint, nichts wird gespeichert). Zusicherung : Feld UND Hinweis liegen oben (elementFromPoint),
// nicht unter der Namensspalte. Danach den Entwurf zurücknehmen (Wert unverändert).
for (const theme of ["light", "dark"]) {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate((t) => { document.documentElement.dataset.theme = t; }, theme);
  await page.waitForTimeout(250);
  await loehneVorbereiten();
  const feld = page.locator('.tarif-matrix .tbl.loehne tbody tr:not([data-platzhalter]) input[aria-label="DATEV-Personalnummer"]').first();
  if (!(await feld.count())) { befunde.push(`loehne 390px ${theme} (3.5.1): Feld DATEV-PNr. fehlt`); continue; }
  const vorher = await feld.inputValue();
  await feld.evaluate((e) => { const sc = e.closest(".table-scroll"); sc.scrollLeft = sc.scrollWidth; });
  await feld.focus();
  await page.keyboard.press("End"); await page.keyboard.type("0"); await page.keyboard.press("Enter");
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(OUT, `telefon-pnr-fokus-${theme}.png`) });
  const tel = await feld.evaluate((e) => {
    const td = e.closest("td"); const sc = e.closest(".table-scroll"); const fehler = [];
    const links = td.parentElement.firstElementChild.getBoundingClientRect().right; const rechts = sc.getBoundingClientRect().right;
    // ganz sichtbar = rechts der klebenden Spalte und innerhalb der Hülle
    const sichtbar = (x, name) => { const r = x.getBoundingClientRect();
      if (r.left < links - 1 || r.right > rechts + 1) fehler.push(`${name} liegt bei ${Math.round(r.left)}–${Math.round(r.right)} px, sichtbar ist ${Math.round(links)}–${Math.round(rechts)} px (Namensspalte klebt bis ${Math.round(links)})`); };
    sichtbar(e, "Feld DATEV-PNr.");
    const h = td.querySelector('[role="alert"]');
    if (!h) fehler.push("kein Hinweis nach ungültiger Eingabe"); else sichtbar(h, "Hinweis");
    return { fehler, spalteRechts: Math.round(links), huelleRechts: Math.round(rechts), aktiv: document.activeElement === e };
  });
  // den Entwurf zurücknehmen : Feld leeren, alten Wert tippen, verlassen
  await feld.fill(vorher); await feld.evaluate((e) => e.blur());
  await page.waitForTimeout(200);
  protokoll.push({ name: "loehne-telefon-pnr", theme, ...tel });
  for (const f of tel.fehler) befunde.push(`loehne 390px ${theme} (3.5.1): ${f}`);
}

await oeffnen("Projekte & Nachträge");
// Preiskatalog : einen Kunden wählen.
const kunde = page.locator("input[list=pj-kunden]").first();
if (await kunde.count()) {
  await kunde.fill("Kunde Bank");
  await page.waitForTimeout(400);
  await rundgang("preiskatalog", "[data-anker=pm-projekt-bearbeiten] .tbl", async () => {
    await page.evaluate(() => document.querySelector("[data-anker=pm-projekt-bearbeiten]")?.scrollIntoView({ block: "start" }));
  });
} else befunde.push("preiskatalog: Kundenfeld nicht gefunden");

// Ein Projekt aus einer Plan-Nummer übernehmen (nur im Double) und öffnen : Soll/Preis/Ist je Funktion.
await page.setViewportSize({ width: 1440, height: 900 });
const uebernehmen = page.locator("button", { hasText: /A-Nr A-2270/ }).first();
if (await uebernehmen.count()) { await uebernehmen.click(); await page.waitForTimeout(1200); }
const karte = page.locator("[data-anker=projekte] button, [data-anker=projekte] [role=button]", { hasText: /A-2270/ }).first();
if (await karte.count()) { await karte.click(); await page.waitForTimeout(1200); }
if (await page.locator("text=Preis €/h").count()) {
  await rundgang("projekt", "table.tbl:has(td.b)", async () => {
    await page.evaluate(() => { const td = [...document.querySelectorAll("td.b")].find((x) => /Preis/.test(x.textContent)); td?.closest(".table-scroll")?.scrollIntoView({ block: "center" }); });
  }, "Preis €/h");
} else befunde.push("projekt: Projekt-Tabelle (Preis €/h) nicht erreicht");

const ergebnis = { befunde, protokoll };
if (arg("json")) fs.writeFileSync(arg("json"), JSON.stringify(ergebnis, null, 1));
console.log(befunde.length ? "ROT\n" + befunde.join("\n") : "GRÜN");
await browser.close(); server.close(); await db.close();
process.exit(befunde.length ? 1 : 0);
