// ============================================================
//  SIM5-2026-10-21 · S008.P03 — variante datee (V-RATE) : Grundlohn de M01
//  (Alice Muster) 20 -> 22 EUR, effectif au 2026-11-04. Ecran "Konditionen
//  mit Gultig-ab" (src/modules/lohn/components/KonditionenGueltigAb.jsx),
//  ancres reelles kondition.* (data-anker).
// ============================================================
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
    c = await ouvrirCompte(browser, "p-rolle-lohn", { pfad: "/lohnauto" });
    await navigieren(c.page, "/lohnauto").catch(() => {});
    await c.page.waitForTimeout(1200);
    // L'onglet "Konditionen" vit dans le Lohn (automatisch) — vu au relevé
    // texte precedent : "... Nachweis Büro Abzüge Klärung Konditionen".
    const ongletKondition = c.page.getByText("Konditionen", { exact: true }).first();
    r.onglet_trouve = await ongletKondition.count().catch(() => 0);
    if (r.onglet_trouve) {
      await ongletKondition.click();
      await c.page.waitForTimeout(1000);
    }
    const schirm = c.page.locator('[data-anker="kondition.schirm"]');
    r.schirm_pose = await schirm.count().then((n) => n > 0).catch(() => false);
    if (!r.schirm_pose) {
      // Repli : peut-être un chemin dedie existe deja (adresse "kondition" ?)
      r.repli_tente = true;
    } else {
      const dir = dossierPreuve("S008-P03-konditionen");
      await schirm.screenshot({ path: join(dir, "ecran-avant.png") }).catch(() => {});

      // "Stand am" AVANT la date d'effet : lire le taux actuel pour Alice/150 SA.
      const maSelect = c.page.locator('[data-anker="kondition.mitarbeiter"]');
      await maSelect.selectOption({ label: "Alice Muster" }).catch(async () => {
        // JosanWahl peut être un faux-select (bouton + listbox) : repli waehlen().
        const { waehlen } = await import("../../../../../../scripts/v10/lauf4/ecran/seite.mjs");
        await waehlen(c.page, "kondition.mitarbeiter", "Alice Muster").catch(() => {});
      });
      await c.page.waitForTimeout(500);

      const probeAvant = await c.page.locator('[data-anker="kondition.probe"]').innerText({ timeout: 4000 }).catch(() => null);
      r.probe_avant_remplissage = probeAvant;

      // Remplir le brouillon : Art = grundlohn (deja la valeur par defaut),
      // Betrag = 22, Gultig ab = 2026-11-04, Notiz = motif.
      const champBetrag = c.page.locator('[data-anker="kondition.betrag"] input, input[data-anker="kondition.betrag"]').first();
      const betragExiste = await champBetrag.count();
      r.champ_betrag_trouve = betragExiste;
      if (betragExiste) {
        await champBetrag.click();
        await champBetrag.fill("22");
        await champBetrag.press("Tab");
      }
      const champDate = c.page.locator('[data-anker="kondition.gueltig-ab"] input, input[data-anker="kondition.gueltig-ab"]').first();
      r.champ_date_trouve = await champDate.count();
      if (r.champ_date_trouve) {
        await champDate.fill("2026-11-04");
        await champDate.press("Tab");
      }
      const champNotiz = c.page.locator('[data-anker="kondition.notiz"] input, input[data-anker="kondition.notiz"], [data-anker="kondition.notiz"] textarea').first();
      if (await champNotiz.count()) {
        await champNotiz.fill("SIM5 S008.P03 (V-RATE) : Grundlohn 20->22 EUR au 04.11.2026, fixture 03-FIXTURE-5-MA.json");
        await champNotiz.press("Tab");
      }
      await c.page.waitForTimeout(500);

      const probeApresRemplissage = await c.page.locator('[data-anker="kondition.probe"]').innerText({ timeout: 4000 }).catch(() => null);
      r.probe_apres_remplissage_avant_sauvegarde = probeApresRemplissage;
      await schirm.screenshot({ path: join(dir, "brouillon-rempli.png") }).catch(() => {});

      const boutonSpeichern = c.page.locator('[data-anker="kondition.speichern"]');
      r.bouton_desactive = await boutonSpeichern.isDisabled().catch(() => null);
      r.bouton_title = await boutonSpeichern.getAttribute("title").catch(() => null);

      if (r.bouton_desactive === false) {
        await boutonSpeichern.click();
        await c.page.waitForTimeout(1500);
        r.ecriture_tentee = true;
      } else {
        r.ecriture_tentee = false;
      }
      await schirm.screenshot({ path: join(dir, "apres-tentative.png") }).catch(() => {});

      // Relecture apres rechargement complet.
      await c.page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
      await navigieren(c.page, "/lohnauto").catch(() => {});
      await c.page.waitForTimeout(1200);
      const ongletKondition2 = c.page.getByText("Konditionen", { exact: true }).first();
      if (await ongletKondition2.count()) { await ongletKondition2.click(); await c.page.waitForTimeout(1000); }
      const schirm2 = c.page.locator('[data-anker="kondition.schirm"]');
      r.schirm_pose_apres_reload = await schirm2.count().then((n) => n > 0).catch(() => false);
      if (r.schirm_pose_apres_reload) {
        const series = await c.page.locator('[data-anker="kondition.serie"]').allInnerTexts().catch(() => []);
        r.series_apres_reload = series;
        await schirm2.screenshot({ path: join(dir, "apres-reload.png") }).catch(() => {});
      }
    }
  } catch (e) {
    r.erreur = e.message;
  } finally {
    if (c) await fermerCompte(c).catch(() => {});
  }
  await browser.close().catch(() => {});
  const dirJ = dossierPreuve("chap2-s008-p03-journal");
  mkdirSync(dirJ, { recursive: true });
  const pfad = join(dirJ, `RESULTATS-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log(JSON.stringify(r, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
