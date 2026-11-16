// T15-B · La RECHERCHE de l'app comme juge : les chantiers B et C de la
// fixture (SIM-B/SIM-C, « Musterstadt B/C ») existent-ils ? Lecture seule.
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, nouveauGeste } from "./comptes.mjs";
import { dossierPreuve } from "./aides.mjs";

const TERMES = ["Muster A", "Muster B", "Muster C", "SIM-B", "SIM-C", "Musterstadt"];
const executablePath = resoudreCheminChromium();
const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
const out = { quand: new Date().toISOString(), sujet: "recherche de l'app : chantiers A/B/C de la fixture", resultats: {} };
try {
  nouveauGeste("T15B-suche");
  const c = await ouvrirCompte(browser, "p-rolle-einsatzleiter", { pfad: "/postfach" });
  try {
    await c.page.waitForTimeout(8000);
    const dir = dossierPreuve("T15B-suche");
    for (const terme of TERMES) {
      await c.page.locator('[data-anker="schale-suche-oeffnen"]').first().click({ timeout: 8000 }).catch(() => {});
      await c.page.waitForTimeout(1500);
      const champ = c.page.locator('input[type="search"], input[placeholder*="uch" i], [role="searchbox"]').first();
      const ok = await champ.count().then((n) => n > 0).catch(() => false);
      if (!ok) { out.resultats[terme] = { champ_trouve: false }; continue; }
      await champ.fill(terme).catch(() => {});
      await c.page.waitForTimeout(3500);
      const texte = await c.page.locator("body").innerText().catch(() => "");
      // On ne garde que la zone de résultats : les lignes qui citent le terme.
      const lignes = texte.split("\n").map((l) => l.trim()).filter((l) => l && new RegExp(terme, "i").test(l)).slice(0, 12);
      out.resultats[terme] = { champ_trouve: true, lignes_citant_le_terme: lignes, occurrences: (texte.match(new RegExp(terme, "gi")) || []).length };
      await c.page.screenshot({ path: join(dir, `suche-${terme.replace(/[^A-Za-z]/g, "_")}.png`) }).catch(() => {});
      await c.page.keyboard.press("Escape").catch(() => {});
      await c.page.waitForTimeout(800);
    }
    writeFileSync(join(dir, "recherche.json"), JSON.stringify(out, null, 2));
  } finally { await fermerCompte(c).catch(() => {}); }
} catch (e) { out.echec = String((e && e.message) || e); console.log("ECHEC " + out.echec); }
finally { await browser.close().catch(() => {}); }
console.log(JSON.stringify(out, null, 2).slice(0, 3500));
