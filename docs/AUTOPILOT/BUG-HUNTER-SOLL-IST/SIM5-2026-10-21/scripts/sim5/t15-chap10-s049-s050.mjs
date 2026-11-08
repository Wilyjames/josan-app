// ============================================================
//  T15 · CHAPITRE 10 · S049 (Vorschuss) et S050 (Gespräch / Sonstiger
//  Antrag). Lu dans App.jsx (AntragModal, 21984-22157), SonstigeAntraegeBereich.jsx
//  (Vorschuss, routage zustaendigFuer: chefin/teamleiter) et LohnabzuegeTab.jsx
//  (p-rolle-lohn, onglet « Abzüge ») AVANT d'écrire :
//    - Vorschuss décidé par chefin/teamleiter (PAS Lohn — Lohn voit, ne décide
//      plus, n°96) ; toute ligne GENEHMIGT apparaît ensuite dans Lohn → Abzüge,
//      pas besoin d'attendre une « échéance » pour être simplement visible.
//    - Gespräch/Sonstiger Antrag restent dans l'ancienne liste /antr
//      (ANTRAG_TYP du nouveau module ne porte que tausch/vorschuss) —
//      décidés par chefin/teamleiter (darfEntscheiden, branche par défaut),
//      même mécanisme que Urlaub/Krank déjà mesuré aux chapitres 8-9.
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
function lireBuild(page) {
  return page.evaluate(() => {
    const scripts = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src"));
    const idx = scripts.find((s) => /index-.*\.js/.test(s || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}
async function attendre(page, selecteur, timeoutMs = 20000) {
  return wiederholtPruefen(async () => ({ ok: (await page.locator(selecteur).count()) > 0 }), { timeoutMs, taktMs: 600 });
}

// ---------------------------------------------------------------
//  S049 — Mitarbeiter dépose un Vorschuss.
// ---------------------------------------------------------------
async function s049Depot(browser, { konto, id, betrag, anmerkung }) {
  const o = { id };
  const c = await ouvrirCompte(browser, konto, { pfad: "/ma/antr" });
  try {
    o.build_servi = await lireBuild(c.page);
    await attendre(c.page, '[data-anker="mitarbeiter-tausch"], .antr-btns');
    // Vorschuss ouvre son PROPRE espace (bereich="vorschuss"), pas une modale.
    const btnVorschuss = c.page.locator(".antr-vorschuss");
    o.bouton_vorschuss_present = await btnVorschuss.count().then((n) => n > 0);
    await btnVorschuss.click();
    await c.page.waitForTimeout(600);
    const champBetrag = c.page.locator('input[type="number"]').first();
    o.champ_betrag_present = await champBetrag.count().then((n) => n > 0);
    await champBetrag.fill(String(betrag));
    await c.page.locator("textarea").first().fill(anmerkung).catch(() => {});
    const btnSenden = c.page.getByRole("button", { name: /Senden|Absenden|Antrag stellen/ }).first();
    o.bouton_senden_present = await btnSenden.count().then((n) => n > 0);
    if (o.bouton_senden_present) {
      await btnSenden.click();
      await c.page.waitForTimeout(1200);
      o.toast = await toastDe(c.page);
    }
    const pageTexte = (await c.page.locator("body").innerText().catch(() => "")).replace(/\s+/g, " ");
    o.montant_visible = pageTexte.includes(String(betrag));
  } catch (e) { o.erreur = e.message; }
  finally { await fermerCompte(c); }
  return o;
}

// ---------------------------------------------------------------
//  S050 — Mitarbeiter dépose un Gespräch ou un Sonstiger Antrag.
// ---------------------------------------------------------------
async function s050Depot(browser, { konto, id, typ, texte, cheminFichier }) {
  const o = { id, typ };
  const c = await ouvrirCompte(browser, konto, { pfad: "/ma/antr" });
  try {
    o.build_servi = await lireBuild(c.page);
    await attendre(c.page, `[data-testid="antrag-${typ}"]`);
    await c.page.locator(`[data-testid="antrag-${typ}"]`).click();
    const modal = c.page.locator(".modal");
    await modal.waitFor({ state: "visible", timeout: 8000 });
    const champ = typ === "sonstige" ? modal.locator('[data-testid="sonstige-text"]') : modal.locator("textarea").first();
    await champ.fill(texte);
    if (cheminFichier) await modal.locator('input[type="file"]').first().setInputFiles(cheminFichier).catch((e) => { o.fichier_erreur = e.message; });
    await modal.locator("button.btn-prim", { hasText: "Senden" }).click();
    await wiederholtPruefen(async () => ({ ok: (await c.page.locator(".modal").count()) === 0 }), { timeoutMs: 10000, taktMs: 400 });
    o.modal_fermee = await c.page.locator(".modal").count().then((n) => n === 0);
    await c.page.waitForTimeout(800);
    const pageTexte = (await c.page.locator("body").innerText().catch(() => "")).replace(/\s+/g, " ");
    o.eingereicht_visible = /eingereicht/i.test(pageTexte);
  } catch (e) { o.erreur = e.message; }
  finally { await fermerCompte(c); }
  return o;
}

function trouverLigneGeneriqueSure(page, { nom, typ, texteDate }) {
  const base = page.locator(`[data-anker="teamleiter-antrag-urlaub"][data-typ="${typ}"]`, { hasText: nom });
  return texteDate ? base.filter({ hasText: texteDate }).first() : base.first();
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const resultat = { quand: new Date().toISOString() };
  const dirFichier = dossierPreuve("S050-sonstige");
  const cheminFichier = join(dirFichier, "sonstige-exercice.pdf");
  writeFileSync(cheminFichier, Buffer.from("%PDF-1.4\n% SIM5 chapitre 10 S050 — piece d'exercice, aucune donnee reelle\n%%EOF\n"));

  try {
    // ---- S049 : dépôts pour M02 (cas complet, décidé + vérifié Lohn), M03/M04/M05 (dépôt seul) ----
    resultat.S049 = {};
    resultat.S049.M02 = await s049Depot(browser, { konto: "p-sim5-m02", id: "M02", betrag: 320, anmerkung: "T15 SIM5 25.10 — S049, cas complet (décision + Lohn Abzüge vérifiés)" });
    resultat.S049.M03 = await s049Depot(browser, { konto: "p-sim5-m03", id: "M03", betrag: 150, anmerkung: "T15 SIM5 25.10 — S049" });
    resultat.S049.M04 = await s049Depot(browser, { konto: "p-sim5-m04", id: "M04", betrag: 210, anmerkung: "T15 SIM5 25.10 — S049" });
    resultat.S049.M05 = await s049Depot(browser, { konto: "p-sim5-m05", id: "M05", betrag: 175, anmerkung: "T15 SIM5 25.10 — S049" });

    // ---- Décision Vorschuss M02 (chefin) ----
    {
      const o = {};
      const c = await ouvrirCompte(browser, "p-rolle-chefin", { pfad: "/antr" });
      try {
        await navigieren(c.page, "/antr");
        await c.page.locator('[data-anker="antr"]').first().waitFor({ state: "attached", timeout: 20000 });
        const carte = c.page.locator(".kf-item", { hasText: "Vorschuss" }).filter({ hasText: "Benoit Muster" }).filter({ hasText: "320" }).first();
        o.carte_trouvee = await carte.count().then((n) => n > 0);
        if (o.carte_trouvee) {
          const btn = carte.getByRole("button", { name: /Genehmigen/ });
          o.bouton_genehmigen_present = await btn.count().then((n) => n > 0);
          await btn.click();
          await c.page.waitForTimeout(1200);
          o.toast = await toastDe(c.page);
        }
        await c.page.reload({ waitUntil: "domcontentloaded" });
        await navigieren(c.page, "/antr");
        await c.page.locator('[data-anker="antr"]').first().waitFor({ state: "attached", timeout: 20000 });
        o.texte_apres_reload = await c.page.locator(".kf-item", { hasText: "Vorschuss" }).filter({ hasText: "Benoit Muster" }).filter({ hasText: "320" }).first().innerText().catch(() => null);
      } catch (e) { o.erreur = e.message; }
      finally { await fermerCompte(c); }
      resultat.S049_decision_chefin = o;
    }

    // ---- Vérification Lohn → Abzüge ----
    {
      const o = {};
      const c = await ouvrirCompte(browser, "p-rolle-lohn", { pfad: "/lohnauto" });
      try {
        await navigieren(c.page, "/lohnauto");
        await c.page.getByRole("button", { name: /^Abzüge$/ }).click();
        await c.page.waitForTimeout(800);
        const pageTexte = (await c.page.locator("body").innerText().catch(() => "")).replace(/\s+/g, " ");
        o.benoit_vorschuss_visible = /Benoit Muster/.test(pageTexte) && /320/.test(pageTexte);
        const ligne = c.page.locator('[data-anker^="lohn-abzuege.vorschuss."]', { hasText: "Benoit Muster" }).filter({ hasText: "320" }).first();
        o.ligne_trouvee = await ligne.count().then((n) => n > 0);
        o.ligne_texte = await ligne.innerText().catch(() => null);
      } catch (e) { o.erreur = e.message; }
      finally { await fermerCompte(c); }
      resultat.S049_lohn_abzuege = o;
    }

    // ---- S050 : Gespräch (M01) + Sonstiger Antrag avec pièce (M01), décidés ; dépôt seul M02/M04/M05 ----
    resultat.S050 = {};
    resultat.S050.M01_gespraech = await s050Depot(browser, { konto: "p-sim5-m01", id: "M01", typ: "gespraech", texte: "T15 SIM5 25.10 — S050, demande d'entretien, cas complet (décision testée)" });
    resultat.S050.M01_sonstige = await s050Depot(browser, { konto: "p-sim5-m01", id: "M01", typ: "sonstige", texte: "T15 SIM5 25.10 — S050, vêtement de travail manquant (exercice)", cheminFichier });
    resultat.S050.M02_sonstige = await s050Depot(browser, { konto: "p-sim5-m02", id: "M02", typ: "sonstige", texte: "T15 SIM5 25.10 — S050" });
    resultat.S050.M04_gespraech = await s050Depot(browser, { konto: "p-sim5-m04", id: "M04", typ: "gespraech", texte: "T15 SIM5 25.10 — S050" });
    resultat.S050.M05_sonstige = await s050Depot(browser, { konto: "p-sim5-m05", id: "M05", typ: "sonstige", texte: "T15 SIM5 25.10 — S050" });

    // ---- Décision Gespräch + Sonstige (Alice/M01), chefin ----
    {
      const o = {};
      const c = await ouvrirCompte(browser, "p-rolle-chefin", { pfad: "/antr" });
      try {
        await navigieren(c.page, "/antr");
        await c.page.locator('[data-anker="antr"]').first().waitFor({ state: "attached", timeout: 20000 });
        const ligneGespraech = trouverLigneGeneriqueSure(c.page, { nom: "Alice Muster", typ: "gespraech", texteDate: null });
        o.gespraech_ligne_trouvee = await ligneGespraech.count().then((n) => n > 0);
        if (o.gespraech_ligne_trouvee) {
          const btn = ligneGespraech.getByRole("button", { name: /^Genehmigen$/ });
          if (await btn.count()) { await btn.click(); await c.page.waitForTimeout(1200); o.gespraech_toast = await toastDe(c.page); }
        }
        const ligneSonstige = trouverLigneGeneriqueSure(c.page, { nom: "Alice Muster", typ: "sonstige", texteDate: null });
        o.sonstige_ligne_trouvee = await ligneSonstige.count().then((n) => n > 0);
        if (o.sonstige_ligne_trouvee) {
          // Pièce jointe : verrou à ouvrir avant décision, même mécanisme que S042.
          const btnDoc = ligneSonstige.locator("button.linkbtn", { hasText: "Hochgeladenes Dokument" });
          o.piece_jointe_presente = await btnDoc.count().then((n) => n > 0);
          if (o.piece_jointe_presente) { await btnDoc.click().catch(() => {}); await c.page.waitForTimeout(400); }
          const btn = ligneSonstige.getByRole("button", { name: /^Genehmigen$/ });
          if (await btn.count()) { await btn.click(); await c.page.waitForTimeout(1200); o.sonstige_toast = await toastDe(c.page); }
        }
        await c.page.reload({ waitUntil: "domcontentloaded" });
        await navigieren(c.page, "/antr");
        await c.page.locator('[data-anker="antr"]').first().waitFor({ state: "attached", timeout: 20000 });
        o.gespraech_statut_apres_reload = await trouverLigneGeneriqueSure(c.page, { nom: "Alice Muster", typ: "gespraech", texteDate: null }).innerText().catch(() => null);
        o.sonstige_statut_apres_reload = await trouverLigneGeneriqueSure(c.page, { nom: "Alice Muster", typ: "sonstige", texteDate: null }).innerText().catch(() => null);
      } catch (e) { o.erreur = e.message; }
      finally { await fermerCompte(c); }
      resultat.S050_decision_chefin = o;
    }
  } finally {
    await browser.close().catch(() => {});
  }

  const dirJ = dossierPreuve("chap10-journal");
  const pfad = join(dirJ, `S049-S050-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(resultat, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(resultat, null, 2));
}
main().catch((e) => { console.error("t15-chap10-s049-s050 : ECHEC FATAL", e); process.exit(2); });
