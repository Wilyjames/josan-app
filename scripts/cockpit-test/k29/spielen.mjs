#!/usr/bin/env node
// ============================================================
//  K3-COCKPIT-29 · Kapitel 29 « Drei Abläufe aus der Praxis » am Schirm, auf STAGING.
//  Jeder Ablauf in der Reihenfolge der Beschreibung, je Schritt das Testkonto der Rolle
//  (p-rolle-<rolle>@josan-test.invalid), bei 390 px (Telefon) und 1280 px (Desktop).
//  Je Schritt : Anmeldung, Bildschirm öffnen wie ein Mensch (Menü / Reiter), prüfen,
//  dass der Schirm steht (kein Fehlerkasten, Inhalt da, erwartete Wörter), Foto.
//  Bricht eine Übergabe (die nächste Rolle erreicht ihren Schirm nicht), ist der Punkt ROT.
//  Nur lesen : nichts angelegt, nichts gelöscht, nichts überschrieben.
//  Fotos nur lokal (--fotos <dir>, Standard: kein Foto), nie im Repo.
//    JOSAN_V10_KAMPAGNE_PASSWORT  nur gelesen, nie ausgegeben
//    node scripts/cockpit-test/k29/spielen.mjs [--nur K29.1,K29.7] [--vp 390,1280] [--fotos <dir>]
//  Ausgang 0 = alles grün ; 1 = ROT ; 2 = Bank/Anmeldung kaputt.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const STAGING = (process.env.JOSAN_STAGING_URL || "https://josan-app-staging.josan-cockpit.workers.dev").replace(/\/+$/, "");
const NUR = arg("nur", "").split(",").filter(Boolean);
const VPS = arg("vp", "390,1280").split(",").map(Number);
const FOTOS = arg("fotos", "");
const KONTO = (r) => `p-rolle-${r}@josan-test.invalid`;

// Die Schritte, in der Reihenfolge der Beschreibung. `ziel` = data-view (Seitenleiste) oder ma:<reiter>.
// `wort` = was auf dem Schirm stehen muss (regex, ohne Namen).
export const SCHRITTE = [
  { id: "K29.1", ablauf: 1, rolle: "einsatzleiter", ziel: "plan", wort: /Treffpunkt|Baustelle|KW/i },
  { id: "K29.2", ablauf: 1, rolle: "einsatzleiter", ziel: "plan", wort: /Qualifikation|Befähig|Nachweis|Funktion|KW/i },
  { id: "K29.3", ablauf: 1, rolle: "material", ziel: "material", wort: /Material|Lager|Artikel/i },
  { id: "K29.4", ablauf: 1, rolle: "fuhrpark", ziel: "fzzuord", wort: /Fahrzeug|Zuordnung|Kennzeichen/i },
  { id: "K29.5", ablauf: 1, rolle: "fahrgemeinschaft", ziel: "fahrgemeinschaft", wort: /Fahrgemeinschaft|Fahrer|Mitfahr/i },
  { id: "K29.6", ablauf: 1, rolle: "unterkunft", ziel: "unterkunft", wort: /Unterkunft|Belegung|Zimmer/i },
  { id: "K29.7", ablauf: 1, rolle: "mitarbeiter", ziel: "ma:ma-tab-plan", wort: /bestätig|Plan|KW|Keine/i },
  { id: "K29.7", ablauf: 1, rolle: "einsatzleiter", ziel: "unbest", wort: /bestätig|offen/i },
  { id: "K29.8", ablauf: 1, rolle: "mitarbeiter", ziel: "ma:ma-tab-plan", wort: /bestätig|Plan|KW|Keine/i },
  { id: "K29.9", ablauf: 1, rolle: "mitarbeiter", ziel: "ma:ma-tab-profil", wort: /Dokument|Unterlagen|Profil|Nachweis/i },
  { id: "K29.10", ablauf: 1, rolle: "mitarbeiter", ziel: "ma:ma-tab-heute", wort: /Heute|vor Ort|Schicht|Kein/i },
  { id: "K29.11", ablauf: 1, rolle: "teamleiter", ziel: "durchfuehrung", wort: /Durchführung|Anwesen|Ist|Zeit/i },
  { id: "K29.12", ablauf: 1, rolle: "lnb", ziel: "ln", wort: /Leistungsnachweis|LN/i },
  { id: "K29.13", ablauf: 1, rolle: "lnb", ziel: "ln", wort: /unterschr|Status|Leistungsnachweis/i },
  { id: "K29.14", ablauf: 1, rolle: "statistiker", ziel: "rentab", wort: /Rentab|Erlös|Kosten|Ergebnis/i },
  { id: "K29.15", ablauf: 2, rolle: "mitarbeiter", ziel: "ma:ma-tab-plan", wort: /bestätig|Plan|KW|Keine/i },
  { id: "K29.16", ablauf: 2, rolle: "einsatzleiter", ziel: "unbest", wort: /abgelehnt|offen|bestätig/i },
  { id: "K29.17", ablauf: 2, rolle: "einsatzleiter", ziel: "antr", wort: /Antr|Tausch|Keine/i },
  { id: "K29.17", ablauf: 2, rolle: "einsatzleiter", ziel: "abwesenheiten", wort: /Abwesen|Urlaub|krank/i },
  { id: "K29.18", ablauf: 2, rolle: "einsatzleiter", ziel: "unbest", wort: /offen|bestätig/i },
  { id: "K29.19", ablauf: 2, rolle: "einsatzleiter", ziel: "fahrgemeinschaft", wort: /Fahrgemeinschaft|Fahrer/i },
  { id: "K29.19", ablauf: 2, rolle: "einsatzleiter", ziel: "unterkunft", wort: /Unterkunft|Belegung/i },
  { id: "K29.20", ablauf: 2, rolle: "lohn", ziel: "lohnmonat", wort: /Lohn|Monat|Stunden/i },
  { id: "K29.21", ablauf: 2, rolle: "material", ziel: "matverfolgung", wort: /Material|Bewegung|Verfolgung|ausgegeben/i },
  { id: "K29.22", ablauf: 3, rolle: "statistiker", ziel: "statzuord", wort: /Zuordnung|Rechnung|Kosten|Auftrag/i },
  { id: "K29.22", ablauf: 3, rolle: "statistiker", ziel: "statkosten", wort: /Kosten/i },
  { id: "K29.23", ablauf: 3, rolle: "statistiker", ziel: "defizit", wort: /Defizit|Fehlbetrag|Lücke|Erlös|nicht gemessen/i },
  { id: "K29.24", ablauf: 3, rolle: "statistiker", ziel: "defizit", wort: /Defizit|Ursache|Kosten/i },
  { id: "K29.25", ablauf: 3, rolle: "statistiker", ziel: "projekte", wort: /Projekt|Nachtrag/i },
  { id: "K29.26", ablauf: 3, rolle: "chefin", ziel: "gfcockpit", wort: /Entscheid|Cockpit|Maßnahme|Lage/i },
  { id: "K29.27", ablauf: 3, rolle: "chefin", ziel: "todosall", wort: /Aufgabe|Todo|offen/i },
];

const FEHLER = /Kein Mitarbeiter-Datensatz|Etwas ist schiefgelaufen|Unerwarteter Fehler|Fehler beim Laden|konnte nicht geladen werden|Cannot read|is not a function|undefined is not/i;

async function schirmOeffnen(page, ziel) {
  if (ziel.startsWith("ma:")) {
    const a = ziel.slice(3);
    const ok = await page.evaluate((a) => { const e = document.querySelector(`[data-anker='${a}']`); if (!e) return false; e.click(); return true; }, a);
    return ok ? "" : `Reiter ${a} fehlt`;
  }
  // Wie ein Mensch : am Telefon zuerst die Fußleiste (mobbar-<view>), sonst das Menü (☰) öffnen und den Eintrag
  // menue-eintrag-<view> klicken ; am Desktop steht der Eintrag in der Seitenleiste.
  const imBild = async (sel) => { const l = page.locator(sel).first(); if (!(await l.count())) return null;
    const r = await l.boundingBox().catch(() => null); const vp = page.viewportSize();
    return r && r.width > 0 && r.x >= 0 && r.x + r.width <= vp.width + 1 ? l : null; };
  let el = (await imBild(`[data-anker='mobbar-${ziel}']`)) || (await imBild(`[data-anker='menue-eintrag-${ziel}']`));
  if (!el) {
    const m = await imBild("[data-anker='menue-oeffnen']");
    if (m) { await m.click({ timeout: 3000 }).catch(() => {}); await page.waitForTimeout(900); }
    el = await imBild(`[data-anker='menue-eintrag-${ziel}']`);
  }
  if (el) { await el.click({ timeout: 5000 }); return ""; }
  const da = await page.evaluate((z) => { const e = document.querySelector(`[data-view='${z}']`); if (!e) return false; e.click(); return true; }, ziel);
  return da ? "verdeckt (nur per Skript erreichbar)" : `Menüpunkt ${ziel} fehlt`;
}

async function main() {
  if (!process.env.JOSAN_V10_KAMPAGNE_PASSWORT) { console.error("BLOQUÉ: JOSAN_V10_KAMPAGNE_PASSWORT fehlt"); process.exit(2); }
  const { anmeldenVt2609ImFenster } = await import("../../v10/oeil/vt2609-anmeldung.mjs");
  const schritte = SCHRITTE.filter((s) => !NUR.length || NUR.includes(s.id));
  if (FOTOS) fs.mkdirSync(FOTOS, { recursive: true });
  const browser = await chromium.launch();
  const zeilen = []; let code = 0;
  const sitzungen = new Map();
  const sitzung = async (rolle, w) => {
    const k = `${rolle}@${w}`;
    if (sitzungen.has(k)) return sitzungen.get(k);
    const tel = w < 620;
    let ctx, page, r = { lebt: false };
    for (let v = 0; v < 3 && !r.lebt; v++) {
      if (ctx) await ctx.close().catch(() => {});
      ctx = await browser.newContext({ viewport: { width: w, height: tel ? 844 : 900 }, isMobile: tel, hasTouch: tel, locale: "de-DE", timezoneId: "Europe/Berlin", serviceWorkers: "block" });
      page = await ctx.newPage();
      try { await page.goto(STAGING + "/", { waitUntil: "domcontentloaded", timeout: 90000 }); r = await anmeldenVt2609ImFenster(page, { karte: { konto: KONTO(rolle) }, sekunden: 90 }); }
      catch (e) { r = { lebt: false, zustand: String(e.message).split("\n")[0] }; }
    }
    if (r.lebt) { await page.waitForTimeout(3000); await page.getByText("Später einrichten", { exact: false }).first().click({ timeout: 2000 }).catch(() => {}); }
    const s = { ctx, page, lebt: r.lebt, zustand: r.zustand };
    sitzungen.set(k, s); return s;
  };
  try {
    for (const s of schritte) for (const w of VPS) {
      const ses = await sitzung(s.rolle, w);
      const kopf = `${s.id} A${s.ablauf} ${s.rolle} ${s.ziel} ${w}px`;
      if (!ses.lebt) { zeilen.push(`BANK ${kopf} : Anmeldung nicht offen (${ses.zustand})`); code = Math.max(code, 2); continue; }
      const { page } = ses;
      const fehler = [];
      page.removeAllListeners("pageerror"); page.on("pageerror", (e) => fehler.push(String(e.message).slice(0, 120)));
      const weg = await schirmOeffnen(page, s.ziel).catch((e) => `Klick: ${String(e.message).split("\n")[0]}`);
      await page.waitForTimeout(3500);
      // Der Inhalt ohne Seitenleiste und Fußleiste : ein Menüwort zählt nicht als Inhalt.
      const text = await page.evaluate(() => { const weg = [...document.querySelectorAll("#side-nav,.side-nav,.mobbar,.maapp>.tabbar")];
        const alt = weg.map((e) => e.style.display); weg.forEach((e) => { e.style.display = "none"; });
        const t = document.body.innerText || ""; weg.forEach((e, i) => { e.style.display = alt[i]; }); return t; });
      const gruende = [];
      if (weg && !weg.startsWith("verdeckt")) gruende.push(weg);
      if (FEHLER.test(text)) gruende.push(`Fehlertext: ${(text.match(FEHLER) || [""])[0]}`);
      if (text.trim().length < 40) gruende.push("Schirm leer");
      if (!s.wort.test(text)) gruende.push(`erwartetes Wort fehlt (${s.wort})`);
      if (fehler.length) gruende.push(`pageerror: ${fehler[0]}`);
      if (FOTOS) await page.screenshot({ path: path.join(FOTOS, `${s.id}-${s.rolle}-${s.ziel.replace(/[:]/g, "_")}-${w}.png`), fullPage: false }).catch(() => {});
      const hinweis = weg && weg.startsWith("verdeckt") ? ` [${weg}]` : "";
      if (gruende.length) { zeilen.push(`ROT  ${kopf} : ${gruende.join(" ; ")}`); code = Math.max(code, 1); }
      else zeilen.push(`grün ${kopf}${hinweis}`);
    }
  } finally { for (const s of sitzungen.values()) await s.ctx.close().catch(() => {}); await browser.close().catch(() => {}); }
  console.log(zeilen.join("\n"));
  const rot = zeilen.filter((z) => z.startsWith("ROT")).length, gruen = zeilen.filter((z) => z.startsWith("grün")).length;
  console.log(`${code === 0 ? "OK" : code === 1 ? "ROT" : "BANK KAPUTT"} — cockpit-k29 (staging) : grün ${gruen} / rot ${rot}`);
  process.exit(code);
}
main().catch((e) => { console.error("BANK KAPUTT :", (e && e.stack) || e); process.exit(2); });
