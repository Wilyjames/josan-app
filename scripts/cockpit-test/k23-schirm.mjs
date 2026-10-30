// ============================================================
//  COCKPIT-TEST · KAPITEL 23 — AM SCHIRM, AUF STAGING.
//
//  Spielt die Punkte K23.n (docs/COCKPIT-TEST/ERGEBNIS-k3-k23.md) mit den
//  Rollenkonten p-rolle-chefin und p-rolle-teamleiter, bei 390 px und am
//  Desktop. Fotos gehen in --fotos (Standard : ./k23-fotos, NICHT
//  committen). Personennamen werden im Foto maskiert.
//
//  Schreibt höchstens EINE Aufgabe « TEST-COCKPIT K23 … » (--schreiben),
//  löscht und überschreibt nichts. Nur Staging : die Adresse wird geprüft.
//
//    node scripts/cockpit-test/k23-schirm.mjs [--fotos DIR] [--schreiben]
//    JOSAN_V10_KAMPAGNE_PASSWORT   nur Staging, nur gelesen, nie ausgegeben
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { chromium } from "playwright";
import { umgebungVonHost } from "../../src/lib/umgebung.js";

const STAGING = (process.env.JOSAN_STAGING_URL || "https://josan-app-staging.josan-cockpit.workers.dev").replace(/\/+$/, "");
const arg = (n, d = null) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const FOTOS = path.resolve(arg("--fotos", "k23-fotos"));
const SCHREIBEN = process.argv.includes("--schreiben");
const KONTO = (r) => `p-rolle-${r}@josan-test.invalid`;
const VP = [[390, 844], [1280, 900]];
// Alles, was Personennamen tragen kann : Kompass (Verantwortliche, Betroffene), MA-Dashboard,
// Berichte, Objekt-Zeilen des Digest/Radar, Gruß, Überwachungs- und Zielzeilen, Plan-Zellen.
const MASKE = ['[data-anker^="kompass"]', ".kompass", '[data-anker="gf.ma-dashboard"]', '[data-anker="gf.berichte"]',
  ".d4-objekte", ".d4-gitter", ".koo-digest", ".kf-item-g", "td", ".plan-zelle", ".ma-name", ".ueb-zeile", ".ziel-zeile"];

if (umgebungVonHost(new URL(STAGING).hostname) !== "staging") { console.error(`BANK KAPUTT : ${STAGING} ist kein Staging`); process.exit(2); }
if (!process.env.JOSAN_V10_KAMPAGNE_PASSWORT) { console.error("BLOQUÉ : JOSAN_V10_KAMPAGNE_PASSWORT fehlt"); process.exit(2); }
fs.mkdirSync(FOTOS, { recursive: true });

const bericht = [];
let code = 0;
const zeile = (gruen, punkt, text) => { bericht.push(`${gruen ? "GRÜN" : "ROT "} ${punkt} ${text}`); if (!gruen) code = Math.max(code, 1); };

async function oeffnen(page, view) {
  const ok = await page.waitForFunction((id) => {
    const b = document.querySelector(`[data-view="${id}"]`) || document.querySelector(`[data-anker="menue-eintrag-${id}"]`) || document.querySelector(`[data-anker="mobbar-${id}"]`);
    if (b) b.click(); return !!b;
  }, view, { timeout: 20000 }).then(() => true).catch(() => false);
  await page.waitForTimeout(4000);
  return ok;
}
const foto = async (page, name) => {
  const masken = MASKE.map((s) => page.locator(s));
  await page.screenshot({ path: path.join(FOTOS, `${name}.png`), fullPage: true, mask: masken }).catch(() => {});
};

async function gf(page, tag) {
  if (!await oeffnen(page, "gfcockpit")) { zeile(false, "K23.1", `${tag} Menüeintrag gfcockpit fehlt`); return; }
  // Warten, bis die Kacheln stehen (die Zahlen kommen nach).
  await page.waitForSelector('[data-anker="gf.abteilungen"]', { timeout: 30000 }).catch(() => {});
  await page.waitForTimeout(6000);
  const m = await page.evaluate(() => {
    const t = (s) => (document.querySelector(s) || {}).innerText || "";
    const kachelSec = document.querySelector('[data-anker="gf.abteilungen"]')?.closest("section");
    const kacheln = kachelSec ? [...kachelSec.querySelectorAll(".gf-kacheln > .kf-item")] : [];
    const digestSec = document.querySelector('[data-anker="gf.abteilungen"]') ? [...document.querySelectorAll("section")].find((s) => /MORGEN-DIGEST/.test(s.innerText)) : null;
    const einsatz = kacheln.find((k) => /Einsatzleitung/.test(k.innerText));
    return {
      gesamtlage: !!document.querySelector('[data-anker="gf.gesamtlage"]'),
      gesamtText: t('[data-anker="gf.gesamtlage"]').replace(/\s+/g, " ").slice(0, 300),
      kacheln: kacheln.length,
      klickbar: kacheln.filter((k) => k.classList.contains("klickbar")).length,
      mitEntscheidung: kachelSec ? kachelSec.querySelectorAll("[data-entscheidung]").length : 0,
      digest: !!digestSec,
      digestZuerst: digestSec ? (digestSec.querySelector(".koo-digest-z") || {}).innerText || "" : "",
      digestStumm: digestSec ? [...digestSec.querySelectorAll(".d4-stummzeile, .d4-stumm-chip")].map((e) => e.innerText.replace(/\s+/g, " ")).join(" | ") : "",
      digestOeffnen: digestSec ? [...digestSec.querySelectorAll("button")].filter((b) => /Öffnen/.test(b.innerText)).length : 0,
      ausserhalb: !!document.querySelector('[data-ausserhalb]'),
      einsatzText: einsatz ? einsatz.innerText.replace(/\s+/g, " ") : "",
      einsatzFarbe: einsatz ? einsatz.className : "",
      kachelGeld: kacheln.map((k) => (k.querySelector(".gf-kachel-haupt") || {}).innerText || ""),
      geldStumm: !!document.querySelector('[data-anker="koordination.gf.geld-nicht-gemessen"]'),
      aufgabeNeu: !!document.querySelector('[data-anker="gf.aufgabe-neu"]'),
    };
  });
  await foto(page, `k23-gf-${tag}`);
  zeile(m.gesamtlage && m.kacheln >= 8, "K23.1", `${tag} Gesamtlage ${m.gesamtlage ? "da" : "fehlt"}, ${m.kacheln} Kacheln`);
  zeile(m.mitEntscheidung > 0 || !m.digest, "K23.2", `${tag} ${m.mitEntscheidung} Kachel-Metriken zitieren Vorgänge`);
  zeile(m.klickbar >= 7, "K23.3", `${tag} ${m.klickbar} Kacheln führen zum Ursprung, ${m.digestOeffnen} « Öffnen » im Digest`);
  zeile(m.digest, "K23.5", `${tag} Morgen-Digest ${m.digest ? "da" : "fehlt"}${m.ausserhalb ? ", « Nicht in der Warteschlange » da" : ""}`);
  zeile(!!m.digestZuerst.trim(), "K23.6", `${tag} Heute zuerst : « ${m.digestZuerst.replace(/\s+/g, " ").slice(0, 90)} »`);
  // K23.15/16 — die Lücke : sagt der Digest « nicht gemessen » für die Bestätigungen,
  // darf die Kachel keine grüne 0 zeigen ; fehlt das Geld, kein 0,00 € auf den Kacheln.
  const bestStumm = /nicht bestätigt[^|]*nicht gemessen/i.test(m.digestStumm);
  const kachelNull = /nicht bestätigt:\s*0\b/.test(m.einsatzText) && /\bgruen\b/.test(m.einsatzFarbe);
  zeile(!(bestStumm && kachelNull), "K23.16", `${tag} Digest Bestätigungen ${bestStumm ? "nicht gemessen" : "gemessen"} · Kachel « ${m.einsatzText.slice(0, 80)} »`);
  const geldNull = m.kachelGeld.some((g) => /^0,00\s*€/.test(g.trim()));
  zeile(!(m.geldStumm && geldNull), "K23.16", `${tag} Geld ${m.geldStumm ? "nicht gemessen" : "gemessen"} · Kachel-Beträge ${m.kachelGeld.filter((g) => /€/.test(g)).length}`);
  return m;
}

async function aufgabeAnlegen(page, tag) {
  const neu = page.locator('[data-anker="gf.aufgabe-neu"]');
  if (!await neu.count()) { zeile(false, "K23.8", `${tag} « Neue Aufgabe » fehlt`); return; }
  await neu.first().click();
  await page.waitForTimeout(800);
  const box = page.locator('[data-anker="gf.aufgabe"]');
  // Ohne Empfänger : Zuweisen muss verweigern.
  await box.locator('label:has-text("Titel") input').first().fill(`TEST-COCKPIT K23 Aufgabe ${new Date().toISOString().slice(0, 16)}`);
  await page.locator('[data-anker="gf.aufgabe-zuweisen"]').click();
  await page.waitForTimeout(1500);
  const ohne = await page.evaluate(() => document.body.innerText);
  zeile(/Empfänger|Rolle wählen/.test(ohne), "K23.8", `${tag} ohne Empfänger verweigert`);
  // « An Abteilung » ist eine JosanWahl : Knopf .jw-knopf, Feuille [role=listbox], Option data-wert.
  await box.locator('label:has-text("An Abteilung") .jw-knopf').first().click();
  await page.waitForTimeout(600);
  await page.locator('[role="listbox"] [role="option"][data-wert="material"]').first().click();
  await page.waitForTimeout(600);
  await page.locator('[data-anker="gf.aufgabe-zuweisen"]').click();
  await page.waitForTimeout(3000);
  const nach = await page.evaluate(() => document.body.innerText);
  zeile(/Aufgabe zugewiesen/.test(nach), "K23.8", `${tag} Aufgabe an Materialwirtschaft zugewiesen (ohne Termin : ${/Aufgabe zugewiesen/.test(nach) ? "angenommen" : "?"} → K23.9 FRAGE)`);
  await foto(page, `k23-gf-aufgabe-${tag}`);
}

async function tl(page, tag) {
  if (!await oeffnen(page, "koord")) { zeile(false, "K23.11", `${tag} Menüeintrag koord fehlt`); return; }
  await page.waitForTimeout(5000);
  const m = await page.evaluate(() => ({
    text: document.body.innerText.replace(/\s+/g, " "),
    views: [...new Set([...document.querySelectorAll("[data-view]")].map((b) => b.dataset.view))],
  }));
  await foto(page, `k23-tl-koord-${tag}`);
  zeile(/Eskalation|Radar|Warteschlange/i.test(m.text), "K23.11", `${tag} Koordination : Radar/Warteschlange sichtbar`);
  zeile(!m.views.includes("gfcockpit"), "K23.14", `${tag} Teamleiter ohne Zahlen-Cockpit der GF (${m.views.length} Menüeinträge)`);
  for (const [v, p] of [["ueberwachung", "K23.11"], ["ziele", "K23.12"]]) {
    if (!m.views.includes(v)) { zeile(false, p, `${tag} Menüeintrag ${v} fehlt`); continue; }
    await oeffnen(page, v);
    await foto(page, `k23-tl-${v}-${tag}`);
    zeile(true, p, `${tag} ${v} geöffnet`);
  }
  // K23.14 : Einsatztabelle lesen, nicht schreiben.
  if (m.views.includes("plan")) {
    await oeffnen(page, "plan");
    const schreib = await page.evaluate(() => /nur lesen|Nur-Lese|Lesemodus|schreibgeschützt|keine Schreibrechte/i.test(document.body.innerText));
    await foto(page, `k23-tl-plan-${tag}`);
    zeile(schreib, "K23.14", `${tag} Einsatztabelle für den Teamleiter ${schreib ? "als nur lesen markiert" : "ohne Lese-Hinweis (prüfen)"}`);
  }
}

const browser = await chromium.launch({ args: ["--no-sandbox"] });
const { anmeldenVt2609ImFenster } = await import("../v10/oeil/vt2609-anmeldung.mjs");
try {
  for (const rolle of ["chefin", "teamleiter"]) for (const [w, h] of VP) {
    const tag = `${rolle}-${w}`;
    let ctx; let page; let r = { lebt: false };
    for (let v = 0; v < 3 && !r.lebt; v++) {
      if (ctx) await ctx.close().catch(() => {});
      ctx = await browser.newContext({ viewport: { width: w, height: h }, locale: "de-DE", serviceWorkers: "block", ...(w < 600 ? { isMobile: true, hasTouch: true, deviceScaleFactor: 2 } : {}) });
      page = await ctx.newPage();
      try { await page.goto(STAGING + "/", { waitUntil: "domcontentloaded", timeout: 90000 }); r = await anmeldenVt2609ImFenster(page, { karte: { konto: KONTO(rolle) }, sekunden: 90 }); }
      catch (e) { r = { lebt: false, zustand: "fehler", grund: String(e.message).split("\n")[0] }; }
    }
    if (!r.lebt) { bericht.push(`BANK ${tag} : Anmeldung nicht offen (${r.zustand || ""} ${r.grund || ""})`); code = 2; await ctx.close(); continue; }
    await page.waitForTimeout(3000);
    await page.getByText("Später einrichten", { exact: false }).first().click({ timeout: 2000 }).catch(() => {});
    if (rolle === "chefin") { await gf(page, tag); if (SCHREIBEN && w > 600) await aufgabeAnlegen(page, tag); }
    else await tl(page, tag);
    await ctx.close();
  }
} finally { await browser.close().catch(() => {}); }
console.log(bericht.join("\n"));
console.log(`${code === 0 ? "OK" : code === 1 ? "ROT" : "BANK KAPUTT"} — k23-schirm : grün ${bericht.filter((b) => b.startsWith("GRÜN")).length} / rot ${bericht.filter((b) => b.startsWith("ROT")).length}`);
process.exit(code);
