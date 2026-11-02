// ============================================================
//  T15 · CHAPITRE 10 · S049 — reprise n°4 de la décision du Vorschuss de
//  Benoit. La reprise n°3 (t15-chap10-vorschuss-final.mjs) a ajouté la
//  gestion de la boîte frage() mais n'a JAMAIS atteint ce code : la lecture
//  de la carte s'est faite sans attente patiente et a renvoyé « absente »
//  alors qu'elle existe bel et bien (confirmé par la relecture après
//  rechargement, state EINGEREICHT inchangé). Ici : attente patiente
//  (comme dans decisions-finales.mjs) COMBINÉE à la gestion frage()
//  (comme dans vorschuss-final.mjs) — les deux n'avaient encore jamais été
//  réunies dans le même essai.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

function toastDe(page) {
  return page.locator('[data-testid="toast"]').first().innerText().catch(() => null);
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const resultat = { quand: new Date().toISOString() };
  const c = await ouvrirCompte(browser, "p-rolle-chefin", { pfad: "/antr" });
  try {
    await navigieren(c.page, "/antr");
    await c.page.locator('[data-anker="antr"]').first().waitFor({ state: "attached", timeout: 20000 });

    const carteSel = () => c.page.locator(".kf-item", { hasText: "Vorschuss" }).filter({ hasText: "Benoit Muster" }).filter({ hasText: "320" }).first();
    const attente = await wiederholtPruefen(async () => ({ ok: (await carteSel().count()) > 0 }), { timeoutMs: 20000, taktMs: 1000 });
    resultat.carte_trouvee_apres_attente = !!attente.ok;

    if (resultat.carte_trouvee_apres_attente) {
      const carte = carteSel();
      const btn = carte.getByRole("button", { name: /Genehmigen/ });
      resultat.bouton_present = await btn.count().then((n) => n > 0);
      await btn.click();
      await c.page.waitForTimeout(500);
      const boite = c.page.locator(".modal", { hasText: "Diesen Antrag genehmigen" });
      resultat.boite_confirmation_visible = await boite.count().then((n) => n > 0);
      if (resultat.boite_confirmation_visible) {
        await boite.getByRole("button", { name: /^Genehmigen$/ }).click();
        await c.page.waitForTimeout(1200);
      }
      resultat.toast = await toastDe(c.page);
    }
    await c.page.reload({ waitUntil: "domcontentloaded" });
    await navigieren(c.page, "/antr");
    await c.page.locator('[data-anker="antr"]').first().waitFor({ state: "attached", timeout: 20000 });
    await wiederholtPruefen(async () => ({ ok: (await carteSel().count()) > 0 }), { timeoutMs: 15000, taktMs: 1000 });
    resultat.statut_apres_reload = await carteSel().innerText().catch(() => null);
  } catch (e) { resultat.erreur = e.message; }
  finally { await fermerCompte(c); await browser.close().catch(() => {}); }

  const dirJ = dossierPreuve("chap10-journal");
  const pfad = join(dirJ, `vorschuss-final2-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(resultat, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(resultat, null, 2));

  const genehmigeEffectif = !!(resultat.statut_apres_reload && /\bGENEHMIGT\b/.test(resultat.statut_apres_reload) && !/✓ Genehmigen/.test(resultat.statut_apres_reload));
  if (genehmigeEffectif) {
    const browser2 = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
    const c2 = await ouvrirCompte(browser2, "p-rolle-lohn", { pfad: "/lohnauto" });
    const r2 = {};
    try {
      await navigieren(c2.page, "/lohnauto");
      await c2.page.getByRole("button", { name: /^Abzüge$/ }).click();
      await c2.page.waitForTimeout(800);
      const ligne = c2.page.locator('[data-anker^="lohn-abzuege.vorschuss."]', { hasText: "Benoit Muster" }).filter({ hasText: "320" }).first();
      r2.ligne_trouvee = await ligne.count().then((n) => n > 0);
      r2.ligne_texte = await ligne.innerText().catch(() => null);
    } catch (e) { r2.erreur = e.message; }
    finally { await fermerCompte(c2); await browser2.close().catch(() => {}); }
    const pfad2 = join(dirJ, `lohn-abzuege-final3-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
    writeFileSync(pfad2, JSON.stringify(r2, null, 2) + "\n");
    console.log("ECRIT:", pfad2);
    console.log(JSON.stringify(r2, null, 2));
  }
}
main().catch((e) => { console.error("t15-chap10-vorschuss-final2 : ECHEC FATAL", e); process.exit(2); });
