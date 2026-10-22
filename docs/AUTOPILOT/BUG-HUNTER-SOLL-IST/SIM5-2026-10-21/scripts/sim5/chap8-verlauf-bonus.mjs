// ============================================================
//  SIM5-2026-10-21 · S1-BUREAU · POINT 5 (« si le temps le permet »)
//
//  A) Verlauf — qui a clos octobre 2026, quand (sous p-rolle-chefin) :
//     la cloture ecrit `logEreignis({domaene:"lohn", aktion:
//     "lohn_monat_geschlossen", ref: monat, ...})` (abschluss/repository.js
//     l.246-251). On filtre l'ecran VERLAUF sur le mois 2026-10 et on lit
//     les lignes dont data-wert="lohn_monat_geschlossen" (et buero, meme
//     famille) : qui (akteur), quand (Uhrzeit), avant->apres.
//
//  B) Chapitre 8, S037 (Verwaltung prepare le compte et le modele) sous
//     p-rolle-verwaltung — UNIQUEMENT la part qui ne depend PAS de M03
//     (S038 exige le compte p-sim5-m03, qui n'est pas a S1-bureau) :
//     /urlaubverw, choisir Cem Muster dans le dossier, lire Anspruch /
//     Genommen / Uebertrag / Rest. S039-S041 restent NOT_RUN (dependent de
//     S038, delegue a S1-ma via DEMANDES-MA.jsonl).
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, waehlen } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

async function verlaufOctobre(browser) {
  const r = {};
  const c = await ouvrirCompte(browser, "p-rolle-chefin", { pfad: "/verlauf" });
  try {
    await navigieren(c.page, "/verlauf");
    const sec = c.page.locator('[data-anker="verlauf"]');
    await sec.first().waitFor({ state: "attached", timeout: 20000 });
    // "verlauf.filter-zeitraum" est une JosanWahl (bouton + feuille role=option),
    // pas un <select> natif — waehlen() gere les deux formes.
    r.choix_periode = await waehlen(c.page, "verlauf.filter-zeitraum", "Monat", { timeoutMs: 8000 });
    const champMois = c.page.locator('input[type="month"]').first();
    await champMois.waitFor({ state: "visible", timeout: 8000 });
    await champMois.fill("2026-10");
    await c.page.waitForTimeout(1200);
    // Archive depliee : une cloture d'octobre, si ancienne, peut vivre hors
    // de la fenetre vive par defaut.
    const archiveBtn = c.page.getByRole("button", { name: /Archiv einblenden/ });
    if (await archiveBtn.count()) { await archiveBtn.click(); await c.page.waitForTimeout(800); }
    const dir = dossierPreuve("chap8-verlauf-bonus");
    await sec.screenshot({ path: join(dir, "verlauf-octobre-2026.png") }).catch(() => {});
    const lignesCloture = c.page.locator('[data-anker="verlauf-zeile"][data-wert*="geschlossen"]');
    r.nb_lignes_geschlossen = await lignesCloture.count();
    r.lignes_geschlossen = [];
    for (let i = 0; i < r.nb_lignes_geschlossen; i++) {
      r.lignes_geschlossen.push(await lignesCloture.nth(i).innerText().catch(() => null));
    }
    const toutesLignes = c.page.locator('[data-anker="verlauf-zeile"]');
    r.nb_lignes_total_filtre = await toutesLignes.count();
    r.texte_sections_bruts = await sec.innerText().catch(() => null);
  } catch (e) { r.erreur = e.message; }
  finally { await fermerCompte(c); }
  return r;
}

async function s037UrlaubVerwaltung(browser) {
  const r = {};
  const c = await ouvrirCompte(browser, "p-rolle-verwaltung", { pfad: "/urlaubverw" });
  try {
    await navigieren(c.page, "/urlaubverw");
    const dossier = c.page.locator('[data-anker="verwaltung-urlaub-dossier-wahl"]');
    await dossier.waitFor({ state: "visible", timeout: 20000 });
    r.selecteur_trouve = true;
    // JosanWahl, pas un <select> natif (mesure du premier essai : selectOption
    // echoue, aucun <option> dans le DOM — c'est une feuille role=option).
    r.choix_cem = await waehlen(c.page, "verwaltung-urlaub-dossier-wahl", "Cem Muster", { timeoutMs: 8000 });
    await c.page.waitForTimeout(1000);
    const panel = c.page.locator('.ln-panel').last();
    r.dossier_texte = await panel.innerText().catch(() => null);
    const dir = dossierPreuve("chap8-verlauf-bonus");
    await panel.screenshot({ path: join(dir, "s037-urlaub-cem-muster.png") }).catch(() => {});
  } catch (e) { r.erreur = e.message; }
  finally { await fermerCompte(c); }
  return r;
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const resultat = { quand: new Date().toISOString(), mission: "S1-bureau, point 5 (si le temps le permet) — Verlauf octobre + S037 chapitre 8" };
  try {
    resultat.verlauf_octobre = await verlaufOctobre(browser);
    resultat.s037_urlaub_verwaltung = await s037UrlaubVerwaltung(browser);
  } catch (e) { resultat.erreur_fatale = e.message; }
  finally { await browser.close().catch(() => {}); }
  const dirJ = dossierPreuve("chap3-journal");
  const pfad = join(dirJ, `chap8-verlauf-bonus-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(resultat, null, 2) + "\n");
  console.log("ECRIT:", pfad);
}
main().catch((e) => { console.error("chap8-verlauf-bonus : ECHEC FATAL", e); process.exit(2); });
