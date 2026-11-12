// SIM5 S1-bureau : creneau de relais (chefin), ordre du coordinateur cloud :
// S028 (verrou deja connu, probablement NOT_RUN -- depend d'une approbation
// le propriétaire/dokumentRegel hors de mon mandat, cf COORDINATION.md ~20h50-21h00),
// S034 (UnbestaetigtBoard, reponse stellvertretend REVERSIBLE), puis
// chapitre 25 (A17 : ligne couts sans chantier chez le statistiker ; A18 :
// Erlos 2541 = 2499,36 EUR en Statistik ET Rentabilitaet).
// UNE SEULE connexion. build_servi en premier geste.
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve } from "./aides.mjs";
import { join } from "node:path";
import { writeFileSync, mkdirSync } from "node:fs";

const DIR = dossierPreuve("chap6-7-25-creneau-chefin");
mkdirSync(DIR, { recursive: true });

async function ouvrirVue(page, viewId, groupe) {
  const direct = page.locator(`[data-anker="menue-eintrag-${viewId}"]`);
  if (!(await direct.count())) {
    const grp = page.locator(`[data-anker="menue-gruppe-${groupe}"]`);
    if (await grp.count()) { await grp.click().catch(() => {}); await page.waitForTimeout(400); }
  }
  await page.locator(`[data-anker="menue-eintrag-${viewId}"]`).click({ timeout: 15000 });
  await page.waitForTimeout(1200);
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch({ headless: true, executablePath });
  const c = await ouvrirCompte(browser, "p-rolle-chefin", { pfad: "/" });
  const r = { quand: new Date().toISOString() };
  try {
    r.build_servi = await c.page.evaluate(() => {
      const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.getAttribute("src"));
      const i = s.find((x) => /index-.*\.js/.test(x || ""));
      return i ? i.replace(/^.*\//, "") : null;
    }).catch(() => null);
    console.log("build_servi:", r.build_servi);
    if (r.build_servi !== "index-Bm9QYjqY.js") {
      r.arret = "build_servi NE correspond PAS a l'annonce -- arret immediat, aucun geste de plus.";
      console.error(r.arret);
      return;
    }

    // ---------------- S028 : Wochenplan / plan ----------------
    const o28 = {};
    try {
      await ouvrirVue(c.page, "plan", "PLANUNG");
      await c.page.waitForTimeout(1500);
      o28.texte_ecran = await c.page.locator("body").innerText().then((t) => t.slice(0, 3000)).catch((e) => "ECHEC: " + e.message);
      const gemeldetWrappers = c.page.locator('[data-anker="k2-gemeldet"]');
      o28.nb_cellules_gemeldet = await gemeldetWrappers.count().catch(() => -1);
      // On tente d'ouvrir UNE cellule gemeldet pour voir la liste de noms proposee.
      if (o28.nb_cellules_gemeldet > 0) {
        const premiere = gemeldetWrappers.first();
        const champ = premiere.locator('[data-anker="k2-gemeldet-feld"]');
        if (await champ.count()) {
          await champ.click().catch(() => {});
          await c.page.waitForTimeout(500);
          const options = c.page.locator('[data-anker="k2-gemeldet-zeile"]');
          o28.nb_options_proposees = await options.count().catch(() => -1);
          o28.texte_options = [];
          const n = Math.min(o28.nb_options_proposees || 0, 10);
          for (let i = 0; i < n; i++) o28.texte_options.push(await options.nth(i).innerText().catch(() => null));
          await c.page.keyboard.press("Escape").catch(() => {});
        }
      }
      for (const nom of ["M01", "M02", "M03", "M04", "M05", "Muster", "Beispiel", "niemand"]) {
        o28["mentionne_" + nom] = (o28.texte_ecran || "").includes(nom);
      }
      await c.page.screenshot({ path: join(DIR, "s028-plan.png"), fullPage: true }).catch(() => {});
      o28.verdict = "A classer selon les options vues ci-dessus : si aucun M01-M05 n'apparait comme option reelle (dependance de monde deja relevee par Fahrgemeinschaft/QM : approbation le propriétaire/dokumentRegel en attente), S028 reste NOT_RUN -- pas un BLOCKED_ENV de mon cote, pas un ecart d'application, cause deja connue et partagee.";
    } catch (e) { o28.erreur = String((e && e.message) || e); }
    r.S028 = o28;

    // ---------------- S034 : Bestaetigungen / unbest ----------------
    const o34 = {};
    try {
      await ouvrirVue(c.page, "unbest", "KOMMUNIKATION");
      await c.page.waitForTimeout(1500);
      await c.page.screenshot({ path: join(DIR, "s034-unbest-avant.png"), fullPage: true }).catch(() => {});
      o34.texte_ecran_avant = await c.page.locator("body").innerText().then((t) => t.slice(0, 3000)).catch((e) => "ECHEC: " + e.message);
      const rows = c.page.locator(".ub-row");
      o34.nb_lignes_en_attente = await rows.count().catch(() => -1);
      if (o34.nb_lignes_en_attente > 0) {
        const premiere = rows.first();
        o34.premiere_ligne_texte = await premiere.innerText().catch(() => null);
        const btn = premiere.getByText("Rückmeldung erfassen");
        o34.bouton_erfassen_visible = await btn.count().then((n) => n > 0).catch(() => false);
        if (o34.bouton_erfassen_visible) {
          await btn.click().catch(() => {});
          await c.page.waitForTimeout(800);
          o34.panneau_ouvert_texte = await c.page.locator("body").innerText().then((t) => t.slice(0, 2500)).catch(() => null);
          // Case per-Schicht (mini), pas "ganze Woche" (irreversible pour toute la semaine).
          const okMini = c.page.locator(".bst-ok.mini").first();
          o34.bouton_ok_mini_visible = await okMini.count().then((n) => n > 0).catch(() => false);
          if (o34.bouton_ok_mini_visible) {
            // Motif (Grund) si exige par la modale avant de valider.
            const grundField = c.page.locator('textarea, input[placeholder*="Grund" i]').first();
            if (await grundField.count().then((n) => n > 0).catch(() => false)) {
              await grundField.fill("SIM5 S1-bureau : mesure S034, reprise reversible").catch(() => {});
            }
            await okMini.click().catch(() => {});
            await c.page.waitForTimeout(800);
            o34.texte_apres_validation = await c.page.locator("body").innerText().then((t) => t.slice(0, 2500)).catch(() => null);
            await c.page.screenshot({ path: join(DIR, "s034-apres-validation.png"), fullPage: true }).catch(() => {});

            // Reprise avec motif : Entscheiden -> Rueckgaengig, pour laisser l'etat comme trouve.
            const entschieden = c.page.locator('[data-anker="bestaetigung.entschieden"]').first();
            o34.ligne_entschieden_visible = await entschieden.count().then((n) => n > 0).catch(() => false);
            if (o34.ligne_entschieden_visible) {
              o34.texte_entschieden = await entschieden.innerText().catch(() => null);
              const retirer = entschieden.locator('[data-anker="bestaetigung.rueck-zuruecknehmen"]');
              o34.bouton_retirer_visible = await retirer.count().then((n) => n > 0).catch(() => false);
              if (o34.bouton_retirer_visible) {
                await retirer.click().catch(() => {});
                await c.page.waitForTimeout(500);
                const motifBox = c.page.locator('.frage-box');
                if (await motifBox.count().then((n) => n > 0).catch(() => false)) {
                  await motifBox.locator('textarea, input').first().fill("SIM5 S1-bureau : restauration apres mesure S034").catch(() => {});
                  await motifBox.getByRole("button", { name: /^(OK|Bestätigen|Zurücknehmen)/i }).first().click().catch(() => {});
                  await c.page.waitForTimeout(800);
                }
                o34.texte_apres_retrait = await c.page.locator("body").innerText().then((t) => t.slice(0, 2000)).catch(() => null);
                await c.page.screenshot({ path: join(DIR, "s034-apres-retrait.png"), fullPage: true }).catch(() => {});
              }
            }
          }
        }
      } else {
        o34.verdict_sans_ligne = "Aucune ligne en attente sous ce compte a cet instant -- rien a jouer pour S034 cette passe (pas un echec, juste pas de cas disponible).";
      }
    } catch (e) { o34.erreur = String((e && e.message) || e); }
    r.S034 = o34;

    // ---------------- Chapitre 25 : A17 (statkosten) + A18 (rentab) ----------------
    const o25 = {};
    try {
      await ouvrirVue(c.page, "statkosten", "FINANZEN");
      await c.page.waitForTimeout(1200);
      o25.statkosten_texte = await c.page.locator("body").innerText().then((t) => t.slice(0, 3000)).catch((e) => "ECHEC: " + e.message);
      o25.a17_ligne_sans_chantier = /ohne\s+Baustelle|sans\s+chantier|kein[e]?\s+Baustelle/i.test(o25.statkosten_texte || "");
      await c.page.screenshot({ path: join(DIR, "ch25-a17-statkosten.png"), fullPage: true }).catch(() => {});

      await ouvrirVue(c.page, "rentab", "FINANZEN");
      await c.page.waitForTimeout(1200);
      o25.rentab_texte = await c.page.locator("body").innerText().then((t) => t.slice(0, 3000)).catch((e) => "ECHEC: " + e.message);
      o25.a18_2541_present = (o25.rentab_texte || "").includes("2541");
      o25.a18_montant_present = /2[.,]?499[.,]36|2 499,36/.test(o25.rentab_texte || "");
      await c.page.screenshot({ path: join(DIR, "ch25-a18-rentab.png"), fullPage: true }).catch(() => {});
    } catch (e) { o25.erreur = String((e && e.message) || e); }
    r.ch25 = o25;
  } catch (e) {
    r.erreur_fatale = String((e && e.message) || e);
    console.error("ECHEC", e);
  } finally {
    await fermerCompte(c);
    await browser.close().catch(() => {});
  }
  const pfad = join(DIR, `creneau-chefin-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(r, null, 2));
}
main().catch((e) => { console.error("creneau-chefin : ECHEC FATAL", e); process.exit(2); });
