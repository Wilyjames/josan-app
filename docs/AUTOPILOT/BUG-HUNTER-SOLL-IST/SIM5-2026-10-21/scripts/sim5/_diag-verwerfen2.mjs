import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { join } from "node:path";

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const c = await ouvrirCompte(browser, "p-rolle-material", { pfad: "/material" });
  try {
    await navigieren(c.page, "/material");
    for (let i = 0; i < 10; i++) {
      await c.page.waitForTimeout(8000);
      const texte = await c.page.locator("body").innerText().then(t => t.slice(0, 200)).catch(() => "");
      if (!/wird geladen/i.test(texte)) break;
    }
    const dir = dossierPreuve("_diag-verwerfen2");
    await c.page.locator('button:has-text("Verwerfen")').first().click();
    await c.page.waitForTimeout(1000);
    await c.page.screenshot({ path: join(dir, "dialogue.png"), fullPage: true }).catch(() => {});
    const champGrund = c.page.locator('input[placeholder*="rund" i], textarea[placeholder*="rund" i]').first();
    if (await champGrund.count()) {
      await champGrund.fill("SIM5 ch.14 (train Material) — probe de diagnostic « FA » (nom ambigu), conflit d'ecriture concurrente sur le Wochenplan de KW45 pendant une forte charge partagee du staging, sans valeur de test a conserver.");
    }
    const boutonConfirmer = c.page.locator('button', { hasText: /^(OK|Ja|Verwerfen|Bestätigen)/ }).last();
    await c.page.screenshot({ path: join(dir, "dialogue-rempli.png"), fullPage: true }).catch(() => {});
    const boutonsVisibles = await c.page.locator("button:visible").allInnerTexts();
    console.log("boutons dans dialogue:", JSON.stringify(boutonsVisibles.filter(b=>b.trim())));
  } finally {
    await fermerCompte(c).catch(() => {});
  }
  await browser.close().catch(() => {});
}
main().catch(e => { console.error("ECHEC", e); process.exit(2); });
