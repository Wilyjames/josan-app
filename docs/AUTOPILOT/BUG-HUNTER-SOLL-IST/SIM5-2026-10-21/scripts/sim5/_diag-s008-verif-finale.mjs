import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const NOMS = ["Alice Muster", "Benoit Muster", "Cem Muster", "Daria Muster", "Elena Beispiel"];

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const c = await ouvrirCompte(browser, "p-rolle-lohn", { pfad: "/loehne" });
  const out = {};
  try {
    await navigieren(c.page, "/loehne");
    await c.page.waitForTimeout(1200);
    const recherche = c.page.locator("input.inp.search").first();
    for (const nom of NOMS) {
      await recherche.fill(nom);
      await c.page.waitForTimeout(600);
      const ligne = c.page.locator("table tbody tr", { hasText: nom }).first();
      const n = await ligne.count();
      if (!n) { out[nom] = { erreur: "ligne introuvable" }; continue; }
      const cells = await ligne.evaluate((tr) => Array.from(tr.querySelectorAll("input.inp.cell.lohn")).map((inp) => ({
        value: inp.value, title: inp.getAttribute("title"), placeholder: inp.getAttribute("placeholder"),
      })));
      out[nom] = { cells };
    }
  } finally {
    await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
  writeFileSync("C:\\Users\\wilfr\\AppData\\Local\\Temp\\josan-sim5-klohn\\docs\\AUTOPILOT\\BUG-HUNTER-SOLL-IST\\SIM5-2026-10-21\\evidence\\S008-verif-finale.json", JSON.stringify(out, null, 2));
  console.log(JSON.stringify(out, null, 2));
}
main().catch((e) => { console.error(e); process.exit(2); });
