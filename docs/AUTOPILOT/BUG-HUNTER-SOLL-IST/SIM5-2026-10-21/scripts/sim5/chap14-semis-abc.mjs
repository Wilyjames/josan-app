// ============================================================
//  SIM5-2026-10-21 · TRAIN MATERIAL · SEMIS sur A/B/C REELLES (KW45) +
//  mise a l'epreuve ciblee de la clause 555 (Lager-Abgleich).
//
//  Compte joué : p-rolle-material (le seul prêté à ce train).
//  ⚠ LOT 555 attendu en ligne (index-DDW1eYaE.js, f7c4044bd) — vérifié
//  avant toute écriture (lireBuild), sinon ARRET (chapitre à rejouer).
//
//  Gabarits DISTINCTS, articles REELS de l'inventaire (resolution directe,
//  utile aux trains Statistik/Lohn/LN) :
//    A « Musterstadt A - déroulement nominal » :
//      Mo « FA Normal » 4 ; Di « FA Normal » 6  (meme article, 2 jours,
//      quantités différentes → Vorhaltung = le plus gros jour = 6, pas 10)
//    B « Musterstadt B - imprévus » :
//      Mi « FA Normal » 2  (ARTICLE PARTAGÉ avec A, quantité différente)
//      Do « ATWS Zollner Tandem » 1  (volontairement PLUS LONG que l'article
//      réel « ATWS Zollner » → attendu : NICHT IM LAGERBESTAND, comportement
//      voulu depuis le correctif 8a20bc4e8, PAS un écart)
//    C « Musterstadt C - évolution de commande » :
//      Fr « Erdungsgarnitur » 3  (article réel, stock 0 → engpass réel)
//      Mo « FA » 2  (nom AMBIGU — 3 candidats réels : Normal/Magnet/Weiche
//      → attendu : reste NON rattaché, « un seul article ou rien »)
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser, schreibungenAbwarten } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

const BUILD_ATTENDU = "index-Bm9QYjqY.js"; // 9fc703d83, pose du soir 22.10 22h10 (fanout) — mis à jour, pas encore joué

const BAUSTELLEN = {
  A: "Musterstadt A - déroulement nominal",
  B: "Musterstadt B - imprévus",
  C: "Musterstadt C - évolution de commande",
};

// { baustelle, tag(0=Mo..4=Fr), name, menge }
const SEMIS = [
  { b: "A", tag: 0, name: "FA Normal", menge: "4" },
  { b: "A", tag: 1, name: "FA Normal", menge: "6" },
  { b: "B", tag: 2, name: "FA Normal", menge: "2" },
  { b: "B", tag: 3, name: "ATWS Zollner Tandem", menge: "1" },
  { b: "C", tag: 4, name: "Erdungsgarnitur", menge: "3" },
  { b: "C", tag: 0, name: "FA", menge: "2" },
];

function lireBuild(page) {
  return page.evaluate(() => {
    const scripts = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src"));
    const idx = scripts.find((s) => /index-.*\.js/.test(s || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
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

async function blocBaustelle(page, titre) {
  return page.locator('[data-anker="mat.baustelle"]', { hasText: titre }).first();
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
  const R = { quand: new Date().toISOString() };
  const c = await ouvrirCompte(browser, "p-rolle-material", { pfad: "/material" });
  const ecritures = [];
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
  const DAYS_S = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
  try {
    R.build_servi = await lireBuild(c.page);
    if (R.build_servi !== BUILD_ATTENDU) {
      R.arret = `build_servi observé « ${R.build_servi} » ≠ attendu « ${BUILD_ATTENDU} » (lot 555) — ARRET, pas d'écriture tant que le build n'est pas confirmé.`;
      throw new Error(R.arret);
    }
    R.navigation = await navigieren(c.page, "/material");
    await c.page.locator('[data-anker="mat-volet-woche"]').click();
    await c.page.waitForTimeout(1000);
    R.semaine_choisie = await selectionnerSemaine(c.page, { kwTexte: "KW 45" });

    R.poses = [];
    for (const s of SEMIS) {
      const titre = BAUSTELLEN[s.b];
      const res = { ...s, baustelle_titre: titre };
      try {
        const bloc = await blocBaustelle(c.page, titre);
        await bloc.scrollIntoViewIfNeeded();
        await bloc.locator('[data-anker="mat.position-neu"]').click();
        await c.page.waitForTimeout(400);
        const lignes = bloc.locator('[data-anker="mat.position"]');
        const derniere = lignes.last();
        // Tag (jour) — JosanWahl dans la 1ère cellule.
        await poserTag(c.page, derniere.locator("td").nth(0), DAYS_S[s.tag]);
        // Material (StabilesFeld, 2e cellule).
        await derniere.locator("td").nth(1).locator("input").fill(s.name);
        await c.page.waitForTimeout(150);
        // Menge (StabilesFeld, 3e cellule).
        await derniere.locator("td").nth(2).locator("input").fill(s.menge);
        await c.page.waitForTimeout(600);
        res.ligne_ajoutee = true;
      } catch (e) {
        res.erreur = e.message;
      }
      R.poses.push(res);
    }

    const dir = dossierPreuve("chap14-semis-abc");
    await c.page.screenshot({ path: join(dir, "woche-apres-semis-avant-reload.png"), fullPage: true }).catch(() => {});

    // Relecture après RECHARGEMENT COMPLET (persistance réelle), règle de la campagne.
    await c.page.waitForTimeout(1500);
    await c.page.reload({ waitUntil: "domcontentloaded" });
    await navigieren(c.page, "/material");
    await c.page.locator('[data-anker="mat-volet-woche"]').click();
    await c.page.waitForTimeout(1000);
    R.semaine_apres_reload = await selectionnerSemaine(c.page, { kwTexte: "KW 45" });

    R.verif_apres_reload = [];
    for (const nom of Object.values(BAUSTELLEN)) {
      const bloc = await blocBaustelle(c.page, nom);
      const n = await bloc.locator('[data-anker="mat.position"]').count().catch(() => 0);
      const textes = await bloc.locator('[data-anker="mat.position"]').allInnerTexts().catch(() => []);
      R.verif_apres_reload.push({ baustelle: nom, positions: n, lignes: textes.map((t) => t.replace(/\s+/g, " ").trim()) });
    }
    await c.page.screenshot({ path: join(dir, "woche-apres-reload.png"), fullPage: true }).catch(() => {});

    // ============================================================
    // Lager-Abgleich (clause 555) — lecture ciblée sur les 3 sections.
    // ============================================================
    await c.page.locator('[data-anker="mat-volet-abgleich"]').click();
    await c.page.waitForTimeout(1200);
    const dirAb = dossierPreuve("chap14-lager-abgleich");
    await c.page.screenshot({ path: join(dirAb, "vue-ensemble.png"), fullPage: true }).catch(() => {});

    // Section 1 : la ligne « FA Normal » doit porter nos deux Baustellen,
    // et la colonne Regel doit dire « bleibt (Woche) » (Vorhaltung).
    const ligneFaNormal = c.page.locator('[data-anker="mat.abgleich.zeile"]', { hasText: "FA Normal" }).first();
    R.abgleich_fa_normal = {
      trouvee: await ligneFaNormal.count(),
    };
    if (await ligneFaNormal.count()) {
      await ligneFaNormal.locator("summary").click();
      await c.page.waitForTimeout(400);
      R.abgleich_fa_normal.resultat_chip = await ligneFaNormal.locator('[data-anker="mat.abgleich.ergebnis"]').innerText().catch(() => null);
      R.abgleich_fa_normal.lignes_baustellen = await ligneFaNormal.locator("table tbody tr").allInnerTexts().catch(() => []);
      await ligneFaNormal.screenshot({ path: join(dirAb, "fa-normal-detail.png") }).catch(() => {});
    }

    // Section 2 : « nicht im Lagerbestand » — ATWS Zollner Tandem (0 ou 1
    // candidat, nom plus long) et FA (3 candidats, ambigu).
    const sansArticle = c.page.locator('[data-anker="mat.abgleich.ohne-artikel"]');
    R.abgleich_sans_article = {
      total: await sansArticle.locator(".kf-item").count().catch(() => 0),
      contenu: await sansArticle.locator(".kf-item").allInnerTexts().catch(() => []),
    };
    await sansArticle.screenshot({ path: join(dirAb, "sans-article.png") }).catch(() => {});

    // Section 3 : noms à unifier — ne doit PAS proposer ATWS Zollner Tandem
    // vers ATWS Zollner (sens unique : seulement un nom plus court que l'article).
    const namensGroupes = c.page.locator('[data-anker="mat.abgleich.namensgruppe"]');
    R.abgleich_unification = {
      total: await namensGroupes.count().catch(() => 0),
      contenu: await namensGroupes.allInnerTexts().catch(() => []),
    };
    await c.page.locator('[data-anker="mat.abgleich.namen"]').screenshot({ path: join(dirAb, "unification.png") }).catch(() => {});

    R.ecritures = ecritures;
    R.ok = true;
  } catch (e) {
    R.erreur_fatale = e.message; R.stack = e.stack;
  } finally {
    off();
    await fermerCompte(c).catch(() => {});
  }
  await browser.close().catch(() => {});
  const dirJ = dossierPreuve("chap14-semis-abc");
  mkdirSync(dirJ, { recursive: true });
  const pfad = join(dirJ, `RESULTATS-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(R, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(R, null, 2));
}
main().catch((e) => { console.error("chap14-semis-abc : ECHEC FATAL", e); process.exit(2); });
