import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { hausInDerSeite } from "./aides.mjs";
import { dossierPreuve } from "./aides.mjs";
import { join } from "node:path";

(async () => {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  let c;
  try {
    c = await ouvrirCompte(browser, "p-rolle-qm", { pfad: "/postfach" });
    let h = await c.page.evaluate(hausInDerSeite);
    let deadline = Date.now() + 60000;
    while (!h.haus && !h.formular && Date.now() < deadline) { await c.page.waitForTimeout(1000); h = await c.page.evaluate(hausInDerSeite); }
    await c.page.waitForTimeout(500);
    const champ = c.page.locator('input[placeholder*="Baustelle"]').first();
    await champ.fill("KUNDE-MUSTER");
    await c.page.waitForTimeout(800);

    const dir = dossierPreuve("QM-KONTROLLE-DIRECT");

    const btn = c.page.locator('[data-anker="bau-postfach.kontrolle"]');
    console.log("bau-postfach.kontrolle count:", await btn.count(), "disabled:", await btn.isDisabled().catch(() => null));
    await btn.click();
    await c.page.waitForTimeout(2000);
    await c.page.screenshot({ path: join(dir, "1-apres-clic-kontrolle.png"), fullPage: true });
    console.log("kontrolle.schirm count:", await c.page.locator('[data-anker="kontrolle.schirm"]').count());
    const bodyTxt = await c.page.locator("body").innerText();
    console.log("EXTRAIT (1200):", bodyTxt.slice(0, 1200));
  } finally {
    if (c) await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
})().catch((e) => { console.error("ERREUR:", e.message); process.exit(1); });
