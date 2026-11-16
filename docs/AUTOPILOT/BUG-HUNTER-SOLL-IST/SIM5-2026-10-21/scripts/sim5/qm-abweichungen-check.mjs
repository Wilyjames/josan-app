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
    c = await ouvrirCompte(browser, "p-rolle-qm", { pfad: "/abweichungen" });
    let h = await c.page.evaluate(hausInDerSeite);
    let deadline = Date.now() + 60000;
    while (!h.haus && !h.formular && Date.now() < deadline) { await c.page.waitForTimeout(1000); h = await c.page.evaluate(hausInDerSeite); }
    await c.page.waitForTimeout(1500);
    deadline = Date.now() + 45000;
    let txt = await c.page.locator("body").innerText();
    while ((/WIRD GELADEN/.test(txt) || /nicht gemessen/.test(txt)) && Date.now() < deadline) { await c.page.waitForTimeout(1000); txt = await c.page.locator("body").innerText(); }
    console.log("attente terminee apres", Date.now());
    const dir = dossierPreuve("S109-S111-RECHECK");
    await c.page.screenshot({ path: join(dir, "abweichungen-recheck.png"), fullPage: true });
    const bodyTxt = await c.page.locator("body").innerText();
    console.log("EXTRAIT (1500):", bodyTxt.slice(0, 1500));
  } finally {
    if (c) await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
})().catch((e) => { console.error("ERREUR:", e.message); process.exit(1); });
