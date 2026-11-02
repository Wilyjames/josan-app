import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const c = await ouvrirCompte(browser, "p-rolle-material", { pfad: "/material" });
  let n4xx5xx = 0;
  c.page.on("response", (res) => { if (res.status() >= 400) n4xx5xx++; });
  try {
    await navigieren(c.page, "/material");
    for (let i = 0; i < 48; i++) {
      await c.page.waitForTimeout(10000);
      const texte = await c.page.locator("body").innerText().then(t => t.slice(0, 150)).catch(() => "ERREUR");
      console.log(`t+${(i+1)*10}s (4xx/5xx cumulés: ${n4xx5xx}):`, texte.replace(/\n/g, " | "));
      if (!/wird geladen/i.test(texte)) { console.log(">>> CHARGE !"); break; }
    }
  } finally {
    await fermerCompte(c).catch(() => {});
  }
  await browser.close().catch(() => {});
}
main().catch(e => { console.error("ECHEC", e); process.exit(2); });
