// ============================================================
//  S1-bureau (reprise 22.10, apres-midi) · CONTRE-VERIFICATION de
//  BLANC-S1-chap3-005 — S013 (Dokument hinzufuegen, Alice Muster) rejoue
//  avec CAPTURE COMPLETE : console du navigateur (y compris pageerror),
//  TOUTES les requetes reseau (pas seulement app_state), et l'etat exact du
//  bouton Speichern juste avant le clic. Objectif : distinguer harnais vs
//  app, comme BLANC-S1-chap3-005#ferme_quand le demande.
// ============================================================
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, waehlen, wiederholtPruefen } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const DIR = dossierPreuve("BLANC-S1-chap3-005-contre-verif");

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch({ headless: true, executablePath });
  const resultat = { quand: new Date().toISOString() };
  const consoleMsgs = [];
  const pageErrors = [];
  const toutesRequetes = [];
  const c = await ouvrirCompte(browser, "p-rolle-verwaltung", { pfad: "/dokumente" });
  const page = c.page;
  page.on("console", (m) => consoleMsgs.push({ type: m.type(), texte: m.text() }));
  page.on("pageerror", (e) => pageErrors.push(String(e && e.message || e)));
  page.on("requestfinished", async (req) => {
    try {
      const resp = await req.response();
      toutesRequetes.push({ methode: req.method(), url: req.url(), statut: resp ? resp.status() : null });
    } catch { /* ignore */ }
  });
  page.on("requestfailed", (req) => {
    toutesRequetes.push({ methode: req.method(), url: req.url(), statut: "ECHEC", raison: req.failure() && req.failure().errorText });
  });

  try {
    resultat.build_servi = await page.evaluate(() => {
      const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.getAttribute("src"));
      const i = s.find((x) => /index-.*\.js/.test(x || ""));
      return i ? i.replace(/^.*\//, "") : null;
    }).catch(() => null);

    await navigieren(page, "/dokumente");
    await wiederholtPruefen(async () => ({ ok: (await page.locator('table.tbl.vw-tbl tbody tr[data-verwaltung-key]').count()) > 0 }), { timeoutMs: 45000, taktMs: 1000 });

    const sel = await waehlen(page, "verwaltung.ma-wahl", "Alice Muster", { timeoutMs: 10000 });
    resultat.selection_ma = sel;
    await page.waitForTimeout(800);

    const kasten = page.locator('[data-anker="verwaltung.unterlagenkasten"]');
    const btnNeu = kasten.locator('[data-anker="verwaltung.dokument-neu"]');
    resultat.bouton_neu_visible = await btnNeu.count().then((n) => n > 0);
    await btnNeu.click();
    await page.waitForTimeout(400);

    const form = page.locator('[data-anker="verwaltung.dokument-form"]');
    await form.locator(".jw-knopf").first().click();
    await page.waitForTimeout(300);
    const optType = page.locator('[role="option"]', { hasText: "Prüfungsschein 150 SA Sakra" }).first();
    resultat.option_type_trouvee = await optType.count().then((n) => n > 0);
    await optType.click();
    await page.waitForTimeout(200);

    // L'etat REEL du champ typId AVANT le clic Speichern, lu DANS LE DOM
    // (le libelle du bouton JosanWahl), pas suppose.
    resultat.libelle_type_affiche_avant_save = await form.locator(".jw-knopf .jw-wert").first().innerText().catch(() => null);

    await form.locator('input[type="date"]').nth(0).fill("2026-09-21");
    await form.locator('input[type="date"]').nth(1).fill("2027-11-02");
    await form.locator("textarea").fill("SIM5 S1-bureau contre-verif BLANC-S1-chap3-005");

    const btnSave = form.locator('[data-anker="verwaltung.dokument-speichern"]');
    resultat.bouton_save_disabled_avant_clic = await btnSave.getAttribute("disabled");
    resultat.bouton_save_visible_avant_clic = await btnSave.count().then((n) => n > 0);
    await page.screenshot({ path: join(DIR, "avant-clic.png") }).catch(() => {});

    const indexConsoleAvant = consoleMsgs.length;
    const indexReqAvant = toutesRequetes.length;
    const indexErrAvant = pageErrors.length;

    await btnSave.click();
    await page.waitForTimeout(3000);

    resultat.bouton_save_disabled_juste_apres_clic = await btnSave.getAttribute("disabled").catch(() => "element-disparu");
    resultat.console_pendant_et_apres_clic = consoleMsgs.slice(indexConsoleAvant);
    resultat.pageerrors_pendant_et_apres_clic = pageErrors.slice(indexErrAvant);
    resultat.requetes_pendant_et_apres_clic = toutesRequetes.slice(indexReqAvant);
    resultat.toast_present = await page.locator('[data-testid="toast"]').count().then((n) => n > 0);
    resultat.form_encore_ouvert_apres_clic = await page.locator('[data-anker="verwaltung.dokument-form"]').count().then((n) => n > 0);
    const ligne = kasten.locator('[data-anker="verwaltung.dokument"]', { hasText: "Prüfungsschein 150 SA Sakra" }).first();
    resultat.ligne_creee_visible = await ligne.count().then((n) => n > 0);

    await page.screenshot({ path: join(DIR, "apres-clic.png") }).catch(() => {});
  } catch (e) {
    resultat.erreur_fatale = String(e && e.message || e);
  } finally {
    await fermerCompte(c);
    await browser.close().catch(() => {});
  }

  mkdirSync(DIR, { recursive: true });
  const fichier = join(DIR, "mesure.json");
  writeFileSync(fichier, JSON.stringify(resultat, null, 2) + "\n");
  console.log("ECRIT:", fichier);
  console.log(JSON.stringify(resultat, null, 2));
  process.exit(resultat.erreur_fatale ? 1 : 0);
}
main();
