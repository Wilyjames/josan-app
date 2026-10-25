// Lecture seule : l'historie de SIM5-VA a-t-elle vraiment change apres le
// nettoyage de la passe precedente, ou le succes rapporte n'etait-il qu'un
// dialogue ferme sans ecriture persistee ? Un seul chargement frais.
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, nouveauGeste } from "./comptes.mjs";
import { navigieren, wiederholtPruefen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const RUN_DIR = join(new URL(".", import.meta.url).pathname.replace(/^\/([A-Za-z]):/, "$1:"), "..", "..");
async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const c = await ouvrirCompte(browser, "p-rolle-fuhrpark");
  const { page } = c;
  let texte = "(non lu)";
  try {
    nouveauGeste("verif-nettoyage-VA");
    await navigieren(page, "/fzzuord");
    await wiederholtPruefen(async () => ({ ok: (await page.evaluate(() => document.body.innerText.length)) > 500 }), { timeoutMs: 15000, taktMs: 500 });
    await page.waitForTimeout(600);
    const carte = page.locator('[data-anker="fuhrpark-zuordnen-periode"]', { hasText: "SIM5-VA" }).first();
    await carte.waitFor({ state: "visible", timeout: 15000 });
    await carte.locator("button", { hasText: "Historie" }).first().click();
    await page.waitForTimeout(600);
    texte = (await carte.locator(".fp-hist").innerText().catch(() => "")).replace(/\s*\n\s*/g, " | ").trim();
    console.log("VA historie (apres reload frais) ::", texte);
    await fermerCompte(c);
  } catch (e) {
    console.error("ERREUR", e.stack || e.message);
    await fermerCompte(c).catch(() => {});
  } finally {
    await browser.close().catch(() => {});
  }
  const dir = join(RUN_DIR, "evidence", "chap11-journal");
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "verif-nettoyage.json"), JSON.stringify({ t: new Date().toISOString(), va_historie: texte }, null, 2) + "\n");
}
main().catch((e) => { console.error(e.stack || e.message); process.exit(2); });
