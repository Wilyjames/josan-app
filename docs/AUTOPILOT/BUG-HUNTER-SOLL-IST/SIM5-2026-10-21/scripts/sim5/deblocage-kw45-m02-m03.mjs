// ============================================================
//  SIM5-2026-10-21 · REMESURE-24-10 · S1 (bureau) · déblocage KW45
//
//  Demande de d2 (23h50 UTC) : S1B mesure 0 Einsatz pour M01/M02/M03 à
//  KW45. Ce script tente, sous p-rolle-einsatzleiter (mon périmètre), un
//  geste réel d'affectation pour M02 (Benoit Muster, site A, fonction
//  100 SI) et M03 (Cem Muster, site B, fonction 150 SA), conformément à
//  la fixture (03-FIXTURE-5-MA.json), pour voir si la même cause que
//  M01 (quals manquantes, cf. kapitel-06.json) se reproduit.
//  Lecture + geste réel sur objets d'exercice de la campagne — aucune
//  purge, aucun effet hors fixture.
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

async function attendreChargement(page, motif = /Lädt/i, timeoutMs = 60000) {
  const deadline = Date.now() + timeoutMs;
  let texte = "";
  while (Date.now() < deadline) {
    texte = await page.evaluate(() => (document.body.innerText || "")).catch(() => "");
    if (texte && !motif.test(texte.slice(0, 60))) break;
    await page.waitForTimeout(1000);
  }
  return texte;
}

async function selectionnerKW45(page) {
  const wahl = page.getByLabel(/Woche wählen/i).first();
  await wahl.click({ timeout: 10000 });
  await page.waitForTimeout(400);
  await page.getByRole("option", { name: /KW\s*45/i }).first().click({ timeout: 10000 });
  await page.waitForTimeout(2500);
}

async function carteDansBaustelle(page, texteBaustelle, texteBaustelleSuivante) {
  const tete = page.getByText(texteBaustelle, { exact: true }).first();
  await tete.scrollIntoViewIfNeeded().catch(() => {});
  const boxTete = await tete.boundingBox().catch(() => null);
  let boxSuivante = null;
  if (texteBaustelleSuivante) {
    const suivante = page.getByText(texteBaustelleSuivante, { exact: true }).first();
    boxSuivante = await suivante.boundingBox().catch(() => null);
  }
  const cartes = page.locator('[data-anker="wochenplan.karte"]');
  const n = await cartes.count();
  for (let i = 0; i < n; i++) {
    const c = cartes.nth(i);
    const box = await c.boundingBox().catch(() => null);
    if (!box || !boxTete) continue;
    if (box.y >= boxTete.y - 5 && (!boxSuivante || box.y < boxSuivante.y)) {
      return c;
    }
  }
  return null;
}

async function tenterAffectation(page, dir, { nomRecherche, nomComplet, indexChamp, tagCapture }) {
  const resultat = {};
  const champs = page.locator('[data-anker="k2-gemeldet-feld"]');
  resultat.nb_champs = await champs.count().catch(() => -1);
  const champ = champs.nth(indexChamp);
  await champ.waitFor({ timeout: 15000 });
  resultat.avant = await champ.inputValue().catch(() => null);
  await champ.click({ timeout: 5000 });
  await champ.fill(nomRecherche);
  await page.waitForTimeout(800);
  const option = page.getByRole("option", { name: new RegExp(nomComplet, "i") }).first();
  resultat.option_visible = await option.isVisible().catch(() => false);
  if (resultat.option_visible) {
    await option.click({ timeout: 5000 });
    await page.waitForTimeout(1500);
  }
  resultat.apres_choix = await champ.inputValue().catch(() => null);
  // Chercher une alerte de blocage visible à proximité (texte "kann nicht eingeplant werden")
  resultat.alerte_blocage = await page.evaluate(() => {
    const el = Array.from(document.querySelectorAll("*")).find(
      (e) => e.children.length === 0 && /kann nicht eingeplant werden/i.test(e.textContent || "")
    );
    return el ? el.closest("div")?.innerText?.slice(0, 600) || el.textContent : null;
  }).catch((e) => `ERREUR: ${e.message}`);
  await page.screenshot({ path: `${dir}/${tagCapture}.png`, fullPage: true }).catch(() => {});
  return resultat;
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const sortie = { quand: new Date().toISOString(), staging: STAGING };
  const dir = dossierPreuve("deblocage-kw45-m02-m03");
  try {
    const c = await ouvrirCompte(browser, "p-rolle-einsatzleiter", { pfad: "/plan" });
    await attendreChargement(c.page);
    sortie.build_servi = await lireBuild(c.page).catch(() => null);
    await selectionnerKW45(c.page);
    sortie.entete_kw45 = await c.page.evaluate(() => (document.body.innerText || "").slice(0, 120)).catch(() => "");

    // --- M02 (Benoit Muster, site A, fonction 100 SI) : 2e champ de la 1re carte A ---
    try {
      const carteA = c.page.locator('[data-anker="wochenplan.karte"]').first();
      await carteA.click({ timeout: 8000 });
      await c.page.waitForTimeout(1500);
      sortie.m02 = await tenterAffectation(c.page, dir, {
        nomRecherche: "Benoit",
        nomComplet: "Benoit Muster",
        indexChamp: 1,
        tagCapture: "m02-apres-choix",
      });
    } catch (e) {
      sortie.m02_erreur = e.message;
    }

    // Revenir à la liste (fermer le Kasten) avant de chercher la carte B
    await c.page.goto(`${STAGING}/plan`, { waitUntil: "domcontentloaded", timeout: 90000 });
    await attendreChargement(c.page);
    await selectionnerKW45(c.page);

    // --- M03 (Cem Muster, site B, fonction 150 SA) : 1re carte du bloc Musterstadt B ---
    try {
      const carteB = await carteDansBaustelle(c.page, "Musterstadt B - imprévus", "Musterstadt C - évolution de commande");
      sortie.carteB_trouvee = !!carteB;
      if (carteB) {
        await carteB.click({ timeout: 8000 });
        await c.page.waitForTimeout(1500);
        sortie.m03 = await tenterAffectation(c.page, dir, {
          nomRecherche: "Cem",
          nomComplet: "Cem Muster",
          indexChamp: 0,
          tagCapture: "m03-apres-choix",
        });
      }
    } catch (e) {
      sortie.m03_erreur = e.message;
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
