// SIM5-2026-10-21 · TRAIN QM (reprise) · balayage large de tous les ecrans
// accessibles au profil qm (ordre de le propriétaire : chaque module, chaque profil
// touche). Un seul login, navigation interne par URL (adresseBauen : /<seg>).
// Pour chaque ecran : accessible oui/non, extrait de texte, alerte visible,
// build_servi. Pas de profondeur : un passage, pas un test complet.
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, STAGING } from "./comptes.mjs";
import { hausInDerSeite } from "./aides.mjs";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { dossierPreuve } from "./aides.mjs";

const ECRANS = [
  ["lage", "Lage"], ["assistent", "Josan-Assistent"], ["entscheidungen", "Entscheidungen"],
  ["berichte", "Berichte"], ["monat", "Monat & Statistik"],
  ["plan", "Wochenplan"], ["quartal", "Wochen-Übersicht"], ["bilanz", "Wochenbilanz"],
  ["datencenter", "Datencenter"], ["fuel", "Kraftstoff"], ["material", "Material"], ["ln", "Leistungsnachweise"],
  ["durchfuehrung", "Durchführung"], ["msgs", "Mitteilungen"],
  ["todos", "Meine Aufgaben"],
  ["unterkunft", "Unterkunft"], ["fahrgemeinschaft", "Fahrgemeinschaft"],
  ["fzliste", "Fahrzeugliste"],
  ["dokumente", "Dokumente & Scheine"], ["schulungen", "Schulungen"], ["bestaetigungen", "Bestätigungen"], ["psakleidung", "PSA & Kleidung"],
  ["lohn", "Lohnabrechnungen (?)"], ["loehne", "Stundenlöhne"], ["lohnauto", "Lohn automatisch (?)"], ["lohnmonat", "Lohn-Monat (?)"], ["stamm", "Stammdaten (?)"], ["speicher", "Speicher (?)"],
  ["projekte", "Projekte & Nachträge"],
  ["auditmappe", "Audit-Mappe"],
  ["dokumentation", "Dokumentation"], ["verlauf", "Verlauf (?)"],
  ["konto", "Mein Konto"], ["showroom", "Showroom"],
];

(async () => {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  let c;
  const resultats = [];
  const dir = dossierPreuve("BALAYAGE-ECRANS-QM");
  try {
    c = await ouvrirCompte(browser, "p-rolle-qm", { pfad: "/postfach" });
    let h = await c.page.evaluate(hausInDerSeite);
    let deadline = Date.now() + 60000;
    while (!h.haus && !h.formular && Date.now() < deadline) { await c.page.waitForTimeout(1000); h = await c.page.evaluate(hausInDerSeite); }

    for (const [seg, label] of ECRANS) {
      const entry = { seg, label };
      try {
        await c.page.goto(STAGING + "/" + seg, { waitUntil: "load", timeout: 30000 });
        await c.page.waitForTimeout(1200);
        let txt = await c.page.locator("body").innerText();
        let tries = 0;
        while (/wird geladen/i.test(txt) && tries < 45) { await c.page.waitForTimeout(1000); txt = await c.page.locator("body").innerText(); tries++; }
        entry.secondes_attente_chargement = tries;
        entry.url_finale = c.page.url();
        entry.redirige_vers_racine = !entry.url_finale.endsWith("/" + seg) && !entry.url_finale.includes("/" + seg + "/");
        entry.alerte = (txt.match(/\[role=alert\]|Zugriff verweigert|keine Berechtigung|nicht gefunden|Nicht mehr vorhanden/gi) || []).length > 0;
        entry.extrait = txt.replace(/\s+/g, " ").trim().slice(0, 300);
        entry.wird_geladen_bloque = /wird geladen/i.test(txt);
      } catch (e) {
        entry.erreur = e.message;
      }
      resultats.push(entry);
      console.log(seg, "->", entry.redirige_vers_racine ? "REDIRIGE" : "ok", entry.wird_geladen_bloque ? "BLOQUE_CHARGEMENT" : "");
    }

    const buildInfo = await c.page.evaluate(() => [...document.querySelectorAll('script[src]')].map(s => s.src).filter(s => s.includes('/assets/')));
    writeFileSync(join(dir, "balayage-qm.json"), JSON.stringify({ build_servi: buildInfo, resultats }, null, 2));
    console.log("BUILD:", buildInfo);
  } finally {
    if (c) await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
})().catch((e) => { console.error("ERREUR:", e.message); process.exit(1); });
