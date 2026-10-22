// ============================================================
//  TRAIN LN · CHAPITRE 5 · S024 (Preis par projet) + S025 (Machbarkeit sur
//  SIM-C) + S026 (Soll/Ist + Nachtrag-Kandidaten de SIM-C) — SIM-A/B/C
//  existent déjà, en un seul exemplaire chacun (voir NETTOYAGE-*.json).
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser, hausInDerSeite } from "./aides.mjs";
import { navigieren, refusGelesen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

async function attendreMaison(page) {
  const deadline = Date.now() + 90000;
  let h = await page.evaluate(hausInDerSeite).catch(() => ({}));
  while (!h.haus && !h.profilwahl && !h.formular && Date.now() < deadline) {
    await page.waitForTimeout(500);
    h = await page.evaluate(hausInDerSeite).catch(() => ({}));
  }
  return h;
}
async function listeFraiche(page) {
  let liste = []; let precedent = -1;
  for (let i = 0; i < 15; i++) {
    liste = await page.locator('[data-anker="projekte.projekt"]').evaluateAll((els) => els.map((e) => (e.textContent || "").trim()));
    if (liste.length > 0 && liste.length === precedent) break;
    precedent = liste.length;
    await page.waitForTimeout(2500);
  }
  return liste;
}
async function retourListe(page) {
  const retour = page.locator('[data-anker="projekte.zurueck"]');
  if (await retour.count()) { await retour.click(); await page.waitForTimeout(600); }
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const r = { konto: "p-rolle-projektmanager", par_projet: {} };
  const c = await ouvrirCompte(browser, "p-rolle-projektmanager", { pfad: "/projekte" });
  const ecritures = [];
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
  const dir = dossierPreuve("S023-S026-COMMUN");
  try {
    r.maison = await attendreMaison(c.page);
    await navigieren(c.page, "/projekte");
    const base = await listeFraiche(c.page);
    r.nb_projets_base = base.length;
    r.sim_presents_base = base.filter((p) => /SIM-[ABC]/.test(p)).map((p) => p.slice(0, 50));

    // CODES de la colonne = fnCode(FUNKTION) = le nombre seul (ex. « 150 SA »
    // -> « 150 ») : src/modules/projekte/logic.js#fnCode. L'en-tête du
    // tableau Soll n'affiche donc QUE « 150 »/« 100 », jamais « 150 SA ».
    const FUNKT = [
      { titel: "SIM-A", codes: { "150": "50", "100": "40" } },
      { titel: "SIM-B", codes: { "150": "45", "100": "35" } },
      { titel: "SIM-C", codes: { "150": "60" } },
    ];
    for (const spec of FUNKT) {
      await retourListe(c.page);
      await listeFraiche(c.page);
      const carte = c.page.locator('[data-anker="projekte.projekt"]', { hasText: spec.titel }).first();
      const pr = { trouve: await carte.count() };
      if (pr.trouve) {
        await carte.click();
        await c.page.waitForTimeout(1200);
        pr.titre_ouvert = await c.page.locator('[data-anker="projekte.titel"]').innerText({ timeout: 6000 }).catch(() => null);
        const sollSection = c.page.locator('[data-anker="projekte.soll"]').locator("xpath=ancestor::section").first();
        pr.releve_avant = {};
        for (const [code, prix] of Object.entries(spec.codes)) {
          const col = sollSection.locator("thead th", { hasText: new RegExp("^" + code + "$") });
          const idx = await col.evaluate((el) => Array.from(el.parentElement.children).indexOf(el)).catch(() => -1);
          pr.releve_avant[code] = { idx };
          if (idx >= 0) {
            const sollInput = sollSection.locator("tbody tr").nth(0).locator("td").nth(idx).locator("input");
            await sollInput.fill("8");
            await sollInput.blur();
            await c.page.waitForTimeout(600);
            const preisInput = sollSection.locator("tbody tr").nth(1).locator("td").nth(idx).locator("input");
            await preisInput.fill(prix);
            await preisInput.blur();
            await c.page.waitForTimeout(600);
          }
        }
        await c.page.screenshot({ path: join(dir, `s024-${spec.titel}-saisie.png`) }).catch(() => {});

        // Relecture après rechargement complet (persistance réelle).
        await c.page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
        await attendreMaison(c.page);
        await navigieren(c.page, "/projekte");
        await listeFraiche(c.page);
        const carte2 = c.page.locator('[data-anker="projekte.projekt"]', { hasText: spec.titel }).first();
        if (await carte2.count()) {
          await carte2.click();
          await c.page.waitForTimeout(1200);
          const sollSection2 = c.page.locator('[data-anker="projekte.soll"]').locator("xpath=ancestor::section").first();
          pr.releve_apres_reload = {};
          for (const [code] of Object.entries(spec.codes)) {
            const col = sollSection2.locator("thead th", { hasText: new RegExp("^" + code + "$") });
            const idx = await col.evaluate((el) => Array.from(el.parentElement.children).indexOf(el)).catch(() => -1);
            if (idx >= 0) {
              const sollVal = await sollSection2.locator("tbody tr").nth(0).locator("td").nth(idx).locator("input").inputValue().catch(() => null);
              const preisVal = await sollSection2.locator("tbody tr").nth(1).locator("td").nth(idx).locator("input").inputValue().catch(() => null);
              pr.releve_apres_reload[code] = { soll_h: sollVal, preis: preisVal };
            }
          }
          await c.page.screenshot({ path: join(dir, `s024-${spec.titel}-apres-reload.png`) }).catch(() => {});

          if (spec.titel === "SIM-C") {
            // ---- S026 : Soll/Ist + Nachtrag-Kandidaten ----
            pr.budget_meta_s026 = await c.page.locator(".kf-item-z").first().innerText({ timeout: 4000 }).catch(() => null);
            pr.nachtrag_kandidaten_titre = await c.page.locator('[data-anker="projekte.nachtrag-kandidaten"]').innerText({ timeout: 4000 }).catch(() => null);
            pr.nachtrag_rien_au_dessus_du_soll = await c.page.locator("text=Nichts über dem Soll").count();
            await c.page.locator('[data-anker="projekte.nachtrag-kandidaten"]').scrollIntoViewIfNeeded().catch(() => {});
            await c.page.screenshot({ path: join(dir, "s026-nachtrag-kandidaten.png") }).catch(() => {});

            // ---- S025 : Machbarkeit prüfen sur SIM-C ----
            const mbk = c.page.locator('[data-anker="machbarkeit.anfrage"]');
            pr.machbarkeit_formulaire_present = await mbk.count();
            if (await mbk.count()) {
              await mbk.locator("label", { hasText: "Baustelle" }).locator("input").fill("SIM-C Musterstadt");
              await mbk.locator("label", { hasText: "Uhrzeit" }).locator("input").fill("08:00-16:30");
              const heute = new Date(); const dans14 = new Date(heute.getTime() + 14 * 86400000);
              const iso = (d) => d.toISOString().slice(0, 10).split("-").reverse().join(".");
              await mbk.locator("label", { hasText: "von" }).locator("input").fill(iso(heute)).catch(() => {});
              await mbk.locator("label", { hasText: "bis" }).locator("input").fill(iso(dans14)).catch(() => {});
              pr.fonction_select_present = await mbk.locator(".mbk-funktion").count().catch(() => 0);
              await c.page.locator('[data-anker="machbarkeit.pruefen"]').click().catch((e) => { pr.machbarkeit_clic_erreur = e.message; });
              await c.page.waitForTimeout(3000);
              pr.machbarkeit_simulation_presente = await c.page.locator('[data-anker="machbarkeit.simulation"]').count();
              pr.machbarkeit_stand_texte = await c.page.locator('[data-anker="machbarkeit.stand"]').innerText({ timeout: 5000 }).catch(() => null);
              pr.machbarkeit_tableau_present = await c.page.locator('[data-anker="machbarkeit.tabelle"]').count();
              pr.machbarkeit_pas_de_resultat_texte = await c.page.locator("text=Kein Ergebnis").innerText({ timeout: 2000 }).catch(() => null);
              await c.page.locator('[data-anker="machbarkeit.panel"]').scrollIntoViewIfNeeded().catch(() => {});
              await c.page.screenshot({ path: join(dir, "s025-machbarkeit-c.png") }).catch(() => {});
            }
          }
        }
      }
      r.par_projet[spec.titel] = pr;
      writeFileSync(join(dossierPreuve("chap5-journal"), "_s024-s026-en-cours.json"), JSON.stringify(r, null, 2) + "\n");
    }
    r.refus_lu_fin = await refusGelesen(c.page).catch(() => null);
  } catch (e) {
    r.erreur_en_cours_de_route = e.message;
    r.stack = e.stack;
  } finally {
    off();
    await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
  const pfad = join(dossierPreuve("chap5-journal"), `S024-S026-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(r, null, 2).slice(0, 8000));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
