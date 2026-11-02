// ============================================================
//  T15 · LES ORACLES NUMÉRIQUES — relevé du MOIS FINANCIER (2026-11).
//  Mesure seule. Aucune écriture, aucun objet créé, aucune donnée posée.
//  On relève : le mois affiché, l'état du bouton « › » (mois suivant) et
//  son libellé, puis les nombres réellement LUS pour M01-M05 / SIM-A/B/C.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, STAGING } from "../sim5/comptes.mjs";
import { ankommen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const arg = (n, d = null) => { const i = process.argv.indexOf(`--${n}`); return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : d; };
const KONTO = arg("konto", "p-rolle-master");
const SORTIE = join(import.meta.dirname, "..", "..", "evidence", "t15-oracles");
mkdirSync(SORTIE, { recursive: true });

const MA_SIM5 = ["Alice Muster", "Benoit Muster", "Cem Muster", "Daria Muster", "Elena Beispiel"];

/** L'état du mois affiché + le bouton « mois suivant » (libellé, actif ?). */
const moisEtat = () => {
  const boutons = Array.from(document.querySelectorAll("main button"));
  const suivant = boutons.find((b) => (b.innerText || "").trim() === "›");
  const precedent = boutons.find((b) => (b.innerText || "").trim() === "‹");
  const m = document.querySelector("main.main") || document.querySelector("main");
  const txt = (m?.innerText || "");
  // le libellé du mois courant est entre ‹ et › dans l'en-tête
  const lab = (txt.match(/‹\s*([A-Za-zäöüÄÖÜ]+\s+\d{4})\s*›/) || [])[1] || null;
  return {
    pfad: location.pathname,
    mois_affiche: lab,
    suivant: suivant ? { present: true, actif: !suivant.disabled, cible: suivant.getAttribute("aria-label") || null } : { present: false },
    precedent: precedent ? { present: true, actif: !precedent.disabled, cible: precedent.getAttribute("aria-label") || null } : { present: false },
  };
};

/** Le contenu principal : texte + tableaux (jamais la barre de menu). */
const contenu = () => {
  const m = document.querySelector("main.main") || document.querySelector("main");
  return {
    texte: (m?.innerText || "").replace(/\s+/g, " ").trim().slice(0, 3500),
    tableaux: Array.from(document.querySelectorAll("main table")).map((t) => ({
      entetes: Array.from(t.querySelectorAll("thead th")).map((x) => (x.innerText || "").trim()),
      total_lignes: t.querySelectorAll("tbody tr").length,
      lignes: Array.from(t.querySelectorAll("tbody tr")).map((tr) => Array.from(tr.querySelectorAll("td,th")).map((td) => (td.innerText || "").trim())),
    })),
  };
};

const releve = { konto: KONTO, staging: STAGING, horodatage: new Date().toISOString(), build: null, ma_sim5_cherches: MA_SIM5, ecrans: [] };
const executablePath = resoudreCheminChromium();
const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
let c = null;
try {
  c = await ouvrirCompte(browser, KONTO);
  const { page } = c;
  releve.arrivee = await ankommen(page, STAGING, "/");
  releve.build = await page.evaluate(() => (Array.from(document.querySelectorAll("script[src]")).map((x) => x.src).find((u) => /index-[\w-]+\.js/.test(u)) || "").match(/index-[\w-]+\.js/)?.[0] || null);
  console.log("build servi :", releve.build);

  for (const [label, nom] of [["Monat & Statistik", "monat"], ["Lohn-Monat", "lohnmonat"], ["Rentabilität je Baustelle", "rentab"]]) {
    const bloc = { menu: label, nom, passages: [] };
    const loc = page.locator("nav.side-nav button, nav.side-nav a").filter({ hasText: new RegExp(`^\\s*${label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*$`) }).first();
    await loc.click(); await page.waitForTimeout(2800);

    // passage 1 : le mois tel qu'il s'ouvre
    let etat = await page.evaluate(moisEtat);
    bloc.passages.push({ passage: "ouverture", ...etat, ...(await page.evaluate(contenu)) });
    console.log(`  ${nom} : ouvre sur « ${etat.mois_affiche} » ; « › » ${etat.suivant.present ? (etat.suivant.actif ? `ACTIF -> ${etat.suivant.cible}` : "DÉSACTIVÉ (aucun mois suivant)") : "absent"}`);

    // passage 2 : on avance tant que « › » est actif, jusqu'à 3 fois
    for (let i = 0; i < 3 && etat.suivant.present && etat.suivant.actif; i++) {
      await page.locator("main button").filter({ hasText: /^›$/ }).first().click();
      await page.waitForTimeout(2800);
      etat = await page.evaluate(moisEtat);
      bloc.passages.push({ passage: `avance-${i + 1}`, ...etat, ...(await page.evaluate(contenu)) });
      console.log(`  ${nom} : avancé sur « ${etat.mois_affiche} » ; « › » ${etat.suivant.actif ? "encore actif" : "DÉSACTIVÉ"}`);
    }
    releve.ecrans.push(bloc);
  }
} catch (e) { releve.erreur = e.message; console.error("ERREUR :", e.message); }
finally { if (c) await fermerCompte(c).catch(() => {}); await browser.close().catch(() => {}); }

const f = join(SORTIE, `oracles-mois-${KONTO}-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
writeFileSync(f, JSON.stringify(releve, null, 1));
console.log("relevé écrit :", f);
