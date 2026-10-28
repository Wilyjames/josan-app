// RETEST 3.5.5 · RETEST-355-4 · Rollen verwaltung + administrator (master) — NUR STAGING-UI, nur VT2609-Testkonten.
//   node scripts/retest355/verwaltung/pruefen.mjs --trocken   Anmeldedaten/Selektoren prüfen, nichts öffnen
//   node scripts/retest355/verwaltung/pruefen.mjs             echter Lauf (nur auf Wort des Koordinators)
//   RETEST355_URL / JOSAN_STAGING_URL  Staging-Adresse ; JOSAN_V10_KAMPAGNE_PASSWORT nur gelesen, nie ausgegeben.
// Jeder Punkt : Ansicht · Schritt · erwartet · beobachtet · GRÜN/ROT (NICHT MÖGLICH : Grund). Es wird NICHTS geschrieben :
// Stammdaten/Büro-Personal werden nur angeschaut (Abbrechen), der Lesequelle-Knopf wird nie gedrückt.
// OFFEN FÜR START (GESCHLOSSEN RETEST-355-4, nur lesend aus dem Code) :
//  · Lesequelle (EXT-33 9aa049c5c) : KV/Tables-Knöpfe erscheinen erst nach « Lese-Umschalter (Team) anzeigen » (DiagnoseView.jsx:1238/1280) ;
//    das Skript klickt nur diesen Lesen-Knopf, KV/Tables nie (Umstellen verlangt das Wort « UMSTELLEN », l.661).
//  · Büro-Hinweis : data-anker lohn.buero-personal.nur-verwaltung (EXT-15 2e1ae93dc) ; Funktionen : funktionsliste.liste/.zeile ; admin-accounts list : DiagnoseView.jsx:392.
//  · Vorschlag, bestätigt START : ob verwaltung die Menüs diagnose/lohnauto sieht und ob Büro-Personal eine Zeile mit Konto hat — sonst « NICHT MÖGLICH : Grund ».
//  · Nicht lokal gelaufen : kein Dry-Run gegen vite+PGlite (das Double kennt kein verwaltung-Konto) ; nur node --check und --trocken.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { anmeldenVt2609ImFenster } from "../../v10/oeil/vt2609-anmeldung.mjs";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const BELEG = path.resolve(HIER, "../../../docs/AUTOPILOT/RETEST355/verwaltung");
const STAGING = (process.env.RETEST355_URL || process.env.JOSAN_STAGING_URL || "https://josan-app-staging.josan-cockpit.workers.dev").replace(/\/+$/, "");
const KONTO = { verwaltung: "p-rolle-verwaltung@josan-test.invalid", administrator: "p-rolle-master@josan-test.invalid" };
const TROCKEN = process.argv.includes("--trocken");
const ERG = [];
const uhr = () => new Date().toISOString().slice(11, 19) + "Z";

function melde(status, ansicht, schritt, erwartet, beobachtet, rolle) {
  const z = { status, ansicht, schritt, erwartet, beobachtet: String(beobachtet || "").replace(/\s+/g, " ").slice(0, 300), rolle, zeit: uhr() };
  ERG.push(z);
  console.log(`${status.padEnd(14)} · ${rolle} · ${ansicht} · ${schritt} · erwartet: ${erwartet} · beobachtet: ${z.beobachtet}`);
}
const gruen = (bed, ...a) => melde(bed ? "GRÜN" : "ROT", ...a);

async function starten() {
  try { return await chromium.launch(); } catch { return chromium.launch({ executablePath: "/opt/pw-browsers/chromium" }); }
}

/** Sitzung je Rolle ; protokolliert Schreib-Anfragen (nicht-GET auf rest/v1, rpc, functions) und HTTP-Fehler. */
async function sitzung(browser, rolle, geraet) {
  const ctx = await browser.newContext({ viewport: geraet === "telefon" ? { width: 390, height: 844 } : { width: 1280, height: 900 },
    colorScheme: "light", locale: "de-DE", serviceWorkers: "block", ...(geraet === "telefon" ? { isMobile: true, hasTouch: true, deviceScaleFactor: 2 } : {}) });
  const page = await ctx.newPage();
  let r = { lebt: false };
  for (let v = 0; v < 3 && !r.lebt; v++) {
    try { await page.goto(STAGING + "/", { waitUntil: "domcontentloaded", timeout: 90000 }); r = await anmeldenVt2609ImFenster(page, { karte: { konto: KONTO[rolle] }, sekunden: 90 }); }
    catch (e) { r = { lebt: false, zustand: "fehler", grund: String(e.message).split("\n")[0] }; }
  }
  if (!r.lebt) { await ctx.close(); throw new Error(`Anmeldung ${rolle}: ${r.zustand}`); }
  await page.waitForSelector("nav.side-nav, nav", { timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(2500);
  const netz = { schreib: [], fehler: [] };
  page.on("request", (q) => { const u = q.url(); if (q.method() !== "GET" && /\/(rest|functions)\/v1\//.test(u)) netz.schreib.push(`${q.method()} ${new URL(u).pathname}`); });
  page.on("response", (x) => { const u = x.url(); if (x.status() >= 400 && /\/(rest|auth|functions)\/v1\//.test(u)) netz.fehler.push(`${x.status()} ${new URL(u).pathname}`); });
  return { ctx, page, netz };
}
const geh = async (page, view) => { const ok = await page.waitForFunction((v) => { const b = document.querySelector(`[data-view="${v}"]`); if (b) { b.click(); return true; } return false; }, view, { timeout: 15000 }).then(() => true).catch(() => false); await page.waitForTimeout(2000); return ok; };
const shot = (page, name) => page.screenshot({ path: path.join(BELEG, name + ".png"), timeout: 30000 }).catch(() => {});

// ---- Punkt 1 · Stammdaten öffnen schreibt nichts ; Lesequelle nur per Knopf ----
async function punkt1(browser, rolle) {
  const A = "Stammdaten (Öffnen)";
  const s = await sitzung(browser, rolle, "desktop");
  try {
    if (!(await geh(s.page, "stamm"))) return melde("NICHT MÖGLICH", A, "Menü Stammdaten", "Eintrag vorhanden", "data-view=stamm fehlt für diese Rolle", rolle);
    s.netz.schreib.length = 0;
    await s.page.waitForTimeout(8000);   // Ruhezeit: ein schreibender Abgleich beim Öffnen würde hier auftauchen
    await s.page.evaluate(() => scrollTo(0, document.body.scrollHeight)); await s.page.waitForTimeout(1500);
    gruen(s.netz.schreib.length === 0, A, "Stammdaten öffnen, 8 s ruhen, bis Seitenende scrollen", "keine Schreib-Anfrage (POST/PATCH/PUT/DELETE auf rest/rpc/functions)", s.netz.schreib.join(" | ") || "keine Schreib-Anfrage", rolle);
    // Lesequelle : nur LESEN, ob der Umschalter existiert und nur als Knopf (kein Klick)
    if (await geh(s.page, "diagnose")) {
      // Die KV/Tables-Knöpfe erscheinen erst nach « Lese-Umschalter (Team) anzeigen » (rfLaden, nur Lesen, DiagnoseView.jsx:1238) ; KV/Tables selbst wird nie gedrückt.
      await s.page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Lese-Umschalter \(Team\) anzeigen/.test(x.innerText)); if (b) b.click(); });
      await s.page.waitForTimeout(3000);
      const q = await s.page.evaluate(() => { const t = document.body.innerText; return { lesequelle: /Lesequelle|Tables|KV/.test(t), knoepfe: [...document.querySelectorAll("button")].filter((b) => /^(✓ )?(KV|Tables)$/.test(b.innerText.trim())).length }; });
      melde(q.knoepfe ? "GRÜN" : "NICHT MÖGLICH", "Diagnose › Lesequelle", "Umschalter anschauen (nicht klicken)", "Abgleich nur per Knopf KV/Tables", `Knöpfe=${q.knoepfe} · Text=${q.lesequelle}`, rolle);
    } else melde("NICHT MÖGLICH", "Diagnose › Lesequelle", "Menü Diagnose", "Eintrag vorhanden", "data-view=diagnose fehlt für diese Rolle (kein Befund bei verwaltung: Diagnose gehört dem Administrator)", rolle);
  } finally { await s.ctx.close(); }
}

// ---- Punkt 2 · Büro-Personal: Feldsperre-Hinweis NICHT für verwaltung, Felder änderbar ----
async function punkt2(browser, rolle) {
  const A = "Lohn › Büro › Büro-Personal";
  const s = await sitzung(browser, rolle, "desktop");
  const BP = "[data-anker='lohn.buero-personal']", FORM = "[data-anker='lohn.buero-personal.form']";
  try {
    if (!(await geh(s.page, "lohnauto"))) return melde("NICHT MÖGLICH", A, "Menü Lohn", "Eintrag vorhanden", "data-view=lohnauto fehlt für diese Rolle", rolle);
    const reiter = await s.page.waitForFunction(() => { const b = [...document.querySelectorAll("button")].find((x) => x.innerText.trim() === "Büro"); if (b) b.click(); return !!b; }, null, { timeout: 15000 }).then(() => true).catch(() => false);
    if (!reiter) return melde("NICHT MÖGLICH", A, "Reiter Büro", "Reiter vorhanden", "Reiter « Büro » fehlt", rolle);
    await s.page.waitForSelector(BP, { timeout: 30000 }); await s.page.waitForTimeout(1500);
    const zeilen = await s.page.evaluate((bp) => [...document.querySelectorAll(`${bp} tbody tr[data-buero-key]`)].map((tr) => ({ key: tr.dataset.bueroKey, konto: / · Konto/.test(tr.innerText), text: tr.innerText.replace(/\s+/g, " ").slice(0, 60) })), BP);
    // Nicht-Büro-Fiche = Zeile mit Konto (Profil/Dispo) ; nur anschauen, Abbrechen, nie speichern.
    const z = zeilen.find((x) => x.konto);
    if (!z) return melde("NICHT MÖGLICH", A, "Zeile mit Konto öffnen", "Zeile vorhanden", `${zeilen.length} Zeilen, keine mit Konto`, rolle);
    const geoeffnet = await s.page.evaluate(({ bp, k }) => { const b = [...document.querySelector(`${bp} tbody tr[data-buero-key="${CSS.escape(k)}"]`).querySelectorAll("button")].find((x) => x.innerText.trim() === "Bearbeiten" && !x.disabled); if (b) { b.click(); return true; } return false; }, { bp: BP, k: z.key });
    if (!geoeffnet) return melde("NICHT MÖGLICH", A, "Bearbeiten", "Knopf aktiv", "« Bearbeiten » fehlt oder gesperrt", rolle);
    await s.page.waitForSelector(FORM, { timeout: 10000 });
    const r = await s.page.evaluate((f) => ({ hinweis: !!document.querySelector("[data-anker='lohn.buero-personal.nur-verwaltung']") || /Diese Fiche ist keine Büro-Fiche/.test(document.querySelector(f).innerText),
      felder: [...document.querySelectorAll(`${f} input`)].filter((i) => i.type !== "checkbox" && i.type !== "hidden").map((i) => ({ aus: i.disabled }))}), FORM);
    const offen = r.felder.filter((x) => !x.aus).length;
    await s.page.evaluate((f) => { const b = [...document.querySelectorAll(`${f} button`)].find((x) => x.innerText.trim() === "Abbrechen"); if (b) b.click(); }, FORM);
    gruen(!r.hinweis, A, "Zeile mit Konto › Bearbeiten (Abbrechen, nichts gespeichert)", "Hinweis « Diese Fiche ist keine Büro-Fiche … » NICHT sichtbar (nur lohn)", `Hinweis=${r.hinweis}`, rolle);
    gruen(offen > 0, A, "Felder des Formulars zählen", "verwaltung darf Felder ändern: mindestens ein Feld nicht gesperrt", `${offen} von ${r.felder.length} Feldern offen`, rolle);
  } finally { await s.ctx.close(); }
}

// ---- Punkt 3 · Stammdaten › Funktionen am Telefon 390: keine eigene Scrollfläche, Seite scrollt, letzter Eintrag erreichbar ----
async function punkt3(browser, rolle) {
  const A = "Stammdaten › Funktionen (Telefon 390)";
  const s = await sitzung(browser, rolle, "telefon");
  try {
    // Telefon : Menü steckt evtl. hinter dem Burger ; die Ansicht lässt sich auch über data-view (Mobbar/Seitenmenü) erreichen
    if (!(await geh(s.page, "stamm"))) {
      await s.page.evaluate(() => { const b = document.querySelector(".burger, [data-anker='menue-auf'], button[aria-label*='Menü']"); if (b) b.click(); });
      if (!(await geh(s.page, "stamm"))) return melde("NICHT MÖGLICH", A, "Menü Stammdaten", "Eintrag vorhanden", "data-view=stamm nicht erreichbar", rolle);
    }
    await s.page.waitForSelector("[data-anker='funktionsliste.liste']", { timeout: 30000 }).catch(() => {});
    const sichtbar = await s.page.evaluate(() => { const l = document.querySelector("[data-anker='funktionsliste.liste']"); if (l) { l.scrollIntoView({ block: "start" }); document.querySelectorAll("details").forEach((d) => { if (d.contains(l)) d.open = true; }); } return !!l; });
    if (!sichtbar) return melde("NICHT MÖGLICH", A, "Liste « Mitarbeiter nach Funktion einordnen »", "Liste vorhanden", "data-anker=funktionsliste.liste fehlt (Rolle ohne Lesen?)", rolle);
    await s.page.waitForTimeout(1200);
    const m = await s.page.evaluate(() => {
      const l = document.querySelector("[data-anker='funktionsliste.liste']"); const cs = getComputedStyle(l);
      return { overflowY: cs.overflowY, maxH: cs.maxHeight, ch: l.clientHeight, sh: l.scrollHeight, zeilen: l.querySelectorAll("[data-anker='funktionsliste.zeile']").length, vh: innerHeight };
    });
    const eigen = /auto|scroll/.test(m.overflowY) && m.sh > m.ch + 1;
    gruen(!eigen, A, "Liste messen (overflow-y, clientHeight vs scrollHeight)", "keine eigene Scrollfläche bis 620 px (Entscheid A)", `overflow-y=${m.overflowY} · max-height=${m.maxH} · ${m.ch}/${m.sh} px · ${m.zeilen} Zeilen · Viewport ${m.vh}`, rolle);
    // Seite bis zum Ende scrollen (Touch-ähnlich: Rad auf der Liste), prüfen: Seitenende erreicht, letzter Eintrag im Fenster
    const box = await s.page.evaluate(() => { const l = document.querySelector("[data-anker='funktionsliste.liste']").getBoundingClientRect(); return { x: l.x + l.width / 2, y: Math.min(Math.max(l.y + 40, 60), innerHeight - 60) }; });
    await s.page.mouse.move(box.x, box.y);
    for (let i = 0; i < 40; i++) { await s.page.mouse.wheel(0, 900); await s.page.waitForTimeout(120); }
    await s.page.waitForTimeout(800);
    const e = await s.page.evaluate(() => { const z = [...document.querySelectorAll("[data-anker='funktionsliste.zeile']")].pop(); const r = z && z.getBoundingClientRect();
      const se = document.scrollingElement; return { seitenEnde: se.scrollTop + innerHeight >= se.scrollHeight - 2, letzter: !!r && r.top < innerHeight && r.bottom > 0, rest: r ? Math.round(r.bottom - innerHeight) : null }; });
    gruen(e.seitenEnde, A, "Mausrad/Touch-Rad über der Liste, 40 Schritte", "Seite scrollt bis zu ihrem Ende, Rad bleibt nicht an der Liste hängen", `Seitenende=${e.seitenEnde}`, rolle);
    gruen(e.letzter, A, "letzten Eintrag prüfen", "letzter Eintrag im Fenster sichtbar", `sichtbar=${e.letzter} · Unterkante ${e.rest} px unter Fensterrand`, rolle);
    await shot(s.page, "03-funktionen-telefon-ende-" + rolle);   // nur Stammdaten-Liste ; vor Abgabe auf VT2609-Daten prüfen oder löschen
  } finally { await s.ctx.close(); }
}

// ---- Punkt 4 · Konten-Liste (admin-accounts list) lädt ohne Fehler ----
async function punkt4(browser, rolle) {
  const A = "Konten-Liste (admin-accounts list)";
  const s = await sitzung(browser, rolle, "desktop");
  try {
    const antworten = [];
    s.page.on("response", async (x) => { if (/\/functions\/v1\/admin-accounts/.test(x.url())) antworten.push(x.status()); });
    const ziele = ["verwaltung", "diagnose"];
    let ort = null;
    for (const v of ziele) { if (await geh(s.page, v)) { await s.page.waitForTimeout(6000); if (antworten.length) { ort = v; break; } } }
    if (!antworten.length) return melde("NICHT MÖGLICH", A, "Ansicht Verwaltung/Diagnose öffnen", "Aufruf admin-accounts list", `kein Aufruf gesehen (Rolle ${rolle} sieht ${ziele.join("/")} nicht oder liest die Konten nicht)`, rolle);
    const fehlerText = await s.page.evaluate(() => [...document.querySelectorAll("[data-testid=dg-konten-grund], [role=alert]")].map((e) => e.innerText.replace(/\s+/g, " ").trim()).filter(Boolean).join(" / "));
    gruen(antworten.every((c) => c < 400) && !/Konten/.test(fehlerText), A, `Ansicht ${ort} öffnen, Antwort von admin-accounts list`, "HTTP < 400, keine Konten-Fehlermeldung", `HTTP ${antworten.join(",")} · Meldung: ${fehlerText || "keine"}`, rolle);
  } finally { await s.ctx.close(); }
}

async function lauf() {
  fs.mkdirSync(BELEG, { recursive: true });
  if (TROCKEN) { // Trockenlauf : nichts öffnen, nur Voraussetzungen melden
    console.log(`TROCKEN · Ziel ${STAGING.replace(/^https?:\/\//, "")} · Passwort ${process.env.JOSAN_V10_KAMPAGNE_PASSWORT ? "gesetzt" : "FEHLT"} · Konten ${Object.keys(KONTO).join(", ")}`);
    return;
  }
  if (!process.env.JOSAN_V10_KAMPAGNE_PASSWORT) throw new Error("BLOQUÉ: JOSAN_V10_KAMPAGNE_PASSWORT fehlt");
  const browser = await starten();
  try {
    for (const [name, fn, rollen] of [["Punkt 1", punkt1, ["verwaltung", "administrator"]], ["Punkt 2", punkt2, ["verwaltung"]], ["Punkt 3", punkt3, ["verwaltung"]], ["Punkt 4", punkt4, ["verwaltung", "administrator"]]])
      for (const r of rollen) { try { await fn(browser, r); } catch (e) { melde("NICHT MÖGLICH", name, "Ablauf", "läuft durch", String(e.message || e).split("\n")[0], r); } }
  } finally { await browser.close(); }
  fs.writeFileSync(path.join(BELEG, "ergebnis.json"), JSON.stringify(ERG, null, 1));
  const g = ERG.filter((z) => z.status === "GRÜN").length, rt = ERG.filter((z) => z.status === "ROT").length, nm = ERG.filter((z) => z.status === "NICHT MÖGLICH").length;
  console.log(`SUMME grün ${g} · rot ${rt} · nicht möglich ${nm}`);
}
await lauf();
