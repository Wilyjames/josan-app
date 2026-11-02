// Reprise CIBLÉE de M05 (Elena Beispiel) : le lot précédent a écrit M01-M04
// avec succès (confirmé après rechargement) mais M05 est revenu vide après
// rechargement — RAM mesurée en chute libre (jusqu'à 50 Mo) pendant cette
// même passe, donc un fait machine plausible, pas un défaut Josan. On
// rejoue CE SEUL geste, seul dans son contexte, pour l'isoler.
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const r = { konto: "p-rolle-lohn", quand: new Date().toISOString() };
  let c;
  try {
    c = await ouvrirCompte(browser, "p-rolle-lohn", { pfad: "/loehne" });
    await navigieren(c.page, "/loehne").catch(() => {});
    await c.page.waitForTimeout(1200);
    const recherche = c.page.locator("input.inp.search").first();
    await recherche.fill("Elena Beispiel");
    await c.page.waitForTimeout(800);
    const ligne = c.page.locator("table tbody tr", { hasText: "Elena Beispiel" }).first();
    r.ligne_trouvee = await ligne.count();

    const champGrund = ligne.locator("input.inp.cell.lohn:not([title])").first();
    r.grundlohn_avant = await champGrund.inputValue();
    await champGrund.click();
    await champGrund.fill("20");
    await champGrund.press("Tab");
    await c.page.waitForTimeout(1500);
    r.grundlohn_apres_saisie = await champGrund.inputValue();

    const champZ = ligne.locator('input.inp.cell.lohn[title="150 SA"]').first();
    r.zusatz_avant = await champZ.inputValue();
    await champZ.click();
    await champZ.fill("3");
    await champZ.press("Tab");
    await c.page.waitForTimeout(1500);
    r.zusatz_apres_saisie = await champZ.inputValue();

    const dir = dossierPreuve("S008-saisie-taux");
    await ligne.screenshot({ path: join(dir, "m05-apres-saisie-avant-reload.png") }).catch(() => {});

    await c.page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
    await navigieren(c.page, "/loehne").catch(() => {});
    await c.page.waitForTimeout(1500);
    await recherche.fill("Elena Beispiel");
    await c.page.waitForTimeout(800);
    const ligne2 = c.page.locator("table tbody tr", { hasText: "Elena Beispiel" }).first();
    const champGrund2 = ligne2.locator("input.inp.cell.lohn:not([title])").first();
    const champZ2 = ligne2.locator('input.inp.cell.lohn[title="150 SA"]').first();
    r.grundlohn_apres_reload = await champGrund2.inputValue().catch(() => null);
    r.zusatz_apres_reload = await champZ2.inputValue().catch(() => null);
    await ligne2.screenshot({ path: join(dir, "m05-apres-reload.png") }).catch(() => {});
  } catch (e) {
    r.erreur = e.message;
  } finally {
    if (c) await fermerCompte(c).catch(() => {});
  }
  await browser.close().catch(() => {});
  const dirJ = dossierPreuve("chap2-s008-saisie-journal");
  mkdirSync(dirJ, { recursive: true });
  const pfad = join(dirJ, `RESULTATS-M05-REPRISE-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log(JSON.stringify(r, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
