// Exploration ponctuelle : lire l'etat du Leitstand Kraftstoff pour
// p-rolle-kraftstoff, avant de jouer S074-S077 (train Kraftstoff, chap. 15).
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { navigieren, ankerLesen } from "./aides.mjs";
import { dossierPreuve } from "./aides.mjs";
import { join } from "node:path";

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  try {
    const c = await ouvrirCompte(browser, "p-rolle-kraftstoff");
    try {
      const nav = await navigieren(c.page, "/fuel");
      console.log("navigieren /fuel:", JSON.stringify(nav));
      await c.page.locator('[data-anker="kraftstoff.leitstand"]').first().waitFor({ state: "visible", timeout: 30000 }).catch((e) => console.log("ancre non vue:", e.message));
      await c.page.waitForTimeout(1500);
      const texte = await c.page.evaluate(() => document.body.innerText).catch(() => "");
      const lignes = texte.split("\n");
      const noms = ["Muster", "Alice", "Benoit", "Benoît", "Cem", "Daria", "Elena", "Beispiel"];
      console.log("----- longueur texte:", texte.length, "-----");
      console.log("----- lignes contenant un nom du jeu -----");
      lignes.forEach((l, i) => { if (noms.some((n) => l.includes(n))) console.log(i, ":", l); });
      console.log("----- occurrence 'offen' / compteurs -----");
      lignes.forEach((l, i) => { if (/ANFRAGEN|offen\)|Anfragen\d/.test(l)) console.log(i, ":", l); });
    } finally {
      await fermerCompte(c);
    }
  } finally {
    await browser.close().catch(() => {});
  }
}
main().catch((e) => { console.error("ECHEC:", e.message); process.exit(1); });
