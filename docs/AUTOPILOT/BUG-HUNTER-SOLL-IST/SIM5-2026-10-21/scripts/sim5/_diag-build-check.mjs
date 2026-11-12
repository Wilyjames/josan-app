// Verif ponctuelle (lecture seule) : staging retabli (18h, mot de le propriétaire) ?
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { navigieren, wiederholtPruefen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const c = await ouvrirCompte(browser, "p-rolle-fuhrpark");
  const { page } = c;
  try {
    const build_servi = await page.evaluate(() => {
      const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.src);
      const idx = s.find((x) => /index-.*\.js/.test(x || ""));
      return idx ? idx.split("/").pop() : null;
    });
    console.log("build_servi:", build_servi);
    const t0 = Date.now();
    await navigieren(page, "/fzereignis");
    const r = await wiederholtPruefen(async () => {
      const t = await page.evaluate(() => document.body.innerText);
      return { ok: t.length > 500 && !/Wird geladen/i.test(t) };
    }, { timeoutMs: 30000, taktMs: 1000 });
    console.log("fzereignis charge:", r.ok, "en", Date.now() - t0, "ms");
    const btnCount = await page.locator('[data-anker="fzereignis"] button', { hasText: "Ereignis" }).count();
    console.log("bouton + Ereignis trouve:", btnCount);
  } finally {
    await fermerCompte(c);
    await browser.close();
  }
}
main().catch((e) => { console.error(e); process.exit(1); });
