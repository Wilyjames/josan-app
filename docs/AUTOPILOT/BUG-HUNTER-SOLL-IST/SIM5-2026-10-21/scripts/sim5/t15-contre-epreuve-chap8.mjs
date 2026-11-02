// ============================================================
//  T15 · CONTRE-ÉPREUVE CHAPITRE 8 — deux points restés sans effet visible
//  dans _chap8-s037-s039-s041.mjs, à départager avant tout verdict :
//   (a) S037.P03 — dépôt de la Vorlage officielle (Urlaub) : aucun toast
//       (ni succès ni erreur) après 3 s d'attente. `saveFile` écrit un
//       data: URL potentiellement volumineux sur /rest/v1/app_state — le
//       même document unique déjà vu lent/concurrentiel au chapitre 5.
//       Hypothèse à trancher : attente trop courte, pas un défaut.
//   (b) S040 (Benoit) — clic « Genehmigen » sans effet visible (statut
//       inchangé, aucun toast) après 4 s. Même hypothèse.
//  Les deux repris ICI avec une attente LONGUE (jusqu'à 60 s, interrogée),
//  jamais une horloge truquée ni une re-tentative répétée du même geste.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

async function toastDe(page) {
  return page.locator('[data-testid="toast"]').first().innerText().catch(() => null);
}

function trouverLigne(page, { nom, typ }) {
  return page.locator(`[data-anker="teamleiter-antrag-urlaub"][data-typ="${typ}"]`, { hasText: nom }).first();
}

async function vorlageLongueAttente(browser) {
  const o = {};
  const c = await ouvrirCompte(browser, "p-rolle-verwaltung", { pfad: "/urlaubverw" });
  try {
    await navigieren(c.page, "/urlaubverw");
    await c.page.locator("table.tbl.vw-tbl tbody tr").first().waitFor({ state: "attached", timeout: 150000 });
    const inputVorlage = c.page.locator('input[type="file"]').first();
    o.nb_inputs_file_sur_ecran = await c.page.locator('input[type="file"]').count();
    const cheminTest = join(dossierPreuve("S037-contre-epreuve"), "vorlage-exercice-2.pdf");
    writeFileSync(cheminTest, Buffer.from("%PDF-1.4\n% SIM5 contre-epreuve S037 — fichier d'essai, aucune donnee reelle\n%%EOF\n"));
    await inputVorlage.setInputFiles(cheminTest).catch((e) => { o.erreur_setinputfiles = e.message; });
    // Longue attente INTERROGÉE : soit un toast (succès ou erreur), soit le
    // nom du fichier apparaît comme lien « 📎 … » — ce qui vient en premier.
    const r = await wiederholtPruefen(async () => {
      const t = await toastDe(c.page);
      const lienVisible = await c.page.locator("button.linkbtn", { hasText: "vorlage-exercice" }).count().then((n) => n > 0);
      return { ok: !!t || lienVisible, toast: t, lien: lienVisible };
    }, { timeoutMs: 60000, taktMs: 2000 });
    o.resultat_apres_longue_attente = r;
    // 25.10.2026 — PAS de capture ici : ce même écran (/urlaubverw) a déjà
    // montré, deux fois aujourd'hui, le roster RÉEL complet en dessous du
    // bloc Vorlage (CONSIGNES-SIM5.md §7). Le bloc Vorlage seul, jamais la
    // page.
    await c.page.locator('input[type="file"]').first().locator("xpath=ancestor::div[contains(@class,'kf-item-z')]").first()
      .screenshot({ path: join(dossierPreuve("S037-contre-epreuve"), "apres-attente.png") }).catch(() => {});
    // Persistance : rechargement, le lien doit survivre.
    await c.page.reload({ waitUntil: "domcontentloaded" });
    await navigieren(c.page, "/urlaubverw");
    await c.page.locator("table.tbl.vw-tbl tbody tr").first().waitFor({ state: "attached", timeout: 150000 });
    o.lien_present_apres_reload = await c.page.locator("button.linkbtn", { hasText: "vorlage-exercice" }).count().then((n) => n > 0);
  } catch (e) { o.erreur = e.message; }
  finally { await fermerCompte(c); }
  return o;
}

async function benoitLongueAttente(browser) {
  const o = {};
  const c = await ouvrirCompte(browser, "p-rolle-chefin", { pfad: "/antr" });
  try {
    await navigieren(c.page, "/antr");
    await c.page.locator('[data-anker="antr"]').first().waitFor({ state: "attached", timeout: 150000 });
    const ligne = trouverLigne(c.page, { nom: "Benoit Muster", typ: "urlaub" });
    o.ligne_trouvee = await ligne.count().then((n) => n > 0);
    if (!o.ligne_trouvee) return o;
    o.texte_avant = await ligne.innerText().catch(() => null);
    const btn = ligne.getByRole("button", { name: /^Genehmigen$/ });
    o.bouton_genehmigen_present = await btn.count().then((n) => n > 0);
    if (o.bouton_genehmigen_present) {
      await btn.click();
      const r = await wiederholtPruefen(async () => {
        const t = await toastDe(c.page);
        const texte = await trouverLigne(c.page, { nom: "Benoit Muster", typ: "urlaub" }).innerText().catch(() => null);
        return { ok: !!t || (texte && texte !== o.texte_avant), toast: t, texte };
      }, { timeoutMs: 60000, taktMs: 2000 });
      o.resultat_apres_longue_attente = r;
    }
    await c.page.reload({ waitUntil: "domcontentloaded" });
    await navigieren(c.page, "/antr");
    await c.page.locator('[data-anker="antr"]').first().waitFor({ state: "attached", timeout: 150000 });
    o.texte_apres_reload = await trouverLigne(c.page, { nom: "Benoit Muster", typ: "urlaub" }).innerText().catch(() => null);
    // 25.10.2026 — PAS de capture plein page ici : /antr liste TOUT le
    // personnel réel (CONSIGNES-SIM5.md §7, déjà constaté deux fois
    // aujourd'hui). La ligne Benoit Muster seule, jamais la page.
    await trouverLigne(c.page, { nom: "Benoit Muster", typ: "urlaub" })
      .screenshot({ path: join(dossierPreuve("S040-S041-contre-epreuve"), "benoit-apres-reload.png") }).catch(() => {});
  } catch (e) { o.erreur = e.message; }
  finally { await fermerCompte(c); }
  return o;
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const resultat = { quand: new Date().toISOString() };
  try {
    resultat.vorlage = await vorlageLongueAttente(browser);
    resultat.benoit = await benoitLongueAttente(browser);
  } finally { await browser.close().catch(() => {}); }
  const dirJ = dossierPreuve("chap8-contre-epreuve-journal");
  writeFileSync(join(dirJ, `RESULTAT-${new Date().toISOString().replace(/[:.]/g, "-")}.json`), JSON.stringify(resultat, null, 2) + "\n");
  console.log(JSON.stringify(resultat, null, 2));
}
main();
