// ============================================================
//  T15 · CHAPITRE 10 · Reprise après diagnostic :
//   (a) S049 — le champ Betrag de l'espace Vorschuss n'est plus
//       `input[type="number"]` depuis le déploiement constaté en cours de
//       session (index-C6paDQ0l.js → index-CYE75cJk.js) : il n'a PAS de
//       type explicite (résolu « text » par le DOM, invisible à un
//       sélecteur CSS `[type="…"]`) — ciblé ici par son placeholder
//       (« z. B. 300 »), plus robuste. Aucune entrée n'avait été créée par
//       les deux essais précédents (le remplissage échouait AVANT Senden).
//   (b) S050 — la décision du Sonstiger Antrag d'Alice avait échoué sur un
//       mauvais texte de bouton attendu (« Hochgeladenes Dokument », qui
//       n'existe que dans l'AUTRE module, Tausch/Vorschuss) : le bon texte,
//       lu dans App.jsx:13616, est « 📎 Dokument herunterladen » pour tout
//       type non-krank.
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

async function s049Depot(browser, { konto, id, betrag, anmerkung }) {
  const o = { id };
  const c = await ouvrirCompte(browser, konto, { pfad: "/ma/antr" });
  try {
    o.build_servi = await lireBuild(c.page);
    await wiederholtPruefen(async () => ({ ok: (await c.page.locator(".antr-vorschuss").count()) > 0 }), { timeoutMs: 20000, taktMs: 600 });
    await c.page.locator(".antr-vorschuss").click();
    await c.page.waitForTimeout(600);
    const champBetrag = c.page.getByPlaceholder("z. B. 300");
    o.champ_betrag_present = await champBetrag.count().then((n) => n > 0);
    await champBetrag.fill(String(betrag));
    const champGrund = c.page.locator("textarea").first();
    if (await champGrund.count()) await champGrund.fill(anmerkung).catch(() => {});
    const btnSenden = c.page.getByRole("button", { name: /Antrag senden/ }).first();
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

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const resultat = { quand: new Date().toISOString() };

  try {
    resultat.S049 = {};
    resultat.S049.M02 = await s049Depot(browser, { konto: "p-sim5-m02", id: "M02", betrag: 320, anmerkung: "T15 SIM5 25.10 — S049, cas complet (décision + Lohn Abzüge vérifiés)" });
    resultat.S049.M03 = await s049Depot(browser, { konto: "p-sim5-m03", id: "M03", betrag: 150, anmerkung: "T15 SIM5 25.10 — S049" });
    resultat.S049.M04 = await s049Depot(browser, { konto: "p-sim5-m04", id: "M04", betrag: 210, anmerkung: "T15 SIM5 25.10 — S049" });
    resultat.S049.M05 = await s049Depot(browser, { konto: "p-sim5-m05", id: "M05", betrag: 175, anmerkung: "T15 SIM5 25.10 — S049" });

    {
      const o = {};
      const c = await ouvrirCompte(browser, "p-rolle-chefin", { pfad: "/antr" });
      try {
        await navigieren(c.page, "/antr");
        await c.page.locator('[data-anker="antr"]').first().waitFor({ state: "attached", timeout: 20000 });
        const carte = c.page.locator(".kf-item", { hasText: "Vorschuss" }).filter({ hasText: "Benoit Muster" }).filter({ hasText: "320" }).first();
        o.carte_trouvee = await carte.count().then((n) => n > 0);
        o.nb_cartes_vorschuss_benoit_320 = await c.page.locator(".kf-item", { hasText: "Vorschuss" }).filter({ hasText: "Benoit Muster" }).filter({ hasText: "320" }).count();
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

        // ---- Reprise (b) : décision du Sonstiger Antrag d'Alice, même page ----
        const ligneSonstige = c.page.locator('[data-anker="teamleiter-antrag-urlaub"][data-typ="sonstige"]', { hasText: "Alice Muster" }).first();
        o.sonstige_ligne_trouvee = await ligneSonstige.count().then((n) => n > 0);
        if (o.sonstige_ligne_trouvee) {
          const btnDoc = ligneSonstige.locator("button.linkbtn", { hasText: "Dokument herunterladen" });
          o.piece_jointe_presente = await btnDoc.count().then((n) => n > 0);
          if (o.piece_jointe_presente) { await btnDoc.click().catch(() => {}); await c.page.waitForTimeout(400); }
          const btnG = ligneSonstige.getByRole("button", { name: /^Genehmigen$/ });
          o.sonstige_verrou_avant = await btnG.isDisabled().catch((e) => "ERR:" + e.message);
          if (await btnG.count()) { await btnG.click(); await c.page.waitForTimeout(1200); o.sonstige_toast = await toastDe(c.page); }
        }
      } catch (e) { o.erreur = e.message; }
      finally { await fermerCompte(c); }
      resultat.S049_decision_chefin_et_S050_sonstige = o;
    }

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
  } finally {
    await browser.close().catch(() => {});
  }

  const dirJ = dossierPreuve("chap10-journal");
  const pfad = join(dirJ, `S049-retry-S050-fix-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(resultat, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(resultat, null, 2));
}
main().catch((e) => { console.error("t15-chap10-s049-retry-s050-fix : ECHEC FATAL", e); process.exit(2); });
