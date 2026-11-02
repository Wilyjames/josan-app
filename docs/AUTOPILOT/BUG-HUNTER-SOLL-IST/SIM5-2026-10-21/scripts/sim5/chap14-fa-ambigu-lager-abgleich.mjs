// ============================================================
//  SIM5-2026-10-21 · TRAIN MATERIAL · Retry ISOLÉ, LECTURE SEULE, de la
//  ligne « FA » ambiguë dans Lager-Abgleich (clause 555).
//
//  Contexte : les semis A/B/C (dont « Mo FA 2 » sur Musterstadt C, nom
//  AMBIGU — 3 candidats réels : FA Normal / FA Magnet / FA Weiche) sont
//  DÉJÀ POSÉS (commit fa6cbe2c2). La passe précédente de lecture du
//  Lager-Abgleich sur cette ligne précise n'avait pas pu conclure
//  (environnement trop chargé). Ce script ne POSE RIEN : il relit
//  seulement l'état déjà en base, sans toucher à aucun sujet nommé
//  (aucune donnée personne ici — seulement Baustelle/article).
//
//  Attendu (règle « un seul article ou rien ») : la position « FA » (2,
//  Mo, Musterstadt C) doit rester NON rattachée à un article unique —
//  soit elle apparaît dans la section « sans article » (ohne-artikel),
//  soit elle n'apparaît dans AUCUNE ligne « zeile » résolue (FA Normal,
//  FA Magnet, FA Weiche). Si elle apparaît rattachée à une seule de ces
//  trois lignes, c'est une SURPRISE à documenter, pas un blanc automatique.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const BUILD_ATTENDU = "index-6_SYAMZ3.js"; // cc61e6dc6, POSE FAITE train 2 (staging+prod), 23.10 02h18 UTC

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
  const texte = (await opt.innerText()).trim();
  await opt.click();
  await page.waitForTimeout(400);
  return texte;
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const R = { quand: new Date().toISOString(), portee: "lecture seule, aucune écriture, aucun sujet nommé" };
  const c = await ouvrirCompte(browser, "p-rolle-material", { pfad: "/material" });
  try {
    R.navigation = await navigieren(c.page, "/material");
    R.charge_dans_les_15s = await attendreChargement(c.page, { maxSecondes: 15 });
    if (!R.charge_dans_les_15s) { R.arret = "BLOCKED_ENV : écran bloqué sur « wird geladen » après 15s — créneau rendu sans lecture."; throw new Error(R.arret); }

    R.build_servi = await lireBuild(c.page);
    if (R.build_servi !== BUILD_ATTENDU) {
      R.arret = `BLOCKED_ENV : build_servi « ${R.build_servi} » ≠ attendu « ${BUILD_ATTENDU} » — créneau rendu sans lecture.`;
      throw new Error(R.arret);
    }

    await c.page.locator('[data-anker="mat-volet-woche"]').click();
    await c.page.waitForTimeout(1000);
    R.semaine_choisie = await selectionnerSemaine(c.page, { kwTexte: "KW 45" });

    await c.page.locator('[data-anker="mat-volet-abgleich"]').click();
    await c.page.waitForTimeout(1200);
    const dirAb = dossierPreuve("chap14-fa-ambigu-lager-abgleich");
    await c.page.screenshot({ path: join(dirAb, "vue-ensemble.png"), fullPage: true }).catch(() => {});

    // Les trois candidats réels : vérifier qu'aucun n'a absorbé la ligne ambiguë.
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

    // Section « sans article » : la ligne FA (Musterstadt C, Mo, 2) doit y figurer.
    const sansArticle = c.page.locator('[data-anker="mat.abgleich.ohne-artikel"]');
    R.sans_article = {
      total: await sansArticle.locator(".kf-item").count().catch(() => 0),
      contenu: await sansArticle.locator(".kf-item").allInnerTexts().catch(() => []),
    };
    await sansArticle.screenshot({ path: join(dirAb, "sans-article.png") }).catch(() => {});

    // Section « noms à unifier » : la ligne FA ambiguë pourrait apparaître
    // ici comme suggestion de rapprochement fuzzy, sans y être rattachée.
    const namensGroupes = c.page.locator('[data-anker="mat.abgleich.namensgruppe"]');
    R.unification = {
      total: await namensGroupes.count().catch(() => 0),
      contenu: await namensGroupes.allInnerTexts().catch(() => []),
    };
    await c.page.locator('[data-anker="mat.abgleich.namen"]').screenshot({ path: join(dirAb, "unification.png") }).catch(() => {});

    const faVisibleQuelquePart =
      R.sans_article.contenu.some((t) => /Musterstadt C/i.test(t) && /\bFA\b/.test(t) && !/FA Normal|FA Magnet|FA Weiche/.test(t)) ||
      R.unification.contenu.some((t) => /Musterstadt C/i.test(t) && /\bFA\b/.test(t));

    R.verdict = {
      fa_non_rattachee_a_un_candidat_unique: !Object.values(R.lignes_candidates).some((e) => e.contient_musterstadt_c),
      fa_visible_quelque_part: faVisibleQuelquePart,
      note: "Règle 'un seul article ou rien' respectée si fa_non_rattachee_a_un_candidat_unique=true. fa_visible_quelque_part confirme positivement où la ligne est allée (sans-article OU suggestion d'unification) ; si fa_non_rattachee=true mais fa_visible_quelque_part=false, documenter comme SURPRISE (position invisible dans les trois sections de Lager-Abgleich) avant tout blanc — vérifier manuellement via capture vue-ensemble.png.",
    };

    R.ok = true;
  } catch (e) {
    R.erreur_fatale = e.message; R.stack = e.stack;
  } finally {
    await fermerCompte(c).catch(() => {});
  }
  await browser.close().catch(() => {});
  const dirJ = dossierPreuve("chap14-fa-ambigu-lager-abgleich");
  mkdirSync(dirJ, { recursive: true });
  const pfad = join(dirJ, `RESULTATS-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(R, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(R, null, 2));
}
main().catch((e) => { console.error("chap14-fa-ambigu-lager-abgleich : ECHEC FATAL", e); process.exit(2); });
