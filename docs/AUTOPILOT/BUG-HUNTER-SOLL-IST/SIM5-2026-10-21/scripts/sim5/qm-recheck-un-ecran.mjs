import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { hausInDerSeite } from "./aides.mjs";

const seg = process.argv[2] || "plan";

(async () => {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  let c;
  try {
    const t0 = Date.now();
    c = await ouvrirCompte(browser, "p-rolle-qm", { pfad: "/" + seg });
    let h = await c.page.evaluate(hausInDerSeite);
    let deadline = Date.now() + 90000;
    while (!h.haus && !h.formular && Date.now() < deadline) { await c.page.waitForTimeout(1000); h = await c.page.evaluate(hausInDerSeite); }
    await c.page.waitForTimeout(1000);
    let txt = await c.page.locator("body").innerText();
    let tries = 0;
    while (/wird geladen/i.test(txt) && tries < 60) { await c.page.waitForTimeout(1000); txt = await c.page.locator("body").innerText(); tries++; }
    console.log("seg:", seg, "secondes_totales:", Math.round((Date.now() - t0) / 1000), "encore_charge:", /wird geladen/i.test(txt));
    console.log("EXTRAIT (400):", txt.replace(/\s+/g, " ").trim().slice(0, 400));
  } finally {
    if (c) await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
})().catch((e) => { console.error("ERREUR:", e.message); process.exit(1); });
