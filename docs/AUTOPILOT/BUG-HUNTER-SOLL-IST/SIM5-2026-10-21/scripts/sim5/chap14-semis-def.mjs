// ============================================================
//  SIM5-2026-10-21 · TRAIN MATERIAL · SEMIS sur D/E REELLES (KW45) —
//  gabarits DISTINCTS de ceux déjà posés sur A/B/C, pour les trains
//  Statistik/Lohn/LN qui lisent cette donnée.
//
//  D et E sont CRÉÉES et poussées par S1-planung (commits 5589aae82,
//  a2a34e141 sur origin/sim5/kap-06-planung), 5/5 jours chacune, hors de
//  toute fenêtre de bascule de build — contrairement à F (2/5, incomplète)
//  et G (créée mais enjambe la bascule 15h40, à rejouer EN ENTIER par
//  S1-planung) : on ne semme PAS encore sur F/G.
//
//  ⚠ LOT 555 attendu en ligne (index-DDW1eYaE.js, f7c4044bd) — vérifié
//  avant toute écriture (lireBuild), sinon ARRET (chapitre à rejouer).
//  ⚠ Écrit PENDANT une fenêtre de saturation staging confirmée (503 actifs
//  sur profiles/app_state/app_config, COORDINATION.md 22.10 17h10) : NE PAS
//  LANCER avant qu'un diagnostic léger (_diag-erreurs-console.mjs, 60s,
//  zéro 4xx/5xx) confirme un écran propre.
//
//  Gabarits (articles REELS de l'inventaire, non encore utilisés par les
//  semis A/B/C — GMSR, SH2 Scheibe) :
//    D « Musterstadt D - essai reseau » :
//      Mo « GMSR » 3 ; Di « GMSR » 5  (même article, 2 jours, quantités
//      différentes → Vorhaltung = le plus gros jour = 5, pas 8)
//    E « Musterstadt E - essai materiel » :
//      Mi « GMSR » 2  (ARTICLE PARTAGÉ avec D, quantité différente)
//      Do « SH2 Scheibe » 4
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
  D: "Musterstadt D - essai reseau",
  E: "Musterstadt E - essai materiel",
};

// { baustelle, tag(0=Mo..4=Fr), name, menge }
const SEMIS = [
  { b: "D", tag: 0, name: "GMSR", menge: "3" },
  { b: "D", tag: 1, name: "GMSR", menge: "5" },
  { b: "E", tag: 2, name: "GMSR", menge: "2" },
  { b: "E", tag: 3, name: "SH2 Scheibe", menge: "4" },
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

    // Les blocs D/E doivent exister avant d'écrire (créés par S1-planung).
    for (const nom of Object.values(BAUSTELLEN)) {
      const bloc = await blocBaustelle(c.page, nom);
      const n = await bloc.count();
      if (!n) {
        R.arret = `Baustelle « ${nom} » absente du Wochenplan KW45 vu depuis Material — ARRET, ne pas semer sur une Baustelle qui n'existe pas (encore) à l'écran.`;
        throw new Error(R.arret);
      }
    }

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
        await poserTag(c.page, derniere.locator("td").nth(0), DAYS_S[s.tag]);
        await derniere.locator("td").nth(1).locator("input").fill(s.name);
        await c.page.waitForTimeout(150);
        await derniere.locator("td").nth(2).locator("input").fill(s.menge);
        await c.page.waitForTimeout(600);
        res.ligne_ajoutee = true;
      } catch (e) {
        res.erreur = e.message;
      }
      R.poses.push(res);
    }

    const dir = dossierPreuve("chap14-semis-def");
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
    // Lager-Abgleich (clause 555) — la ligne GMSR doit porter D et E,
    // avec Regel = Vorhaltung (le plus gros jour de D = 5, pas 8).
    // ============================================================
    await c.page.locator('[data-anker="mat-volet-abgleich"]').click();
    await c.page.waitForTimeout(1200);
    const dirAb = dossierPreuve("chap14-lager-abgleich-def");
    await c.page.screenshot({ path: join(dirAb, "vue-ensemble.png"), fullPage: true }).catch(() => {});

    const ligneGmsr = c.page.locator('[data-anker="mat.abgleich.zeile"]', { hasText: "GMSR" }).first();
    R.abgleich_gmsr = { trouvee: await ligneGmsr.count() };
    if (await ligneGmsr.count()) {
      await ligneGmsr.locator("summary").click();
      await c.page.waitForTimeout(400);
      R.abgleich_gmsr.resultat_chip = await ligneGmsr.locator('[data-anker="mat.abgleich.ergebnis"]').innerText().catch(() => null);
      R.abgleich_gmsr.lignes_baustellen = await ligneGmsr.locator("table tbody tr").allInnerTexts().catch(() => []);
      await ligneGmsr.screenshot({ path: join(dirAb, "gmsr-detail.png") }).catch(() => {});
    }

    R.ecritures = ecritures;
    R.ok = true;
  } catch (e) {
    R.erreur_fatale = e.message; R.stack = e.stack;
  } finally {
    off();
    await fermerCompte(c).catch(() => {});
  }
  await browser.close().catch(() => {});
  const dirJ = dossierPreuve("chap14-semis-def");
  mkdirSync(dirJ, { recursive: true });
  const pfad = join(dirJ, `RESULTATS-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(R, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(R, null, 2));
}
main().catch((e) => { console.error("chap14-semis-def : ECHEC FATAL", e); process.exit(2); });
