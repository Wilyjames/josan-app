// ============================================================
//  TRAIN LN · S023.P02 (rejeu 22.10 ~15h) — p-rolle-projektmanager, /projekte
//  « Rattachez les Baustellen reprises du planning lorsque celles-ci
//  existent » (02-SOLL-144-ETAPES.json#S023.P02).
//
//  Chapitre 6 a créé Musterstadt A/B/C sous KUNDE-MUSTER, sur la KW45
//  (02-06.11.26), désormais confirmées visibles une fois cette semaine
//  sélectionnée (voir S009-P01-lnb-kw45). On ouvre SIM-A (même Kunde
//  KUNDE-MUSTER) et on relit la section BAUSTELLEN DES PROJEKTS
//  ([data-anker="projekte.baustellen"]) : les suggestions `bstVorschlaege`
//  (ProjekteBereich.jsx n°112) ne retiennent que les grappes du même Kunde
//  pas encore rattachées — a priori Musterstadt A/B/C doivent y apparaître.
//  Geste : cliquer le bouton suggéré [data-anker="pm-baustellen-uebernehmen"]
//  (jamais la saisie libre si la suggestion existe — c'est elle qui prouve
//  P02), relire après rechargement.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, hausInDerSeite, schreibungenAbwarten } from "./aides.mjs";
import { navigieren, refusGelesen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

async function attendreMaison(page) {
  const deadline = Date.now() + 90000;
  let h = await page.evaluate(hausInDerSeite).catch(() => ({}));
  while (!h.haus && !h.profilwahl && !h.formular && Date.now() < deadline) {
    await page.waitForTimeout(500);
    h = await page.evaluate(hausInDerSeite).catch(() => ({}));
  }
  return h;
}
async function buildServi(page) {
  return page.evaluate(() => {
    const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.getAttribute("src"));
    const idx = s.find((x) => /index-.*\.js/.test(x || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}

async function ouvrirProjekt(page, titel) {
  const carte = page.locator('[data-anker="projekte.projekt"]', { hasText: titel }).first();
  if (!(await carte.count())) return { ok: false, grund: "carte absente" };
  await carte.click();
  await page.waitForTimeout(1500);
  const titreOuvert = await page.locator('[data-anker="projekte.titel"]').innerText({ timeout: 5000 }).catch(() => null);
  return { ok: !!titreOuvert, titre: titreOuvert };
}

async function relevSectionBaustellen(page) {
  const section = page.locator('[data-anker="projekte.baustellen"]').locator("xpath=ancestor::section").first();
  const zugeordnet = await section.locator(".uk-fakten span").evaluateAll((els) =>
    els.map((e) => (e.textContent || "").replace(/\s+/g, " ").trim()).filter(Boolean));
  const vorschlaege = await section.locator('[data-anker="pm-baustellen-uebernehmen"]').evaluateAll((els) =>
    els.map((e) => ({ texte: (e.textContent || "").trim(), id: e.getAttribute("data-id") })));
  return { zugeordnet, vorschlaege };
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const r = { konto: "p-rolle-projektmanager" };
  const c = await ouvrirCompte(browser, "p-rolle-projektmanager", { pfad: "/projekte" });
  const dir = dossierPreuve("S023-P02-rattachement");
  try {
    r.maison = await attendreMaison(c.page);
    r.build_servi = await buildServi(c.page);
    await navigieren(c.page, "/projekte");
    await c.page.waitForTimeout(2000);

    r.projets_vus = await c.page.locator('[data-anker="projekte.projekt"]').evaluateAll((els) =>
      els.map((e) => (e.textContent || "").replace(/\s+/g, " ").trim()));

    const ouverture = await ouvrirProjekt(c.page, "SIM-A");
    r.ouverture_sim_a = ouverture;
    if (ouverture.ok) {
      await c.page.locator('[data-anker="projekte.baustellen"]').scrollIntoViewIfNeeded().catch(() => {});
      await c.page.waitForTimeout(500);
      r.avant = await relevSectionBaustellen(c.page);
      await c.page.screenshot({ path: join(dir, "sim-a-avant.png"), fullPage: true }).catch(() => {});

      if (r.avant.vorschlaege.length) {
        const cible = r.avant.vorschlaege[0];
        const bouton = c.page.locator('[data-anker="pm-baustellen-uebernehmen"]', { hasText: cible.texte }).first();
        await bouton.click();
        const fin = await schreibungenAbwarten(c.page, { timeoutMs: 20000 }).catch((e) => ({ ok: false, grund: e.message }));
        r.ecriture = fin;
        await c.page.waitForTimeout(1000);
        r.toast = await c.page.locator('[data-testid="toast"]').innerText({ timeout: 3000 }).catch(() => null);

        // Relecture par rechargement COMPLET (jamais faire confiance à la
        // valeur lue juste après le clic — règle de la campagne, répétée à
        // chaque note de passe de cette ligne).
        await c.page.reload();
        await c.page.waitForTimeout(2500);
        const ouverture2 = await ouvrirProjekt(c.page, "SIM-A");
        r.ouverture_sim_a_apres_reload = ouverture2;
        if (ouverture2.ok) {
          await c.page.locator('[data-anker="projekte.baustellen"]').scrollIntoViewIfNeeded().catch(() => {});
          await c.page.waitForTimeout(500);
          r.apres_reload = await relevSectionBaustellen(c.page);
          await c.page.screenshot({ path: join(dir, "sim-a-apres-reload.png"), fullPage: true }).catch(() => {});
        }
      } else {
        r.remarque = "Aucune suggestion pm-baustellen-uebernehmen — Musterstadt A/B/C (KUNDE-MUSTER, KW45) n'apparaît pas comme grappe candidate pour SIM-A.";
      }
    }
    r.refus = await refusGelesen(c.page).catch(() => null);
  } catch (e) { r.erreur = e.message; r.stack = e.stack; }
  finally { await fermerCompte(c).catch(() => {}); await browser.close().catch(() => {}); }
  const pfad = join(dossierPreuve("S023-P02-rattachement"), `releve-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(r, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
