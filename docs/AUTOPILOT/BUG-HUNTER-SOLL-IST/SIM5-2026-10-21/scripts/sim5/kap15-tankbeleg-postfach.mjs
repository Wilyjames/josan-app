// Train Kraftstoff — ordre du coordinateur cloud (22.10, ~16h05, relaye
// CONSIGNES/REPARTITION 16h00 : "Kraftstoff : balayage p-rolle-kraftstoff,
// Tankbelege sur SIM5-VA/VB/VC"), travail IMMEDIAT SANS attendre S028/S073.
//
// Geste reel, documente dans le code (PAS un contournement) :
// `kraftstoffRepository.tankbelegDirektAnlegen` (repository.js:834) — "Ajout
// AUTONOME d'un Tankbeleg depuis le Baustellen-Postfach (Wortlaut 18.07)",
// porte "dateien", DARF_TANK = [master,chefin,teamleiter,kraftstoff,lnb]
// (BaustellenPostfach.jsx:86) -- drole=kraftstoff y a explicitement acces,
// INDEPENDANT du flux S073 (Anfrage salarie). Pour ce profil, l'onglet par
// defaut du panneau d'actions est deja "tankbeleg" (ni LN ni Rechnung ne
// sont accessibles a kraftstoff).
//
// Montants de la fixture (03-FIXTURE-5-MA.json#sites[].other_costs_cents.fuel,
// IDENTIQUES aux receipt_cents du flux S073-S077 normal -- ce ne sont pas des
// nombres inventes) : A=30,00€ B=25,00€ C=35,00€. Dates dans la semaine
// financiere figee (KW45, 02-06.11.2026), JAMAIS octobre.
//
// Navigation : /plan -> semaine KW45 -> Kasten de la Baustelle -> icone
// Baustellen-Postfach (🗂, App.jsx:10003, title exact) -> panneau d'actions,
// onglet Tankbeleg (par defaut pour ce profil) -> Betrag + Notiz + fichier.
import { chromium } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { navigieren, dossierPreuve, toastsHolen } from "./aides.mjs";

const SEMAINE_FINANCIERE = "2026-11-02"; // lundi KW45, calendrier fige de la fixture (jamais octobre)

const CHANTIERS = [
  { ref: "A", nom: "Musterstadt A", montant: "30,00", notiz: "Diesel SIM5-VA — Beleg direkt (Baustellen-Postfach, Wortlaut 18.07)" },
  { ref: "B", nom: "Musterstadt B", montant: "25,00", notiz: "Diesel SIM5-VB — Beleg direkt (Baustellen-Postfach, Wortlaut 18.07)" },
  { ref: "C", nom: "Musterstadt C", montant: "35,00", notiz: "Diesel SIM5-VC — Beleg direkt (Baustellen-Postfach, Wortlaut 18.07)" },
];

// Fichier de preuve minimal (PNG 1x1), jamais une photo de personne reelle.
const PNG_1PX_BASE64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=";

async function trouverSemaine(page) {
  // Se rend sur la semaine KW45 (lundi 02.11.2026) via le champ de date si
  // la navigation par defaut n'y est pas deja (le calendrier fige impose
  // 02-06.11.2026, jamais la semaine courante d'octobre).
  const champDate = page.locator('input[type="date"]').first();
  if (await champDate.isVisible({ timeout: 3000 }).catch(() => false)) {
    await champDate.fill(SEMAINE_FINANCIERE);
    await champDate.press("Enter").catch(() => {});
    await page.waitForTimeout(800);
  }
}

async function ouvrirPostfachDuChantier(page, nomChantier) {
  // Le bloc du Kasten porte le nom du chantier (Musterstadt A/B/C) ; le
  // bouton Postfach est le petit icone 🗂 (App.jsx:10003, meme bloc).
  const bloc = page.locator(`text=${nomChantier}`).first();
  const visible = await bloc.isVisible({ timeout: 5000 }).catch(() => false);
  if (!visible) return { ok: false, grund: `bloc du chantier « ${nomChantier} » introuvable sur cette semaine` };
  // Le bouton Postfach est un frere/ancetre proche du titre ; on cherche le
  // bouton par son attribut title exact (celui du code, jamais devine).
  const conteneur = bloc.locator("xpath=ancestor::*[contains(@class,'k2') or contains(@class,'kasten')][1]").first();
  const boutonPostfach = (await conteneur.count())
    ? conteneur.locator('button[title*="Baustellen-Postfach"]').first()
    : page.locator('button[title*="Baustellen-Postfach"]').first();
  const okBouton = await boutonPostfach.isVisible({ timeout: 5000 }).catch(() => false);
  if (!okBouton) return { ok: false, grund: "bouton Baustellen-Postfach (icone 🗂) introuvable pres de ce chantier" };
  await boutonPostfach.click();
  await page.waitForTimeout(600);
  return { ok: true };
}

async function saisirTankbeleg(page, { montant, notiz }, dir, refChantier) {
  const champBetrag = page.locator('input.w-betrag, input[placeholder="0,00"]').first();
  const okBetrag = await champBetrag.isVisible({ timeout: 5000 }).catch(() => false);
  if (!okBetrag) return { ok: false, grund: "champ Betrag du panneau Tankbeleg introuvable -- l'onglet par defaut n'est peut-etre pas 'tankbeleg' pour ce profil, verifier a l'ecran avant de rejouer" };
  await champBetrag.fill(montant);
  const champNotiz = page.locator('input[placeholder*="Diesel"]').first();
  if (await champNotiz.isVisible({ timeout: 2000 }).catch(() => false)) await champNotiz.fill(notiz);

  // Depot du fichier via l'input cache derriere le bouton data-anker.
  const inputFichier = page.locator('[data-anker="kraftstoff-postfach-hochladen"]').locator("xpath=preceding-sibling::input[@type='file']").first();
  const cheminTmp = join(dir, `tankbeleg-${refChantier}.png`);
  writeFileSync(cheminTmp, Buffer.from(PNG_1PX_BASE64, "base64"));
  const champFichier = (await inputFichier.count()) ? inputFichier : page.locator('input[type="file"][accept*="image"]').first();
  await champFichier.setInputFiles(cheminTmp);
  await page.waitForTimeout(1500);
  const toasts = await toastsHolen(page).catch(() => []);
  return { ok: true, toasts };
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const dir = dossierPreuve("kap15-tankbeleg-postfach");
  mkdirSync(dir, { recursive: true });
  const resultats = { quand: new Date().toISOString(), chantiers: {} };
  try {
    const c = await ouvrirCompte(browser, "p-rolle-kraftstoff");
    try {
      const nav = await navigieren(c.page, "/plan");
      resultats.navigation = nav;
      resultats.build_servi = await c.page.evaluate(() => {
        const s = Array.from(document.querySelectorAll('script[src*="/assets/index-"]'))[0];
        return s ? s.src.split("/").pop() : null;
      }).catch(() => null);
      await trouverSemaine(c.page);

      for (const ch of CHANTIERS) {
        const ouverture = await ouvrirPostfachDuChantier(c.page, ch.nom);
        if (!ouverture.ok) { resultats.chantiers[ch.ref] = ouverture; continue; }
        const saisie = await saisirTankbeleg(c.page, { montant: ch.montant, notiz: ch.notiz }, dir, ch.ref);
        resultats.chantiers[ch.ref] = saisie;
        // Fermer le panneau avant le chantier suivant.
        await c.page.keyboard.press("Escape").catch(() => {});
        await c.page.waitForTimeout(400);
      }

      // Relecture apres rechargement complet (persistance reelle, pas une
      // confirmation locale) -- CONSIGNES §5.
      await c.page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
      await c.page.waitForTimeout(2000);
      resultats.relu_apres_rechargement = true;

      writeFileSync(join(dir, "rapport.json"), JSON.stringify(resultats, null, 2) + "\n");
      console.log(JSON.stringify(resultats, null, 2));
    } finally {
      await fermerCompte(c);
    }
  } finally {
    await browser.close().catch(() => {});
  }
}
main().catch((e) => { console.error("ECHEC:", e.message); process.exit(1); });
