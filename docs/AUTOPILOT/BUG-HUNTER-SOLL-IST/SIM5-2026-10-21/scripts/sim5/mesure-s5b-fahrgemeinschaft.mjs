// ============================================================
//  SIM5-2026-10-21 · RE-MESURE 24.10 · LIGNE S5B — p-rolle-fahrgemeinschaft
//  SEUL compte de cette ligne (repartage d2 du 24.10).
//
//  Chapitre 13 (S064 Vorschläge, S065 Fahrten à la main, S066/Probleme
//  « Fahrer ausgefallen », S067 trajets décidés + Statistik), les 5 DEP-
//  fahrgemeinschaft-M0x, et la part de X16/X12/X18 sur CET écran.
//  Lecture seule sauf là où le contrat demande un geste d'exercice.
// ============================================================
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { klicken, toastsHolen, refusGelesen } from "./aides.mjs";

const RUN_DIR = join(new URL(".", import.meta.url).pathname, "..", "..");
const OUT_DIR = join(RUN_DIR, "REMESURE-24-10", "S5B");
const EVIDENCE_DIR = join(OUT_DIR, "evidence");

function dir(id) {
  const d = join(EVIDENCE_DIR, String(id).replace(/[^A-Za-z0-9_.-]/g, "_"));
  mkdirSync(d, { recursive: true });
  return d;
}

async function capturePage(page, id, nom) {
  const d = dir(id);
  const p = join(d, `${nom}.png`);
  await page.screenshot({ path: p, fullPage: true }).catch(() => {});
  return p;
}

async function texteOnglet(page) {
  return page.evaluate(() => {
    const root = document.querySelector(".fg-bereich");
    return root ? root.innerText.slice(0, 4000) : "(.fg-bereich introuvable)";
  });
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const resultats = { quand: new Date().toISOString(), konto: "p-rolle-fahrgemeinschaft", onglets: {} };
  let c;
  try {
    c = await ouvrirCompte(browser, "p-rolle-fahrgemeinschaft");
    const { page } = c;

    // ---- Entrer sur l'écran Fahrgemeinschaft par le menu ----
    const nav = await klicken(page, "menue-eintrag-fahrgemeinschaft").catch((e) => ({ ok: false, grund: e.message }));
    resultats.navigation_menu = nav;
    await page.waitForTimeout(1200);
    const refusNav = await refusGelesen(page).catch(() => null);
    resultats.refus_apres_navigation = refusNav || null;
    const presentFg = await page.evaluate(() => !!document.querySelector(".fg-bereich")).catch(() => false);
    resultats.ecran_fahrgemeinschaft_present = presentFg;
    if (!presentFg) {
      resultats.cause_blocage = "l'écran .fg-bereich ne s'est pas posé après le clic du menu (voir capture et refus)";
      await capturePage(page, "BLOCAGE", "ecran-apres-clic-menu");
    } else {
      // ---- Les cinq onglets, dans l'ordre du cahier ----
      const onglets = [
        ["vorschlaege", "fg.reiter-vorschlaege"],
        ["fahrten", "fg.reiter-fahrten"],
        ["nichtoptimiert", "fg.reiter-nichtoptimiert"],
        ["probleme", "fg.reiter-probleme"],
        ["statistik", "fg.reiter-statistik"],
      ];
      for (const [seg, anker] of onglets) {
        const r = await klicken(page, anker).catch((e) => ({ ok: false, grund: e.message }));
        await page.waitForTimeout(800);
        const capture = await capturePage(page, `S5B-${seg}`, "desktop-1440");
        const texte = await texteOnglet(page);
        resultats.onglets[seg] = { clic: r, capture, texte_1440: texte };
      }

      // ---- DEP-fahrgemeinschaft-M01..M05 : chaque M0x apparaît-il, avec
      //      quel objet, dans Fahrten/entschieden/Probleme ? ----
      const texteGlobal = Object.values(resultats.onglets).map((o) => o.texte_1440 || "").join("\n---\n");
      resultats.dep_fahrgemeinschaft = {};
      for (const m of ["M01", "M02", "M03", "M04", "M05"]) {
        resultats.dep_fahrgemeinschaft[m] = { mentionne_texte_brut: texteGlobal.includes(m) };
      }

      // ---- X16 : 375 px sur l'onglet Fahrten (le plus chargé en formulaire) ----
      await klicken(page, "fg.reiter-fahrten").catch(() => {});
      await page.waitForTimeout(500);
      await page.setViewportSize({ width: 375, height: 900 });
      await page.waitForTimeout(500);
      resultats.x16_375px = { capture: await capturePage(page, "X16-375PX", "fahrten-375px") };
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.waitForTimeout(400);

      // ---- X12 : persistance des Regeln (Statistik) après rechargement ----
      await klicken(page, "fg.reiter-statistik").catch(() => {});
      await page.waitForTimeout(600);
      const regelnAvant = await page.evaluate(() => {
        const el = document.querySelector(".uk-fakten");
        return el ? el.innerText : null;
      });
      await page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
      await page.waitForTimeout(2500);
      const presentApresReload = await page.evaluate(() => !!document.querySelector(".side, nav.side, aside.side")).catch(() => false);
      resultats.x12_persistance = { presentApresReload, note: "session/maison relue après rechargement ; relire aussi les Regeln une fois revenu sur Statistik" };
      if (presentApresReload) {
        const navRetour = await klicken(page, "menue-eintrag-fahrgemeinschaft").catch((e) => ({ ok: false, grund: e.message }));
        await page.waitForTimeout(800);
        await klicken(page, "fg.reiter-statistik").catch(() => {});
        await page.waitForTimeout(600);
        const regelnApres = await page.evaluate(() => {
          const el = document.querySelector(".uk-fakten");
          return el ? el.innerText : null;
        });
        resultats.x12_persistance.regeln_avant = regelnAvant;
        resultats.x12_persistance.regeln_apres = regelnApres;
        resultats.x12_persistance.navRetour = navRetour;
        resultats.x12_persistance.capture = await capturePage(page, "X12-PERSIST", "statistik-apres-reload");
      }

      // ---- Chapitre 29, part de S5B sur ce compte : menu/recherche/favoris + Mein Konto / cloche ----
      const sucheOk = await klicken(page, "schale-suche-oeffnen").catch((e) => ({ ok: false, grund: e.message }));
      await page.waitForTimeout(600);
      resultats.chapitre29 = { recherche: sucheOk, recherche_capture: await capturePage(page, "CH29", "recherche-ouverte") };
      await page.keyboard.press("Escape").catch(() => {});
      await page.waitForTimeout(300);

      const navKonto = await klicken(page, "menue-eintrag-konto").catch((e) => ({ ok: false, grund: e.message }));
      await page.waitForTimeout(1000);
      const presentKonto = await page.evaluate(() => !!document.querySelector('[data-anker="konto.benachrichtigungen"], [data-anker="konto-eigene-akte"]')).catch(() => false);
      resultats.chapitre29.mein_konto = { navKonto, presentKonto };
      if (presentKonto) {
        resultats.chapitre29.mein_konto.capture = await capturePage(page, "CH29", "mein-konto");
        const benachrichtigungenPresent = await page.evaluate(() => !!document.querySelector('[data-anker="konto.benachrichtigungen"]')).catch(() => false);
        resultats.chapitre29.mein_konto.benachrichtigungen_present = benachrichtigungenPresent;
      }
    }
  } catch (e) {
    resultats.erreur_fatale = e.message;
  } finally {
    if (c) await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
  mkdirSync(OUT_DIR, { recursive: true });
  const rapport = join(OUT_DIR, "mesure-brute.json");
  writeFileSync(rapport, JSON.stringify(resultats, null, 2) + "\n");
  console.log(`rapport écrit : ${rapport}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().then(() => process.exit(0)).catch((e) => { console.error(`mesure-s5b-fahrgemeinschaft.mjs : ${e.message}`); process.exit(2); });
}
