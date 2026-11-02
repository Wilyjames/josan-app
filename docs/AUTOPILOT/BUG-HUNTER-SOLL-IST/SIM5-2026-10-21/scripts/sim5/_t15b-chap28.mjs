// ============================================================
//  T15-B · CHAPITRE 28 — S136 (les trois chantiers dans les vues de
//  semaine : Wochen-Übersicht, Wochenbilanz, Cockpit, Monat & Statistik),
//  S139 (finir les moyens et les pièces), S140 (Dokumentation et Verlauf).
//  Lecture seule : aucun retour confirmé, rien d'archivé, aucun dossier
//  téléchargé, aucune rectification posée.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, nouveauGeste } from "./comptes.mjs";
import { dossierPreuve } from "./aides.mjs";

const MOTS = ["Musterstadt A", "Musterstadt B", "Musterstadt C", "Muster A", "Muster B", "Muster C",
  "Dokumentation", "Verlauf", "Abteilung", "Zeitraum", "herunterladen", "Download", "Archiv", "archivier",
  "Rückgabe", "offen", "Keine", "Entscheidung", "Autor", "Grund", "Korrektur", "rectif", "Woche", "Monat"];
const mots = (t) => { const o = {}; for (const w of MOTS) o[w] = (t.match(new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi")) || []).length; return o; };
const anc = (page, rx) => page.evaluate((s) => [...new Set(Array.from(document.querySelectorAll("[data-anker]"))
  .map((e) => e.getAttribute("data-anker")).filter((a) => a && new RegExp(s, "i").test(a)))], rx).catch(() => []);

const executablePath = resoudreCheminChromium();
const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
const out = { chapitre: 28, quand: new Date().toISOString(), lot: "T15-B", ecrans: {} };
const dir = dossierPreuve("CH28");

async function ecran(c, ancre, nom, rx) {
  const loc = c.page.locator(`[data-anker="${ancre}"]`).first();
  if (!await loc.count().then((n) => n > 0).catch(() => false)) return { entree_absente: true, ancre };
  await loc.click({ timeout: 9000 }).catch(() => {});
  await c.page.waitForTimeout(8000);
  const t = await c.page.locator("body").innerText().then((x) => x.replace(/\n{2,}/g, "\n")).catch(() => "");
  const rec = { url: c.page.url(), mots: mots(t), ancres: await anc(c.page, rx) };
  rec.boutons = await c.page.evaluate(() => Array.from(document.querySelectorAll("button,[role=button]"))
    .map((e) => ({ t: (e.innerText || "").trim().slice(0, 46), off: e.disabled === true }))
    .filter((b) => b.t && /herunterlad|download|archiv|korrig|rektif|bestätig|woche|monat|öffnen|oeffnen/i.test(b.t)).slice(0, 20)).catch(() => []);
  const i = Math.max(t.indexOf("Nach Nutzung ordnen"), 0);
  rec.extrait = t.slice(i + 40, i + 1800);
  await c.page.screenshot({ path: join(dir, `${nom}.png`), fullPage: true }).catch(() => {});
  return rec;
}
const dire = (nom, r) => {
  console.log(`\n=== ${nom} ${r.entree_absente ? "ENTREE ABSENTE (" + r.ancre + ")" : "-> " + r.url}`);
  if (r.entree_absente) return;
  console.log(` mots: ${JSON.stringify(r.mots)}`);
  console.log(` ancres: ${JSON.stringify(r.ancres)}`);
  console.log(` boutons: ${JSON.stringify(r.boutons.map((b) => b.t + (b.off ? "[off]" : "")))}`);
};

try {
  nouveauGeste("CH28-chefin");
  const c = await ouvrirCompte(browser, "p-rolle-chefin", { pfad: "/" });
  try {
    await c.page.waitForTimeout(9000);
    for (const [a, nom, rx] of [
      ["menue-eintrag-quartal", "wochen-uebersicht", "woche|uebersicht|baustelle"],
      ["menue-eintrag-bilanz", "wochenbilanz", "bilanz|woche|baustelle"],
      ["menue-eintrag-cockpit", "cockpit", "cockpit|kennzahl"],
      ["menue-eintrag-monat", "monat-statistik", "monat|statistik"],
      ["menue-eintrag-dokumentation", "dokumentation", "dokumentation|abteilung|download|zeitraum"],
      ["menue-eintrag-verlauf", "verlauf", "verlauf|entscheid|korrektur|autor"],
    ]) { out.ecrans[nom] = await ecran(c, a, nom, rx); dire(nom, out.ecrans[nom]); }
  } finally { await fermerCompte(c).catch(() => {}); }
} catch (e) { out.echec = String((e && e.message) || e); console.log("ECHEC " + out.echec); }
finally { await browser.close().catch(() => {}); }
writeFileSync(join(dir, "chap28.json"), JSON.stringify(out, null, 2));
console.log("\njournal écrit");
