import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const c = await ouvrirCompte(browser, process.argv[2] || "p-sim5-m01", { pfad: "/" });
  try {
    for (let i = 0; i < 6; i++) {
      await c.page.waitForTimeout(5000);
      const texte = await c.page.locator("body").innerText().catch((e) => "ERREUR:" + e.message);
      const ongletsVisibles = await c.page.locator('[data-anker^="ma-tab-"]').count().catch(() => -1);
      console.log(`--- t=${(i + 1) * 5}s --- onglets=${ongletsVisibles}`);
      console.log(texte.slice(0, 500));
      console.log("");
    }
  } finally { await fermerCompte(c); await browser.close().catch(() => {}); }
}
main().catch((e) => { console.error("ECHEC", e); process.exit(2); });
