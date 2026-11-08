// Verif ponctuelle (lecture seule) : plusieurs ecrans fuhrpark chargent-ils
// normalement apres le "staging retabli 18h" ? Isole si /fzereignis seul
// est en cause ou si c'est general.
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { navigieren, wiederholtPruefen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const ECRANS = ["fzliste", "fzzuord", "fzprotokoll", "fzereignis", "fzversicherung"];

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const c = await ouvrirCompte(browser, "p-rolle-fuhrpark");
  const { page } = c;
  try {
    for (const vue of ECRANS) {
      const t0 = Date.now();
      await navigieren(page, `/${vue}`);
      const r = await wiederholtPruefen(async () => {
        const t = await page.evaluate(() => document.body.innerText);
        return { ok: t.length > 500 && !/Wird geladen/i.test(t) };
      }, { timeoutMs: 20000, taktMs: 1000 });
      console.log(`${vue} :: charge=${r.ok} en ${Date.now() - t0}ms`);
    }
  } finally {
    await fermerCompte(c);
    await browser.close();
  }
}
main().catch((e) => { console.error(e); process.exit(1); });
