// ============================================================
//  T15 · CHAPITRE 9 · S046.P01 — « Le salarié marque les jours sur lesquels
//  il souhaite travailler ou ne peut pas travailler » (Mitarbeiter → Plan →
//  disponibilité). Lu dans App.jsx (MaProfil, lignes 21624-21916) AVANT
//  d'écrire : la grille vit en fait sous l'onglet PROFIL (`/ma/profil`),
//  pas « Plan » au sens propre — data-anker="ma-verfuegbarkeit", fenêtre de
//  21 jours glissants depuis AUJOURD'HUI (pas une date libre : 2026-10-25 →
//  2026-11-14 dans ce staging), cycle par clic frei → ✚ (möchte gern) →
//  ✕ (nicht verfügbar) → frei. Le hint de l'écran lui-même dit « Kein Ersatz
//  für einen Urlaubsantrag! » — texte source même de la distinction N01.
//  P02-P04/N01-N03 (bureau distingue indisponibilités/congés, chevauchement,
//  reprise du compte en cas de maladie pendant congé) demandent une
//  planification Wochenplan en conflit — non tentés dans cette passe, voir
//  RENDU.md/ist pour la raison (écran Wochenplan non exploré, risque de
//  capture du roster réel à cadrer d'abord).
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen } from "./aides.mjs";

function isoDayDansNJours(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const resultat = { quand: new Date().toISOString() };
  // +5 jours : à coup sûr dans la fenêtre de 21 jours, loin d'aujourd'hui
  // (jamais une date déjà utilisée par un autre script ce jour).
  const jourCible = isoDayDansNJours(5);
  resultat.jour_cible = jourCible;

  const c = await ouvrirCompte(browser, "p-sim5-m03", { pfad: "/ma/profil" });
  try {
    const grille = c.page.locator('[data-anker="ma-verfuegbarkeit"]');
    await wiederholtPruefen(async () => ({ ok: (await grille.count()) > 0 }), { timeoutMs: 20000, taktMs: 600 });
    const jour = grille.locator("button.verf-day").filter({ hasText: new RegExp(jourCible.split("-")[2].replace(/^0/, "") + "\\.") });
    // Repérage plus sûr : bouton dont le data-? — la grille n'a pas de
    // data-id par jour, on retombe donc sur l'INDEX (jour +5 = 6e bouton,
    // indices 0..20) — vérifié ensuite par le texte affiché.
    const boutons = grille.locator("button.verf-day");
    resultat.nb_boutons_grille = await boutons.count();
    const bouton = boutons.nth(5);
    resultat.texte_avant = await bouton.innerText().catch(() => null);
    resultat.classe_avant = await bouton.getAttribute("class").catch(() => null);
    // 1er clic : frei → ✚ (möchte gern arbeiten)
    await bouton.click();
    await c.page.waitForTimeout(300);
    resultat.texte_apres_1_clic = await bouton.innerText().catch(() => null);
    resultat.classe_apres_1_clic = await bouton.getAttribute("class").catch(() => null);
    // 2e clic : ✚ → ✕ (nicht verfügbar) — c'est CE statut que S046.P01 mesure.
    await bouton.click();
    await c.page.waitForTimeout(300);
    resultat.texte_apres_2_clics = await bouton.innerText().catch(() => null);
    resultat.classe_apres_2_clics = await bouton.getAttribute("class").catch(() => null);
    resultat.hint_wortlaut = await c.page.locator(".hint", { hasText: "Kein Ersatz" }).innerText().catch(() => null);

    // Persistance : rechargement, le MÊME bouton (index 5) doit rester ✕.
    await c.page.reload({ waitUntil: "domcontentloaded" });
    await wiederholtPruefen(async () => ({ ok: (await c.page.locator('[data-anker="ma-verfuegbarkeit"]').count()) > 0 }), { timeoutMs: 20000, taktMs: 600 });
    const boutonsApres = c.page.locator('[data-anker="ma-verfuegbarkeit"] button.verf-day');
    const boutonApresReload = boutonsApres.nth(5);
    resultat.texte_apres_reload = await boutonApresReload.innerText().catch(() => null);
    resultat.classe_apres_reload = await boutonApresReload.getAttribute("class").catch(() => null);

    // Remise à « frei » (3e clic) — ne pas laisser de donnée de jeu persistante
    // inutile sur un compte réutilisé par d'autres lots.
    await boutonApresReload.click();
    await c.page.waitForTimeout(300);
    resultat.texte_apres_remise_a_zero = await boutonApresReload.innerText().catch(() => null);
  } catch (e) {
    resultat.erreur = e.message;
  } finally {
    await fermerCompte(c);
    await browser.close().catch(() => {});
  }

  const dirJ = dossierPreuve("chap9-journal");
  const pfad = join(dirJ, `S046-P01-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(resultat, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(resultat, null, 2));
}
main().catch((e) => { console.error("t15-chap9-s046-p01 : ECHEC FATAL", e); process.exit(2); });
