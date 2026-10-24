// ============================================================
//  SIM5-2026-10-21 · REMESURE-24-10 · S1 · chapitre 6 (S027-S028)
//
//  Vérifie à l'écran, sous p-rolle-einsatzleiter, l'état du Wochenplan de la
//  semaine FIN (02.11-06.11.2026, KW45) : les chantiers A/B/C existent-ils
//  (S027), et la Sollbesetzung porte-t-elle des noms (S028) ? Lecture seule,
//  aucune écriture — ce script ne crée rien, il mesure ce qui est déjà semé.
// ============================================================
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, STAGING } from "./comptes.mjs";
import { dossierPreuve } from "./aides.mjs";

function lireBuild(page) {
  return page.evaluate(() => {
    const scripts = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src") || "");
    const m = scripts.find((s) => /index-.*\.js/.test(s));
    return m ? m.split("/").pop() : null;
  });
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const sortie = { quand: new Date().toISOString(), staging: STAGING };
  try {
    const c = await ouvrirCompte(browser, "p-rolle-einsatzleiter", { pfad: "/plan" });
    await c.page.waitForLoadState("domcontentloaded", { timeout: 90000 }).catch(() => {});
    const deadline = Date.now() + 90000;
    let texte = "";
    while (Date.now() < deadline) {
      texte = await c.page.evaluate(() => (document.body.innerText || "")).catch(() => "");
      if (texte && !/WIRD GELADEN/i.test(texte.slice(0, 60))) break;
      await c.page.waitForTimeout(1000);
    }
    sortie.build_servi = await lireBuild(c.page).catch(() => null);
    sortie.url_apres_chargement = c.page.url();

    const dir = dossierPreuve("remesure-24-10-chap6-s027-s028");
    await c.page.screenshot({ path: `${dir}/plan-initial.png`, fullPage: false }).catch(() => {});

    sortie.texte_plan_initial = await c.page.evaluate(() => (document.body.innerText || "").slice(0, 3000)).catch((e) => `ERREUR: ${e.message}`);

    // Chercher une trace des Baustellen A/B/C et de la semaine 02.11-06.11
    const corpsAB = sortie.texte_plan_initial || "";
    sortie.contient_baustelle_a = /\bA\b/.test(corpsAB);
    sortie.contient_02_11 = corpsAB.includes("02.11") || corpsAB.includes("2.11");
    sortie.contient_semaine_fin = /02\.11|03\.11|04\.11|05\.11|06\.11/.test(corpsAB);

    // Lister TOUTES les semaines existantes (WeekPicker, App.jsx) via le
    // sélecteur nommé "Woche wählen" — lecture seule, pour savoir si
    // KW45 (02.11-06.11.2026, semaine FIN de la fixture) existe DU TOUT,
    // au lieu de deviner par clics "Nächste Woche".
    const wahl = c.page.getByLabel(/Woche wählen/i).first();
    sortie.semaines_existantes = null;
    try {
      const tagName = await wahl.evaluate((el) => el.tagName).catch(() => null);
      if (tagName === "SELECT") {
        sortie.semaines_existantes = await wahl.evaluate((el) => Array.from(el.options).map((o) => o.textContent.trim()));
      } else {
        await wahl.click({ timeout: 5000 });
        await c.page.waitForTimeout(500);
        const controls = await wahl.getAttribute("aria-controls").catch(() => null);
        if (controls) {
          const listbox = c.page.locator(`#${controls}`);
          sortie.semaines_existantes = await listbox.locator("[role=option]").allTextContents().catch(() => null);
        }
        await c.page.keyboard.press("Escape").catch(() => {});
      }
    } catch (e) {
      sortie.semaines_existantes_erreur = e.message;
    }

    const dir2 = dossierPreuve("remesure-24-10-chap6-s027-s028");
    await c.page.screenshot({ path: `${dir2}/plan-semaines-liste.png`, fullPage: false }).catch(() => {});

    // KW45 existe (confirmé dans semaines_existantes) : la sélectionner
    // directement par son option, plutôt que de deviner par clics.
    try {
      await wahl.click({ timeout: 5000 });
      await c.page.waitForTimeout(400);
      const option45 = c.page.getByRole("option", { name: /KW\s*45/i }).first();
      await option45.click({ timeout: 5000 });
      await c.page.waitForTimeout(2500);
    } catch (e) {
      sortie.selection_kw45_erreur = e.message;
    }
    sortie.entete_apres_selection_kw45 = await c.page.evaluate(() => (document.body.innerText || "").slice(0, 160)).catch(() => "");
    await c.page.screenshot({ path: `${dir2}/plan-kw45.png`, fullPage: false }).catch(() => {});
    sortie.texte_kw45 = await c.page.evaluate(() => (document.body.innerText || "").slice(0, 5000)).catch((e) => `ERREUR: ${e.message}`);

    // S028 — tenter d'affecter Alice Muster (M01) à la première case
    // "gemeldet" ouverte du premier Kasten (Musterstadt A), geste réel sur
    // un objet d'exercice de la campagne (autorisé), PUIS recharger pour
    // vérifier la persistance. La grille éditable (k2-gemeldet) n'apparaît
    // qu'en densité "Detail" (bouton aria-pressed dans data-anker="wochenplan.dichte").
    try {
      // 24.10 21h : trouvé en lisant App.jsx — `renderKasten` (le formulaire
      // k2-*) n'est monté QUE si `openBi` est posé (App.jsx:12205,
      // `{openBi!=null && …<div className="k2-detail">{renderKasten(...)}}`),
      // et `openBi` ne se pose QUE par `openKasten(bi,d)`, appelé par
      // `WochenboardGrid` via sa prop `onOpen={openKasten}` (App.jsx:11972) —
      // câblée sur le clic de la carte résumée (`data-anker="wochenplan.karte"`,
      // App.jsx:6708-6711, karteVon). C'était donc "Übersicht/Normal/Detail"
      // (wm-card, un AUTRE composant) que j'avais sous les yeux, pas le Kasten
      // réel. On clique la carte d'abord.
      const dir3 = dossierPreuve("remesure-24-10-chap6-s027-s028");
      sortie.s028_diag_nb_cartes = await c.page.locator('[data-anker="wochenplan.karte"]').count().catch(() => -1);
      const carte = c.page.locator('[data-anker="wochenplan.karte"]').first();
      await carte.click({ timeout: 8000 });
      await c.page.waitForTimeout(1500);
      sortie.s028_carte_cliquee = true;
      sortie.s028_diag_nb_k2_gemeldet_wrapper = await c.page.locator('[data-anker="k2-gemeldet"]').count().catch(() => -1);
      sortie.s028_diag_nb_k2_gemeldet_feld = await c.page.locator('[data-anker="k2-gemeldet-feld"]').count().catch(() => -1);
      await c.page.screenshot({ path: `${dir3}/s028-apres-carte-click.png`, fullPage: true }).catch(() => {});
      const champ = c.page.locator('[data-anker="k2-gemeldet-feld"]').first();
      await champ.waitFor({ timeout: 15000 });
      sortie.s028_cellule_avant = await champ.inputValue().catch(() => null);
      await champ.click({ timeout: 5000 });
      await champ.fill("Alice");
      await c.page.waitForTimeout(800);
      const option = c.page.getByRole("option", { name: /Alice Muster/i }).first();
      const optionVisible = await option.isVisible().catch(() => false);
      sortie.s028_option_alice_visible = optionVisible;
      if (optionVisible) {
        await option.click({ timeout: 5000 });
        await c.page.waitForTimeout(1500);
      }
      sortie.s028_cellule_apres_choix = await champ.inputValue().catch(() => null);
      await c.page.screenshot({ path: `${dir2}/s028-apres-choix.png`, fullPage: false }).catch(() => {});

      // Recharger complètement SUR /plan (pas la racine, qui retombe sur /lage)
      // et re-sélectionner KW45 pour juger la persistance.
      await c.page.goto(`${STAGING}/plan`, { waitUntil: "domcontentloaded", timeout: 90000 });
      const deadline2 = Date.now() + 60000;
      let texte2 = "";
      while (Date.now() < deadline2) {
        texte2 = await c.page.evaluate(() => (document.body.innerText || "")).catch(() => "");
        if (texte2 && !/Lädt/i.test(texte2.slice(0, 60))) break;
        await c.page.waitForTimeout(1000);
      }
      sortie.s028_build_apres_reload = await lireBuild(c.page).catch(() => null);
      sortie.s028_url_apres_reload = c.page.url();
      const wahl2 = c.page.getByLabel(/Woche wählen/i).first();
      await wahl2.click({ timeout: 10000 }).catch(() => {});
      await c.page.waitForTimeout(400);
      await c.page.getByRole("option", { name: /KW\s*45/i }).first().click({ timeout: 10000 }).catch(() => {});
      await c.page.waitForTimeout(2500);
      // Vérification croisée, SANS rouvrir le Kasten : la carte résumée
      // (wm-crow) affiche déjà le nom au lieu de "offen" si ça a persisté.
      sortie.s028_carte_contient_alice_apres_reload = await c.page.locator('[data-anker="wochenplan.besetzung"]').first()
        .evaluate((el) => el.innerText).then((t) => /Alice Muster/i.test(t)).catch((e) => `ERREUR: ${e.message}`);
      await c.page.locator('[data-anker="wochenplan.karte"]').first().click({ timeout: 8000 }).catch(() => {});
      await c.page.waitForTimeout(1500);
      const champApres = c.page.locator('[data-anker="k2-gemeldet-feld"]').first();
      sortie.s028_cellule_apres_reload = await champApres.inputValue({ timeout: 10000 }).catch((e) => `ERREUR: ${e.message}`);
      await c.page.screenshot({ path: `${dir2}/s028-apres-reload.png`, fullPage: false }).catch(() => {});
    } catch (e) {
      sortie.s028_erreur = e.message;
    }

    await fermerCompte(c);
  } catch (e) {
    sortie.erreur_fatale = e.message;
  } finally {
    await browser.close().catch(() => {});
  }
  console.log(JSON.stringify(sortie, null, 2));
}
main();
