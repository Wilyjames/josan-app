// ============================================================
//  SIM5-2026-10-21 · TRAIN MATERIAL · Pose de la SEULE position « FA »
//  ambiguë manquante (Mo, 2, Musterstadt C) + relecture immédiate de
//  Lager-Abgleich (clause 555).
//
//  Diagnostic préalable (ce créneau, lecture seule) : la position FA
//  ambiguë n'existe PAS dans le Wochenplan KW45 de Musterstadt C (un
//  seul position présente : Erdungsgarnitur, Fr). Les autres positions
//  A/B/C (FA Normal ×2, ATWS Zollner Tandem) SONT posées (fa6cbe2c2) —
//  seule celle-ci manque, cohérent avec le candidat « conflit d'écriture
//  concurrente » noté précédemment dans etat/TRAIN-material.json.
//
//  Écriture : Baustelle/article UNIQUEMENT (aucun sujet nommé) — §0bis
//  ne s'applique pas ici.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

const BUILD_ATTENDU = "index-6_SYAMZ3.js"; // cc61e6dc6, POSE FAITE train 2 (staging+prod), 23.10 02h18 UTC
const BAUSTELLE = "Musterstadt C - évolution de commande";

function lireBuild(page) {
  return page.evaluate(() => {
    const scripts = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src"));
    const idx = scripts.find((s) => /index-.*\.js/.test(s || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}

async function attendreChargement(page, { maxSecondes = 15 } = {}) {
  for (let i = 0; i < maxSecondes; i++) {
    await page.waitForTimeout(1000);
    const texte = await page.locator("body").innerText().then((t) => t.slice(0, 150)).catch(() => "");
    if (!/wird geladen/i.test(texte)) return true;
  }
  return false;
}

async function selectionnerSemaine(page, { kwTexte }) {
  const wrapper = page.locator(".wp");
  const knopf = wrapper.locator(".jw-knopf").first();
  await knopf.click();
  await page.waitForTimeout(250);
  const opt = page.locator('[role="listbox"] [role="option"]', { hasText: kwTexte }).first();
  await opt.waitFor({ state: "visible", timeout: 5000 });
  await opt.click();
  await page.waitForTimeout(400);
}

async function poserTag(page, cellLocator, dayIndexText) {
  const knopf = cellLocator.locator(".jw-knopf").first();
  await knopf.click();
  await page.waitForTimeout(200);
  const opt = page.locator('[role="listbox"] [role="option"]', { hasText: dayIndexText }).first();
  await opt.waitFor({ state: "visible", timeout: 4000 });
  await opt.click();
  await page.waitForTimeout(150);
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const R = { quand: new Date().toISOString(), portee: "écriture Baustelle/article seulement, aucun sujet nommé" };
  const c = await ouvrirCompte(browser, "p-rolle-material", { pfad: "/material" });
  const ecritures = [];
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
  try {
    await navigieren(c.page, "/material");
    R.charge_dans_les_15s = await attendreChargement(c.page, { maxSecondes: 15 });
    if (!R.charge_dans_les_15s) { R.arret = "BLOCKED_ENV : écran bloqué."; throw new Error(R.arret); }
    R.build_servi = await lireBuild(c.page);
    if (R.build_servi !== BUILD_ATTENDU) { R.arret = `build_servi « ${R.build_servi} » ≠ attendu — ARRET.`; throw new Error(R.arret); }

    await c.page.locator('[data-anker="mat-volet-woche"]').click();
    await c.page.waitForTimeout(1000);
    await selectionnerSemaine(c.page, { kwTexte: "KW 45" });

    const bloc = c.page.locator('[data-anker="mat.baustelle"]', { hasText: BAUSTELLE }).first();
    await bloc.scrollIntoViewIfNeeded();
    R.positions_avant = await bloc.locator('[data-anker="mat.position"]').allInnerTexts().catch(() => []);

    await bloc.locator('[data-anker="mat.position-neu"]').click();
    await c.page.waitForTimeout(400);
    const derniere = bloc.locator('[data-anker="mat.position"]').last();
    await poserTag(c.page, derniere.locator("td").nth(0), "Mo");
    await derniere.locator("td").nth(1).locator("input").fill("FA");
    await c.page.waitForTimeout(150);
    await derniere.locator("td").nth(2).locator("input").fill("2");
    await c.page.waitForTimeout(600);

    const dir = dossierPreuve("chap14-fa-ambigu-pose-et-verif");
    await bloc.screenshot({ path: join(dir, "apres-pose-avant-reload.png") }).catch(() => {});

    await c.page.waitForTimeout(1500);
    await c.page.reload({ waitUntil: "domcontentloaded" });
    await navigieren(c.page, "/material");
    await c.page.locator('[data-anker="mat-volet-woche"]').click();
    await c.page.waitForTimeout(1000);
    await selectionnerSemaine(c.page, { kwTexte: "KW 45" });
    const bloc2 = c.page.locator('[data-anker="mat.baustelle"]', { hasText: BAUSTELLE }).first();
    R.positions_apres_reload = await bloc2.locator('[data-anker="mat.position"]').allInnerTexts().catch(() => []);
    R.pose_persistee = R.positions_apres_reload.length > R.positions_avant.length;
    await bloc2.screenshot({ path: join(dir, "apres-reload.png") }).catch(() => {});

    // Lager-Abgleich, relecture immédiate des 3 sections.
    await c.page.locator('[data-anker="mat-volet-abgleich"]').click();
    await c.page.waitForTimeout(1200);
    await c.page.screenshot({ path: join(dir, "abgleich-vue-ensemble.png"), fullPage: true }).catch(() => {});

    R.lignes_candidates = {};
    for (const nom of ["FA Normal", "FA Magnet", "FA Weiche"]) {
      const ligne = c.page.locator('[data-anker="mat.abgleich.zeile"]', { hasText: nom }).first();
      const n = await ligne.count().catch(() => 0);
      const entree = { trouvee: n > 0 };
      if (n > 0) {
        await ligne.locator("summary").click().catch(() => {});
        await c.page.waitForTimeout(300);
        entree.lignes_baustellen = await ligne.locator("table tbody tr").allInnerTexts().catch(() => []);
        entree.contient_musterstadt_c = entree.lignes_baustellen.some((t) => /Musterstadt C/i.test(t));
      }
      R.lignes_candidates[nom] = entree;
    }
    const sansArticle = c.page.locator('[data-anker="mat.abgleich.ohne-artikel"]');
    R.sans_article = { contenu: await sansArticle.locator(".kf-item").allInnerTexts().catch(() => []) };
    const namensGroupes = c.page.locator('[data-anker="mat.abgleich.namensgruppe"]');
    R.unification = { contenu: await namensGroupes.allInnerTexts().catch(() => []) };

    R.verdict = {
      fa_non_rattachee_a_un_candidat_unique: !Object.values(R.lignes_candidates).some((e) => e.contient_musterstadt_c),
      fa_visible_sans_article: R.sans_article.contenu.some((t) => /Musterstadt C/i.test(t)),
      fa_visible_unification: R.unification.contenu.some((t) => /Musterstadt C/i.test(t)),
    };

    R.ecritures = ecritures;
    R.ok = true;
  } catch (e) {
    R.erreur_fatale = e.message; R.stack = e.stack;
  } finally {
    off();
    await fermerCompte(c).catch(() => {});
  }
  await browser.close().catch(() => {});
  const dirJ = dossierPreuve("chap14-fa-ambigu-pose-et-verif");
  mkdirSync(dirJ, { recursive: true });
  const pfad = join(dirJ, `RESULTATS-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(R, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(R, null, 2));
}
main().catch((e) => { console.error("chap14-fa-ambigu-pose-et-verif : ECHEC FATAL", e); process.exit(2); });
