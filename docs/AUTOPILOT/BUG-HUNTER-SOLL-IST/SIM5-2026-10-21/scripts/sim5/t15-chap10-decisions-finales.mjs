// ============================================================
//  T15 · CHAPITRE 10 · Dernière reprise, deux points isolés par les essais
//  précédents :
//   (a) S049 — la carte Vorschuss de Benoit (320 €) n'était pas encore
//       rendue au moment du premier essai (relecture TROP rapide après
//       navigation, pas un refus de l'app : elle était bien là après
//       rechargement) — attente patiente cette fois.
//   (b) S050 — même défaut d'interaction que S042/chapitre 9 : ouvrir la
//       pièce jointe fait apparaître une prévisualisation (`.datei-vorschau-bg`)
//       qui reste au-dessus de tout et intercepte le clic sur Genehmigen —
//       fermée ici par son bouton dédié avant de décider.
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

    // (a) Vorschuss Benoit — attente patiente (jusqu'à 20 s) de la carte.
    const carteSel = () => c.page.locator(".kf-item", { hasText: "Vorschuss" }).filter({ hasText: "Benoit Muster" }).filter({ hasText: "320" }).first();
    const attenteCarte = await wiederholtPruefen(async () => ({ ok: (await carteSel().count()) > 0 }), { timeoutMs: 20000, taktMs: 1000 });
    resultat.carte_trouvee_apres_attente = !!attenteCarte.ok;
    if (resultat.carte_trouvee_apres_attente) {
      const carte = carteSel();
      const btn = carte.getByRole("button", { name: /Genehmigen/ });
      resultat.bouton_genehmigen_present = await btn.count().then((n) => n > 0);
      await btn.click();
      await c.page.waitForTimeout(1200);
      resultat.toast_vorschuss = await toastDe(c.page);
    }
    await c.page.reload({ waitUntil: "domcontentloaded" });
    await navigieren(c.page, "/antr");
    await c.page.locator('[data-anker="antr"]').first().waitFor({ state: "attached", timeout: 20000 });
    resultat.vorschuss_statut_apres_reload = await carteSel().innerText().catch(() => null);

    // (b) Sonstiger Antrag Alice — fermer la prévisualisation avant Genehmigen.
    const ligneSonstige = c.page.locator('[data-anker="teamleiter-antrag-urlaub"][data-typ="sonstige"]', { hasText: "Alice Muster" }).first();
    resultat.sonstige_ligne_trouvee = await ligneSonstige.count().then((n) => n > 0);
    if (resultat.sonstige_ligne_trouvee) {
      const btnDoc = ligneSonstige.locator("button.linkbtn", { hasText: "Dokument herunterladen" });
      if (await btnDoc.count()) {
        await btnDoc.click();
        await c.page.waitForTimeout(500);
        const previsu = c.page.locator(".datei-vorschau-bg");
        resultat.previsu_ouverte = await previsu.count().then((n) => n > 0);
        if (resultat.previsu_ouverte) {
          await c.page.locator('.datei-vorschau button.m-x[aria-label="Schließen"]').click().catch(() => c.page.keyboard.press("Escape"));
          await c.page.waitForTimeout(400);
          resultat.previsu_fermee = await previsu.count().then((n) => n === 0);
        }
      }
      const btnG = ligneSonstige.getByRole("button", { name: /^Genehmigen$/ });
      await btnG.click();
      await c.page.waitForTimeout(1200);
      resultat.toast_sonstige = await toastDe(c.page);
    }
    await c.page.reload({ waitUntil: "domcontentloaded" });
    await navigieren(c.page, "/antr");
    await c.page.locator('[data-anker="antr"]').first().waitFor({ state: "attached", timeout: 20000 });
    resultat.sonstige_statut_apres_reload = await c.page.locator('[data-anker="teamleiter-antrag-urlaub"][data-typ="sonstige"]', { hasText: "Alice Muster" }).first().innerText().catch(() => null);
  } catch (e) { resultat.erreur = e.message; }
  finally { await fermerCompte(c); await browser.close().catch(() => {}); }

  const dirJ = dossierPreuve("chap10-journal");
  const pfad = join(dirJ, `decisions-finales-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(resultat, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(resultat, null, 2));

  // Vérification Lohn Abzüge, une fois la décision Vorschuss connue.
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
  const pfad2 = join(dirJ, `lohn-abzuege-final-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad2, JSON.stringify(r2, null, 2) + "\n");
  console.log("ECRIT:", pfad2);
  console.log(JSON.stringify(r2, null, 2));
}
main().catch((e) => { console.error("t15-chap10-decisions-finales : ECHEC FATAL", e); process.exit(2); });
