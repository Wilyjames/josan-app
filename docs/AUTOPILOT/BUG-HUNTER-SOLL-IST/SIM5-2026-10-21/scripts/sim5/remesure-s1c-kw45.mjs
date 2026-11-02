// SIM5 RE-MESURE 24.10 S1C — vérifie si la semaine KW45 (02-06.11.2026,
// semaine du scénario) porte des Einsätze pour le compte donné. Lecture
// seule : clique seulement la flèche "semaine suivante" du Plan.
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

async function main(argv) {
  const arg = (n) => { const i = argv.indexOf(`--${n}`); return i >= 0 ? argv[i + 1] : null; };
  const konto = arg("konto");
  if (!konto) { console.error("--konto requis"); return 2; }
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const R = { konto, quand: new Date().toISOString(), semaines: [] };
  let c;
  try {
    c = await ouvrirCompte(browser, konto, { pfad: "/ma/plan" });
    await navigieren(c.page, "/ma/plan");
    await c.page.waitForTimeout(1500);
    const suivant = c.page.getByRole("button", { name: "›", exact: true }).first();
    for (let i = 0; i < 3; i++) {
      const entete = await c.page.evaluate(() => {
        const h = document.body.innerText;
        const m = h.match(/KW\s*\d+[^\n]*/);
        return m ? m[0] : null;
      }).catch(() => null);
      const resume = await c.page.evaluate(() => {
        const m = document.body.innerText.match(/\d+\s*Einsätze[^\n]*/);
        return m ? m[0] : null;
      }).catch(() => null);
      R.semaines.push({ pas: i, entete, resume });
      const dir = dossierPreuve(`remesure-24-10-S1C-${konto}-plan-pas${i}`);
      await c.page.screenshot({ path: join(dir, "plan.png"), fullPage: true }).catch(() => {});
      if (i < 2) {
        await suivant.click().catch(async () => { await c.page.locator("button", { hasText: "›" }).first().click().catch(() => {}); });
        await c.page.waitForTimeout(1200);
      }
    }
  } catch (e) {
    R.erreur = e.message;
  } finally {
    if (c) await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
  const dir = join(new URL(".", import.meta.url).pathname, "..", "..", "REMESURE-24-10", "S1C", "ist");
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, `${konto}-kw45.json`), JSON.stringify(R, null, 2) + "\n");
  console.log(JSON.stringify(R, null, 2));
  return 0;
}
main(process.argv.slice(2)).then((c) => process.exit(c)).catch((e) => { console.error(e.message); process.exit(2); });
