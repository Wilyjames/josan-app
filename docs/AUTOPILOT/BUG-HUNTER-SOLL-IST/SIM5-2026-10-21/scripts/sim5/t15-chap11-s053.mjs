// ============================================================
//  T15 · CHAPITRE 11 · S053 « Nous affectons le véhicule dans le temps ».
//  Lu AVANT d'écrire (src/modules/fuhrpark/components/FuhrparkBereich.jsx,
//  fonction de la carte Zuordnung ~l.700-933 ; src/modules/fuhrpark/logic.js
//  fuehrerscheinStatus/fuehrerscheinSperre l.763-801) :
//   - Zuordnung « sofort » (JosanWahl direct sur la carte) ET « Periode »
//     (von/bis datée) sont DEUX portes distinctes de la MÊME carte, toutes
//     deux gardées par le Führerschein du salarié visé — AUCUN permis
//     enregistré ("fehlt") REFUSE la Zuordnung exactement comme un permis
//     expiré ("Kein Führerschein erfasst"). Les 5 identités de jeu n'ont
//     jamais eu de permis saisi dans ce staging (jamais mesuré avant
//     aujourd'hui) : la précondition se pose donc ICI, en clair, avant tout
//     geste de Zuordnung — ce n'est pas contourner le test, c'est satisfaire
//     une précondition réelle du parcours (comme un fichier joint ailleurs).
//   - La Zuordnung (affectation administrative) N'ÉCRIT JAMAIS dans
//     fp.protokolle (ce magasin n'est touché que par protokollAnlegen,
//     S054) — la distinction du Wortlaut (« Elle n'est pas encore son
//     protocole signé ») se vérifie donc par un COMPTE avant/après.
//   - Véhicule choisi : BE-FP1 A (« BE-FP1 Prüfwagen »), seul véhicule
//     « niemand zugeordnet » trouvé par le diagnostic (12 véhicules en
//     tout) — aucune affectation réelle n'est donc perturbée.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen } from "./aides.mjs";

const VEHICULE_ID = "8e4a0901-513f-4454-b242-e0d4b8abd35a"; // BE-FP1 A · BE-FP1 Prüfwagen

function toastDe(page) {
  return page.locator('[data-testid="toast"]').first().innerText().catch(() => null);
}
async function attendrePageChargee(page) {
  await wiederholtPruefen(async () => {
    const t = await page.locator("body").innerText().catch(() => "");
    return { ok: !/wird geladen/i.test(t) };
  }, { timeoutMs: 30000, taktMs: 800 });
}
function isoDansNJours(n) {
  const d = new Date(); d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const resultat = { quand: new Date().toISOString(), vehiculeId: VEHICULE_ID };
  const c = await ouvrirCompte(browser, "p-rolle-fuhrpark", { pfad: "/fuhrpark" });
  try {
    await attendrePageChargee(c.page);
    // Un go("fuhrpark") raté au tout premier chargement (le chemin passé à
    // l'ouverture de compte n'est pas un `view` valide) laisse un toast de
    // refus PÉRIMÉ affiché quelques secondes, sans rapport avec nos gestes
    // — confirmé par un diagnostic dédié. On le laisse s'effacer avant
    // d'agir, pour ne jamais relire un toast d'hier comme la réponse
    // d'aujourd'hui.
    await c.page.waitForTimeout(4000);

    // ---------- 0) Précondition : Führerschein de Benoit (M02) et Cem (M03) ----------
    await c.page.locator('[data-anker="menue-eintrag-fzfuehrerschein"]').click();
    await c.page.locator('[data-anker="fzfuehrerschein"]').first().waitFor({ state: "attached", timeout: 15000 });
    const q = c.page.locator('input.inp.search');
    const posetFuehrerschein = async (nom, nummer) => {
      const o = { nom };
      await q.fill(nom);
      await c.page.waitForTimeout(400);
      const ligne = c.page.locator('tr[data-anker="fuhrpark-fuehrerschein-datenbank"]', { hasText: nom }).first();
      o.ligne_trouvee = await ligne.count().then((n) => n > 0);
      if (o.ligne_trouvee) {
        const btn = ligne.locator("button").first();
        await btn.click();
        await c.page.waitForTimeout(300);
        await c.page.locator('.kf-item.blau input.inp').first().fill(nummer);
        await c.page.locator('.kf-item.blau').locator('button', { hasText: "Speichern" }).click();
        await c.page.waitForTimeout(500);
        o.toast = await toastDe(c.page);
        // Preuve indépendante du toast (un toast périmé a déjà trompé un essai
        // plus tôt aujourd'hui) : relire la ligne elle-même.
        o.ligne_apres = await c.page.locator('tr[data-anker="fuhrpark-fuehrerschein-datenbank"]', { hasText: nom }).first().innerText().catch(() => null);
      }
      return o;
    };
    resultat.fuehrerschein_benoit = await posetFuehrerschein("Benoit Muster", "T15-SIM5-B2");
    resultat.fuehrerschein_cem = await posetFuehrerschein("Cem Muster", "T15-SIM5-C2");
    await q.fill("");

    // ---------- 1) Compte des protocoles AVANT toute Zuordnung (preuve N01) ----------
    await c.page.locator('[data-anker="menue-eintrag-fzprotokoll"]').click();
    await c.page.locator('[data-anker="fp.uebergabe"]').first().waitFor({ state: "attached", timeout: 15000 });
    resultat.nb_protokolle_avant = await c.page.locator('[data-fuhrpark-key]').count();

    // ---------- 2) Zuordnung « sofort » : Benoit sur BE-FP1 A ----------
    await c.page.locator('[data-anker="menue-eintrag-fzzuord"]').click();
    await c.page.locator('[data-anker="fzzuord"]').first().waitFor({ state: "attached", timeout: 15000 });
    const carte = c.page.locator(`[data-anker="fuhrpark-zuordnen-periode"][data-id="${VEHICULE_ID}"]`);
    resultat.carte_trouvee = await carte.count().then((n) => n > 0);
    resultat.chip_avant = await carte.locator(".kf-item-h .kf-chip.grau").first().innerText().catch(() => null);

    const sofortSelect = carte.locator('[data-anker="fuhrpark-zuordnen-sofort"]').locator(".jw-knopf").first();
    // JosanWahl : composant maison, pas un <select> natif — ouvrir puis choisir l'option par texte.
    await sofortSelect.click();
    await c.page.waitForTimeout(250);
    const optionBenoit = c.page.getByRole("option", { name: /Benoit Muster/ }).first();
    resultat.option_benoit_visible = await optionBenoit.count().then((n) => n > 0);
    if (resultat.option_benoit_visible) {
      await optionBenoit.click();
      await c.page.waitForTimeout(700);
      resultat.toast_sofort = await toastDe(c.page);
    }
    resultat.chip_apres_sofort = await carte.locator(".kf-item-h .kf-chip.grau, .kf-item-h .kf-chip").first().innerText().catch(() => null);

    // ---------- 2bis) Libérer le véhicule avant la Periode de Cem ----------
    // Lu dans logic.js:376-389 (zuordnungPeriodeFehler) APRÈS un premier essai
    // refusé : une Periode qui chevauche une affectation OUVERTE (sans « bis »,
    // comme celle que « sofort » vient de poser) est refusée avec « Grund
    // angeben » — MAIS le formulaire « Neue Periode » (App ~l.882-902) n'a
    // JAMAIS de champ Grund pour fournir cette justification. Confirmé en
    // direct (voir candidat_defaut_non_arbitre). On libère donc le véhicule
    // pour pouvoir mesurer la suite (correction/retrait) sans ce blocage —
    // et on réaffecte Benoit juste avant S054.
    await sofortSelect.click();
    await c.page.waitForTimeout(250);
    const optionLiberer = c.page.getByRole("option", { name: /niemand/i }).first();
    resultat.option_liberer_visible = await optionLiberer.count().then((n) => n > 0);
    if (resultat.option_liberer_visible) { await optionLiberer.click(); }
    resultat.chip_apres_liberation = (await wiederholtPruefen(async () => {
      const t = await carte.locator(".kf-item-h .kf-chip.grau, .kf-item-h .kf-chip").first().innerText().catch(() => "");
      return { ok: /NIEMAND/i.test(t), lu: t };
    }, { timeoutMs: 8000, taktMs: 500 })).lu;

    // ---------- 3) Periode datée : Cem sur le même véhicule (von/bis bornés) ----------
    const btnNouvellePeriode = carte.locator("button", { hasText: "Neue Periode" });
    resultat.btn_nouvelle_periode_present = await btnNouvellePeriode.count().then((n) => n > 0);
    await btnNouvellePeriode.click();
    await c.page.waitForTimeout(400);
    resultat.formulaire_periode_ouvert = await carte.locator(".fp-periode-form").count().then((n) => n > 0);
    const periodeMaSelect = carte.locator(".fp-periode-form .jw-knopf").first();
    resultat.periode_select_present = await periodeMaSelect.count().then((n) => n > 0);
    await periodeMaSelect.click();
    await c.page.waitForTimeout(400);
    const optionCem = c.page.getByRole("option", { name: /Cem Muster/ }).first();
    resultat.option_cem_visible = await optionCem.count().then((n) => n > 0);
    if (resultat.option_cem_visible) await optionCem.click();
    await c.page.waitForTimeout(300);
    resultat.jw_knopf_texte_apres_choix = await periodeMaSelect.innerText().catch(() => null);
    const von = isoDansNJours(3), bis = isoDansNJours(5);
    resultat.periode_von = von; resultat.periode_bis = bis;
    const champsDate = carte.locator('.fp-periode-form input[type="date"]');
    resultat.nb_champs_date = await champsDate.count();
    await champsDate.nth(0).fill(von);
    await champsDate.nth(1).fill(bis);
    const btnSpeichernPeriode = carte.locator('[data-anker="fuhrpark.fuhrpark.zuordnung-periode-speichern"]');
    resultat.btn_speichern_periode_present = await btnSpeichernPeriode.count().then((n) => n > 0);
    await btnSpeichernPeriode.click();
    await c.page.waitForTimeout(1200);
    resultat.toast_periode = await toastDe(c.page);
    resultat.formulaire_periode_ferme_apres = await carte.locator(".fp-periode-form").count().then((n) => n === 0);

    // ---------- 4) Historie : corriger la période de Cem, puis la retirer avec motif ----------
    const btnHistorie = carte.locator("button", { hasText: "Historie" });
    resultat.btn_historie_present = await btnHistorie.count().then((n) => n > 0);
    if (resultat.btn_historie_present) {
      await btnHistorie.click();
      await c.page.waitForTimeout(300);
      // Prudence : l'Historie de ce véhicule porte peut-être des affectations
      // RÉELLES antérieures (noms du personnel réel) — on ne lit JAMAIS le
      // contenu de la liste entière, seulement le compte, et on isole la
      // ligne de Cem par son nom (une des 5 identités de jeu) sans jamais
      // relire celui des autres lignes.
      resultat.nb_entrees_historie = await carte.locator('[data-anker="fuhrpark-periode-bearbeiten"]').count();
      const ligneCem = carte.locator('[data-anker="fuhrpark-periode-bearbeiten"]', { hasText: "Cem Muster" }).first();
      resultat.ligne_cem_trouvee = await ligneCem.count().then((n) => n > 0);
      if (resultat.ligne_cem_trouvee) {
        await ligneCem.locator("button", { hasText: "bearbeiten" }).click();
        await c.page.waitForTimeout(300);
        const nouveauBis = isoDansNJours(6);
        const champsEdit = ligneCem.locator('input[type="date"]');
        await champsEdit.nth(1).fill(nouveauBis);
        await ligneCem.locator("button", { hasText: "Speichern" }).click();
        await c.page.waitForTimeout(1500);
        resultat.toast_correction = await toastDe(c.page);
        resultat.periode_bis_corrigee = nouveauBis;

        // Retrait avec motif (frage() — Grund Pflicht).
        const ligneCem2 = carte.locator('[data-anker="fuhrpark-periode-bearbeiten"]', { hasText: "Cem Muster" }).first();
        await ligneCem2.locator('[data-anker="fuhrpark-periode-loeschen"]').click();
        await c.page.waitForTimeout(400);
        const boite = c.page.locator(".frage-box, .modal", { hasText: "Zuordnung endgültig löschen" });
        resultat.boite_retrait_visible = await boite.count().then((n) => n > 0);
        if (resultat.boite_retrait_visible) {
          await boite.locator("textarea, input").last().fill("T15 SIM5 25.10 — S053, retrait d'exercice (periode créée pour la mesure)");
          await boite.getByRole("button", { name: /löschen/i }).click();
          await c.page.waitForTimeout(1500);
          resultat.toast_retrait = await toastDe(c.page);
          resultat.nb_entrees_historie_apres_retrait = await carte.locator('[data-anker="fuhrpark-periode-bearbeiten"]').count();
        }
      }
    }

    // ---------- 5) Réaffecter Benoit (continuité pour S054) ----------
    await c.page.locator('[data-anker="menue-eintrag-fzzuord"]').click();
    await c.page.locator('[data-anker="fzzuord"]').first().waitFor({ state: "attached", timeout: 15000 });
    await sofortSelect.click();
    await c.page.waitForTimeout(250);
    const optionBenoit2 = c.page.getByRole("option", { name: /Benoit Muster/ }).first();
    if (await optionBenoit2.count()) { await optionBenoit2.click(); }
    const chipLoc = carte.locator(".kf-item-h .kf-chip.grau, .kf-item-h .kf-chip").first();
    const attenteBenoit = await wiederholtPruefen(async () => {
      const t = await chipLoc.innerText().catch(() => "");
      return { ok: /BENOIT/i.test(t), lu: t };
    }, { timeoutMs: 10000, taktMs: 500 });
    resultat.chip_final_reaffecte = attenteBenoit.lu;
    if (!attenteBenoit.ok) {
      // Un second essai, patiemment : le même aléa de lecture immédiate
      // qu'ailleurs dans ce script (toast/chip lus avant le re-rendu).
      await sofortSelect.click(); await c.page.waitForTimeout(300);
      if (await optionBenoit2.count()) await optionBenoit2.click();
      const r2 = await wiederholtPruefen(async () => {
        const t = await chipLoc.innerText().catch(() => "");
        return { ok: /BENOIT/i.test(t), lu: t };
      }, { timeoutMs: 10000, taktMs: 500 });
      resultat.chip_final_reaffecte_second_essai = r2.lu;
    }

    // ---------- 6) Compte des protocoles APRÈS (preuve N01 : doit être inchangé) ----------
    await c.page.locator('[data-anker="menue-eintrag-fzprotokoll"]').click();
    await c.page.locator('[data-anker="fp.uebergabe"]').first().waitFor({ state: "attached", timeout: 15000 });
    resultat.nb_protokolle_apres = await c.page.locator('[data-fuhrpark-key]').count();
  } catch (e) { resultat.erreur = e.message; }
  finally { await fermerCompte(c); await browser.close().catch(() => {}); }

  const dirJ = dossierPreuve("chap11-journal");
  const pfad = join(dirJ, `S053-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(resultat, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(resultat, null, 2));
}
main().catch((e) => { console.error("t15-chap11-s053 : ECHEC FATAL", e); process.exit(2); });
