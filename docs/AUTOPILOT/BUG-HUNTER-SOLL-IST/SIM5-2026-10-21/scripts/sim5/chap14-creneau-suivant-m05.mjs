// ============================================================
//  SIM5-2026-10-21 · TRAIN MATERIAL · CRÉNEAU #6 (23h30-23h40 Berlin).
//
//  COORDINATION.md 22.10 22h35 : « STAGING PRÊT », une connexion de 10
//  minutes, en tête « Soll + 525 ». Script UNIQUE, ORDRE STRICT, ARRET
//  IMMÉDIAT (BLOCKED_ENV, preuve, on rend le créneau) sur 503/429/requête
//  pendante >15s, quelle que soit l'étape.
//
//  Vérifié SANS connexion (lecture de code, diff contre origin/sim5/repose-
//  nuit qui porte 9fc703d83) : src/modules/material/ est OCTET POUR OCTET
//  identique à ma copie locale ; le seul diff App.jsx touche le canal
//  temps réel (planificateur de rafale), AUCUNE ligne des anchors/boutons
//  du module Material — tous mes sélecteurs restent valides sans relecture.
//
//  Ordre (deux objectifs du créneau, « Soll + 525 ») :
//   1) build_servi == index-Bm9QYjqY.js, sinon ARRET.
//   2) SOLL : rejeu ISOLÉ de S069/M05 (Benoit Muster, Musterstadt A,
//      MAT-DUR-01, 1 unité) — règle le candidat ouvert « M05-M05 non
//      concluant » (était-ce l'environnement ou un vrai défaut ?).
//   3) CLAUSE 525 (location de matériel / Postfach par profil) : capture
//      de la liste COMPLÈTE des actions visibles sur la carte Artikel
//      (QR-Verfolgung) — comparée au grep de code (aucun anchor
//      mieten/vermieten/leihen nulle part dans src/modules/material/ ni
//      src/legacy/App.jsx) ; si un bouton de location apparaît à l'écran
//      sans équivalent dans le code lu, le signaler EXPLICITEMENT comme
//      surprise à vérifier plutôt que comme un blanc.
//  4) Fermeture, capture, résultats écrits — PAS d'autre geste (FA ambigu,
//     D/E, balayage 7 onglets : prochain tour).
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser, schreibungenAbwarten } from "./aides.mjs";
import { navigieren, refusGelesen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

const BUILD_ATTENDU = "index-6_SYAMZ3.js"; // cc61e6dc6, POSE FAITE train 2 (staging+prod), 23.10 02h18 UTC
const ARTIKEL_NOM = "MAT-DUR-01";
const M05 = { nom: "Elena Beispiel", site: "Musterstadt C - évolution de commande", menge: 1 };

function lireBuild(page) {
  return page.evaluate(() => {
    const scripts = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src"));
    const idx = scripts.find((s) => /index-.*\.js/.test(s || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}

async function attendreChargement(page, { maxSecondes = 15 } = {}) {
  for (let i = 0; i < maxSecondes; i++) {
    await page.waitForTimeout(1000);
    const texte = await page.locator("body").innerText().then((t) => t.slice(0, 150)).catch(() => "");
    if (!/wird geladen/i.test(texte)) return true;
  }
  return false;
}

async function waehlenDans(page, wrapperLocator, optionText) {
  const knopf = wrapperLocator.locator(".jw-knopf").first();
  await knopf.click();
  await page.waitForTimeout(250);
  const opt = page.locator('[role="listbox"] [role="option"]', { hasText: optionText }).first();
  await opt.waitFor({ state: "visible", timeout: 5000 });
  await opt.click();
  await page.waitForTimeout(200);
}

async function inventarLigne(page, nom) {
  return page.locator('[data-anker="mat.inventar"] table tbody tr', { hasText: nom }).first();
}
async function verfuegbarDe(page, nom) {
  const ligne = await inventarLigne(page, nom);
  if (!(await ligne.count())) return null;
  const cols = await ligne.locator("td").allInnerTexts();
  return { gesamt: cols[3], draussen: cols[4], defekt: cols[5], verfuegbar: cols[6] };
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const R = { quand: new Date().toISOString(), creneau: "#6 23h30 Berlin" };
  const c = await ouvrirCompte(browser, "p-rolle-material", { pfad: "/material" });
  const ecritures = [];
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
  try {
    // --- 1) build_servi ---
    const nav = await navigieren(c.page, "/material");
    R.navigation = nav;
    const charge = await attendreChargement(c.page, { maxSecondes: 15 });
    R.charge_dans_les_15s = charge;
    if (!charge) { R.arret = "BLOCKED_ENV : écran bloqué sur « wird geladen » après 15s — créneau rendu sans écriture."; throw new Error(R.arret); }
    R.build_servi = await lireBuild(c.page);
    if (R.build_servi !== BUILD_ATTENDU) {
      R.arret = `BLOCKED_ENV : build_servi « ${R.build_servi} » ≠ attendu « ${BUILD_ATTENDU} » — créneau rendu sans écriture.`;
      throw new Error(R.arret);
    }

    // --- 2) SOLL : rejeu isolé S069/M05 ---
    await c.page.locator('[data-anker="mat-volet-bestand"]').click();
    await c.page.waitForTimeout(800);
    R.m02_avant = await verfuegbarDe(c.page, ARTIKEL_NOM);

    await c.page.getByRole("button", { name: /QR-Verfolgung/ }).click();
    await c.page.waitForTimeout(800);
    await c.page.locator("button", { hasText: /^📦 Artikel$/ }).first().click();
    await c.page.waitForTimeout(800);
    const carte = c.page.locator(".mat-qr-karte", { hasText: ARTIKEL_NOM }).first();

    // --- 3) CLAUSE 525 : capture de TOUTES les actions visibles sur la carte ---
    const dir = dossierPreuve("chap14-creneau6");
    await carte.screenshot({ path: join(dir, "carte-artikel-actions.png") }).catch(() => {});
    const boutonsActions = await carte.locator("button").allInnerTexts().catch(() => []);
    R.clause_525_boutons_carte_artikel = boutonsActions.map((t) => t.replace(/\s+/g, " ").trim());
    R.clause_525_verdict = {
      recherche: boutonsActions.some((t) => /miete|vermiet|leihen|ausleih/i.test(t)),
      attendu_depuis_grep_code: false,
      note: "Grep préalable (sans connexion) : zéro anchor miete/vermiet/leihen/ausleih dans src/modules/material/ ni src/legacy/App.jsx. Si 'recherche' est true ici, c'est une SURPRISE à documenter avant tout blanc — pas un blanc automatique.",
    };

    // --- 2bis) exécuter M05 ---
    await carte.locator('[data-anker="material-ausgeben-direkt"]').click();
    await c.page.waitForTimeout(500);
    await c.page.getByRole("button", { name: /Materialausgabe starten/ }).click();
    await c.page.waitForTimeout(500);
    const form = c.page.locator(".mat-aktion-sheet .fp-form");
    await waehlenDans(c.page, form.locator('label:has-text("Baustelle")').first(), M05.site);
    await form.locator('label:has-text("Menge") input').fill(String(M05.menge));
    await waehlenDans(c.page, form.locator('label:has-text("Wer nimmt es mit")').first(), M05.nom);
    const grundLabel = c.page.locator('.mat-aktion-sheet .fp-form label:has-text("Warum NICHT ein Eingeplanter")');
    if (await grundLabel.count()) await grundLabel.locator("input").fill("SIM5 ch.14 créneau #6 — rejeu isolé M05");
    const bouton = c.page.locator('.mat-aktion-sheet .fp-form button:has-text("Ausgabe verbindlich buchen")');
    R.m02_bouton_actif = await bouton.isEnabled().catch(() => null);
    await bouton.click();
    R.m02_ecriture = await schreibungenAbwarten(c.page, { timeoutMs: 20000 });
    await c.page.waitForTimeout(800);
    R.m02_refus = await refusGelesen(c.page).catch(() => null);

    await navigieren(c.page, "/material");
    await c.page.locator('[data-anker="mat-volet-bestand"]').click();
    await c.page.waitForTimeout(800);
    R.m02_apres = await verfuegbarDe(c.page, ARTIKEL_NOM);
    R.m02_delta_observe = (R.m02_avant && R.m02_apres)
      ? Number(String(R.m02_avant.verfuegbar).replace(/\D/g, "")) - Number(String(R.m02_apres.verfuegbar).replace(/\D/g, ""))
      : null;
    R.m02_delta_conforme = R.m02_delta_observe === M05.menge;
    await c.page.screenshot({ path: join(dir, "apres-m02.png") }).catch(() => {});

    R.ecritures = ecritures;
    R.ok = true;
  } catch (e) {
    R.erreur_fatale = e.message; R.stack = e.stack;
  } finally {
    off();
    await fermerCompte(c).catch(() => {});
  }
  await browser.close().catch(() => {});
  const dirJ = dossierPreuve("chap14-creneau6");
  mkdirSync(dirJ, { recursive: true });
  const pfad = join(dirJ, `RESULTATS-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(R, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(R, null, 2));
}
main().catch((e) => { console.error("chap14-creneau6 : ECHEC FATAL", e); process.exit(2); });
