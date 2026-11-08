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
    let charge = false;
    for (let i = 0; i < 18; i++) {
      await c.page.waitForTimeout(10000);
      const texte = await c.page.locator("body").innerText().then(t => t.slice(0, 200)).catch(() => "");
      if (!/wird geladen/i.test(texte)) { charge = true; break; }
    }
    console.log("charge:", charge);
    const dir = dossierPreuve("_diag-verwerfen3");
    const bouton = c.page.locator('button:has-text("Verwerfen")').first();
    if (await bouton.count()) {
      await bouton.click();
      await c.page.waitForTimeout(1000);
      await c.page.screenshot({ path: join(dir, "dialogue-ouvert.png"), fullPage: true }).catch(() => {});
      const champGrund = c.page.locator('input, textarea').filter({ hasText: "" }).last();
      // Chercher precisement le champ Grund par son label visible.
      const labelGrund = c.page.locator('text=/^Grund/').first();
      console.log("label_grund_trouve:", await labelGrund.count());
      const inputProcheGrund = c.page.locator('.modal, [role="dialog"], .frage, .frage-box').locator('input, textarea').last();
      const nInputs = await inputProcheGrund.count();
      console.log("inputs_dans_dialogue:", nInputs);
      if (nInputs) {
        await inputProcheGrund.fill("SIM5 ch.14 (train Material) — probe de diagnostic ambigue, conflit d'ecriture concurrente sur Wochenplan KW45 sous forte charge, sans valeur de test a conserver.");
      }
      await c.page.screenshot({ path: join(dir, "dialogue-rempli.png"), fullPage: true }).catch(() => {});
      const boutons = await c.page.locator('.modal, [role="dialog"], .frage, .frage-box').locator('button:visible').allInnerTexts();
      console.log("boutons_dialogue:", JSON.stringify(boutons));
      const boutonOk = c.page.locator('.modal, [role="dialog"], .frage, .frage-box').locator('button', { hasText: /^(OK|Ja,|Verwerfen|Bestätigen)/ }).last();
      if (await boutonOk.count()) {
        await boutonOk.click();
        await c.page.waitForTimeout(6000);
      }
      await c.page.screenshot({ path: join(dir, "apres-confirmation.png"), fullPage: true }).catch(() => {});
      const texteFinal = await c.page.locator("body").innerText().then(t => t.slice(0, 300)).catch(() => "");
      console.log("texte_final:", texteFinal.replace(/\n/g, " | "));
    } else {
      console.log("pas de bouton Verwerfen -- aucun conflit en attente (deja resolu ou envoye).");
    }
  } finally {
    await fermerCompte(c).catch(() => {});
  }
  await browser.close().catch(() => {});
}
main().catch(e => { console.error("ECHEC", e); process.exit(2); });
