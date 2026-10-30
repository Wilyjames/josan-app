#!/usr/bin/env node
// ============================================================
//  COCKPIT-TEST · K3-COCKPIT-12 · 30.10.2026 — Kapitel 12 am Schirm (Staging).
//
//  Spielt die Punkte K12.n aus docs/COCKPIT-TEST/ERGEBNIS-k3-k12.md mit den
//  Rollenkonten p-rolle-<rolle>@josan-test.invalid, bei 390 px (Telefon) und
//  1280 px. NUR LESEN : nichts anlegen, nichts löschen, nichts überschreiben.
//    JOSAN_V10_KAMPAGNE_PASSWORT  nur gelesen, nie ausgegeben
//    node scripts/cockpit-k12/schirm-k12.mjs [--rollen master,verwaltung,mitarbeiter] [--fotos <dir>] [--dump]
//  Ausgang 0 = alles grün ; 1 = ROT ; 2 = Bank/Anmeldung kaputt.
//  Fotos gehen nur in das angegebene Verzeichnis (außerhalb des Repos), nie ins Repo.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const STAGING = (process.env.JOSAN_STAGING_URL || "https://josan-app-staging.josan-cockpit.workers.dev").replace(/\/+$/, "");
const ROLLEN = arg("rollen", "master,verwaltung,mitarbeiter").split(",");
const FOTOS = arg("fotos", "");
const DUMP = process.argv.includes("--dump");
const KONTO = (r) => `p-rolle-${r}@josan-test.invalid`;
const VPS = [{ width: 390, height: 844 }, { width: 1280, height: 900 }];

// Die Prüfungen je Rolle : Ansicht (data-view), was zu sehen sein muss (alle), was nicht (keins).
const PLAN = {
  master: [
    { k: "K12.3", view: "datencenter", muss: [/DATENCENTER \(\d+\)/i, /Ganzes Haus/] },
    { k: "K12.2", view: "datencenter", muss: [/Leistungsnachweise \(\d+\)/, /Tankbelege \(\d+\)/, /Fahrzeug-Dokumente \(\d+\)/, /Mitarbeiter-Dokumente \(\d+\)/, /Baustellen-Fotos \(\d+\)/] },
    { k: "K12.6", view: "datencenter", muss: [/\bNEU\b/i, /IN BEARBEITUNG/i, /\bBEARBEITET\b/i, /ARCHIVIERT/i] },
    { k: "K12.8", view: "datencenter", klick: "Papierkorb", muss: [/Papierkorb/i], keins: [/endgültig löschen/i] },
    { k: "K12.4", view: "postfach", muss: [/Postfach/i, /Leistungsnachweis|LN/] },
    { k: "K12.5", view: "fzpostfach", muss: [/Fahrzeug/i] },
    { k: "K12.13", view: "verlauf", muss: [/VERLAUF/i, /@josan-test\.invalid · [A-ZÄÖÜ]/, /\d{2}\.\d{2}\.\d{4}, \d{2}:\d{2}/] },
    { k: "K12.15", view: "verlauf", muss: [/Diese Eintragung richtigstellen/], keins: [/Eintrag löschen|🗑/] },
    { k: "K12.15-text", view: "verlauf", keins: [/ein Verlauf wird nie korrigiert/] },
    { k: "K12.8", view: "dokumente", muss: [/Papierkorb/, /Gelöschte Einträge liegen hier zuerst/], keins: [/endgültig löschen/i] },
    // Nur lesen : « Details » der ersten Zeile öffnet die Fiche (Herkunft, Versionen, Wer nutzt es).
    { k: "K12.7", view: "datencenter", klickSel: "[data-anker='datencenter.fiche.oeffnen']", muss: [/Herkunft/, /Versionen/, /Wer nutzt es/] },
    { k: "K12.16", view: "datencenter", keins: [/revisionssicher|GoBD-konform|zertifiziert/i] },
  ],
  verwaltung: [
    { k: "K12.8", view: "dokumente", muss: [/Papierkorb/], keins: [/Wiederherstellen/] },
  ],
  mitarbeiter: [
    { k: "K12.8", view: null, keins: [/Papierkorb/] },
    { k: "K12.10", view: null, muss: [/Aushänge zu bestätigen/, /noch nicht bestätigt/] },
    // Öffnet den Leser, bestätigt NICHT (nichts wird geschrieben).
    { k: "K12.10-leser", view: null, klick: "Lesen und bestätigen", muss: [/bestätig/i] },
  ],
  kraftstoff: [
    { k: "K12.1", view: "datencenter", muss: [/Tankbelege \(\d+\)/] },
    { k: "K12.1-haus", view: "datencenter", klick: "Ganzes Haus", muss: [/Tankbelege \(\d+\)/] },
  ],
  fuhrpark: [
    { k: "K12.5", view: "fzpostfach", muss: [/Fahrzeug/i] },
  ],
  einsatzleiter: [
    { k: "K12.4", view: "postfach", muss: [/Postfach/i] },
  ],
};

const bericht = []; let code = 0;
const zeile = (gruen, text) => { bericht.push(`${gruen ? "GRÜN" : "ROT "} ${text}`); if (!gruen) code = Math.max(code, 1); };

async function oeffnen(page, view) {
  // Telefon : das Menü steckt hinter der Fußleiste ; data-view-Knöpfe sind trotzdem im DOM.
  return page.waitForFunction((id) => {
    const b = document.querySelector(`[data-view="${id}"],[data-anker="menue-eintrag-${id}"]`);
    if (b) b.click(); return !!b;
  }, view, { timeout: 15000 }).then(() => true).catch(() => false);
}

async function main() {
  if (!process.env.JOSAN_V10_KAMPAGNE_PASSWORT) { console.error("BLOQUÉ: JOSAN_V10_KAMPAGNE_PASSWORT fehlt"); process.exit(2); }
  const { anmeldenVt2609ImFenster } = await import("../v10/oeil/vt2609-anmeldung.mjs");
  const browser = await chromium.launch({ args: ["--no-sandbox"] });
  try {
    for (const rolle of ROLLEN) for (const vp of VPS) {
      const tel = vp.width < 620;
      const ctx = await browser.newContext({ viewport: vp, locale: "de-DE", serviceWorkers: "block", colorScheme: "light",
        ...(tel ? { isMobile: true, hasTouch: true, deviceScaleFactor: 2 } : {}) });
      const page = await ctx.newPage();
      let r = { lebt: false };
      try { await page.goto(STAGING + "/", { waitUntil: "domcontentloaded", timeout: 90000 }); r = await anmeldenVt2609ImFenster(page, { karte: { konto: KONTO(rolle) }, sekunden: 90 }); }
      catch (e) { r = { lebt: false, zustand: "fehler", grund: String(e.message).split("\n")[0] }; }
      const k = `${rolle} ${vp.width}px`;
      if (!r.lebt) { bericht.push(`BANK ${k} : Anmeldung nicht offen (${r.zustand})`); code = 2; await ctx.close(); continue; }
      await page.waitForTimeout(3000);
      await page.getByText("Später einrichten", { exact: false }).first().click({ timeout: 2000 }).catch(() => {});
      const views = await page.evaluate(() => [...new Set([...document.querySelectorAll("[data-view]")].map((b) => b.dataset.view))]);
      if (DUMP) console.log(`# ${k} views: ${views.join(",")}`);
      for (const p of PLAN[rolle] || []) {
        if (p.view) {
          if (!(await oeffnen(page, p.view))) { zeile(false, `${p.k} ${k} : Menüeintrag « ${p.view} » fehlt`); continue; }
          await page.waitForTimeout(Number(process.env.K12_WARTE || 2500));
        }
        if (p.klickSel) {
          await page.locator(p.klickSel).first().click({ timeout: 8000 }).catch(() => {});
          await page.waitForTimeout(3000);
        }
        if (p.klick) {
          await page.getByRole("button", { name: new RegExp(p.klick) }).first().click({ timeout: 8000 }).catch(() => {});
          await page.waitForTimeout(1500);
        }
        const text = await page.evaluate(() => (document.querySelector(".macontent") || document.querySelector(".content") || document.body).innerText);
        if (DUMP) console.log(`# ${p.k} ${k} ${p.view}: ${text.slice(0, 600).replace(/\s+/g, " ")}`);
        const fehlt = (p.muss || []).filter((re) => !re.test(text)).map(String);
        const da = (p.keins || []).filter((re) => re.test(text)).map(String);
        zeile(!fehlt.length && !da.length, `${p.k} ${k} ${p.view || "(Start)"}${fehlt.length ? " fehlt " + fehlt.join(" ") : ""}${da.length ? " sichtbar " + da.join(" ") : ""}`);
        if (FOTOS) {
          fs.mkdirSync(FOTOS, { recursive: true });
          // Keine echten Namen im Foto : Zellen, Personen-Chips (👤) und Karten-Titel werden geschwärzt.
          const maske = [page.locator("td"), page.locator("text=/👤/"), page.locator(".card b, .card strong, [class*=name]")];
          await page.screenshot({ path: path.join(FOTOS, `${p.k}-${rolle}-${vp.width}-${p.view || "start"}.png`), fullPage: false, mask: maske, maskColor: "#333" });
        }
      }
      await ctx.close();
    }
  } finally { await browser.close().catch(() => {}); }
}

try { await main(); } catch (e) { console.error("BANK KAPUTT :", (e && e.stack) || e); code = 2; }
console.log(bericht.join("\n"));
console.log(`${code === 0 ? "OK" : code === 1 ? "ROT" : "BANK KAPUTT"} — schirm-k12 (staging)`);
process.exit(code);
