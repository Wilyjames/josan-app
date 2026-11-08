import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { hausInDerSeite } from "./aides.mjs";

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
    await c.page.waitForTimeout(1000);
    const toolbarTxt = await c.page.locator(".plan-toolbar").first().innerText().catch(() => "(introuvable)");
    console.log("TOOLBAR:", toolbarTxt);

    const texte1 = await c.page.locator("body").innerText();
    console.log("--- apres filtre KUNDE-MUSTER ---");
    console.log(texte1.split("\n").filter(l => /Musterstadt|SIM-[ABC]/i.test(l)).join("\n"));

    // Essaye le filtre "Musterstadt" seul (adresse) pour voir B et C
    await champ.fill("");
    await c.page.waitForTimeout(400);
    await champ.fill("Musterstadt");
    await c.page.waitForTimeout(1000);
    const texte2 = await c.page.locator("body").innerText();
    console.log("--- apres filtre Musterstadt ---");
    console.log(texte2.split("\n").filter(l => /Musterstadt|SIM-[ABC]|\d\d\.\d\d\.26/i.test(l)).join("\n"));
  } finally {
    if (c) await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
})().catch((e) => { console.error("ERREUR:", e.message); process.exit(1); });
