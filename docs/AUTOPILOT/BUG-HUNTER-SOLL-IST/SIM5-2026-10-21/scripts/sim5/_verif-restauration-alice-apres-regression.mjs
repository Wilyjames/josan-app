// Verification LECTURE SEULE apres le controle du motif (03h38 UTC) qui a
// trouve une REGRESSION (ecriture einsatzleiter persistee sur le Telefon
// d'Alice Muster) et tente une restauration dans la MEME execution. On
// confirme ici, par une connexion separee, que le champ est bien revenu
// a sa valeur d'origine (vide).
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve } from "./aides.mjs";
import { join } from "node:path";
import { writeFileSync, mkdirSync } from "node:fs";

const DIR = dossierPreuve("creneau-einsatzleiter-23-10");
mkdirSync(DIR, { recursive: true });

async function attendreMenu(page, { tentatives = 15, pauseMs = 3000 } = {}) {
  for (let i = 0; i < tentatives; i++) {
    const n = await page.locator('[data-anker^="menue-eintrag-"]').count().catch(() => 0);
    if (n > 0) return true;
    await page.waitForTimeout(pauseMs);
  }
  return false;
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch({ headless: true, executablePath });
  const c = await ouvrirCompte(browser, "p-rolle-einsatzleiter", { pfad: "/" });
  const r = {};
  try {
    await c.page.reload({ waitUntil: "domcontentloaded", timeout: 30000 }).catch(() => {});
    r.menu_charge = await attendreMenu(c.page);
    const direct = c.page.locator('[data-anker="menue-eintrag-stamm"]');
    if (!(await direct.count().catch(() => 0))) {
      const grp = c.page.locator('[data-anker="menue-gruppe-VERWALTUNG"]');
      if (await grp.count().catch(() => 0)) { await grp.click().catch(() => {}); await c.page.waitForTimeout(400); }
    }
    await c.page.locator('[data-anker="menue-eintrag-stamm"]').click({ timeout: 10000 });
    await c.page.waitForTimeout(1500);
    const ligne = c.page.locator('tr[data-ma="Alice Muster"]').first();
    r.ligne_trouvee = await ligne.count().then((n) => n > 0).catch(() => false);
    if (r.ligne_trouvee) {
      const champ = ligne.locator('input[inputmode="tel"]').first();
      r.valeur_actuelle = await champ.inputValue().catch(() => null);
      await ligne.screenshot({ path: join(DIR, "verif-restauration-ligne-alice.png") }).catch(() => {});
      r.verdict = r.valeur_actuelle === "" ? "RESTAURE : le champ est revenu vide." : `TOUJOURS ANORMAL : le champ porte "${r.valeur_actuelle}".`;
    } else {
      r.verdict = "Ligne Alice Muster non retrouvee -- inconcluant.";
    }
    console.log("VERDICT:", r.verdict);
  } catch (e) {
    r.erreur = String((e && e.message) || e);
    console.error("ECHEC", e);
  } finally {
    await fermerCompte(c);
    await browser.close().catch(() => {});
  }
  const pfad = join(DIR, `verif-restauration-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(r, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
