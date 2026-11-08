// ============================================================
//  SIM5-2026-10-21 · CRENEAU 23.10 03h06 UTC — planifier UNE Schicht a
//  Alice Muster (M01), sur un chantier existant, KW45 (semaine en
//  cours), heures 08:00-16:30. Un seul sujet du jeu, un seul geste ;
//  aucun autre nom touche.
//
//  Etape 1 (lecture, "avant") : cartographie de TOUS les Kasten/jour
//  actifs A..G sur KW45, Lu-Ve -- uhrzeit + lignes personne existantes,
//  pour choisir un creneau qui ne touche personne d'autre :
//    - prefere un jour dont l'uhrzeit est DEJA "08:00-16:30" (ajouter
//      Alice n'y change rien pour les autres) ;
//    - sinon, un jour dont AUCUNE ligne personne n'existe encore (poser
//      l'uhrzeit n'affecte alors personne).
//  Etape 2 (ecriture) : .btn-addp -> k2-funktion ("150 SA", fonction
//  deja utilisee pour Alice dans ce jeu) -> NamensWahl k2-gemeldet
//  "Alice Muster" ; si necessaire, kasten-uhrzeit "08:00-16:30" (SEUL si
//  le jour choisi n'avait personne avant).
//  Etape 3 (lecture, "apres") : fermeture, RECHARGEMENT COMPLET,
//  reouverture, relecture -- la Schicht doit apparaitre avec son nom et
//  ses heures.
//  Etape 4 : verifie (sans y toucher) si une Bestaetigung est necessaire
//  pour qu'elle "apparaisse" cote MA (/unbest, ub.zeilen).
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser, wiederholtPruefen, hausInDerSeite, waehlen } from "./aides.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

const NOM = "Alice Muster";
const FONKTION = "150 SA";
const HEURES_VOULUES = "08:00-16:30";
const SITES = ["A", "B", "C", "D", "E", "F", "G"];
const DAYS_S = ["Mo", "Di", "Mi", "Do", "Fr"];

async function selectionnerKW45(page) { await waehlen(page, ".wp", ["KW", "45"], { timeoutMs: 8000 }); await page.waitForTimeout(800); }

async function listerLignes(page) {
  return page.evaluate(() => Array.from(document.querySelectorAll('[data-anker="wochenplan.zeile"]'))
    .map((z, i) => ({ i, nom: (z.querySelector(".wm-zl-name")?.textContent || "").trim() })));
}

async function ouvrirParIndex(page, i) {
  await page.locator('[data-anker="wochenplan.zeile"]').nth(i).click();
  return wiederholtPruefen(async () => ({ ok: (await page.locator("#k2-detail").count()) > 0 }), { timeoutMs: 8000, taktMs: 300 });
}

async function fermerDetail(page) {
  await page.locator("#k2-detail .k2-close").first().click({ timeout: 5000 }).catch(() => {});
  await page.waitForTimeout(250);
}

async function lireEtatKasten(page) {
  return page.evaluate(() => {
    const bi = document.querySelector('#k2-detail [data-anker="kasten.duplizieren"]')?.getAttribute("data-id") || null;
    const jours = Array.from(document.querySelectorAll("#k2-detail .k2-days .daychip.on")).map((d) => d.textContent.trim());
    const uhrzeit = document.querySelector('#k2-detail [data-anker="kasten-uhrzeit"]')?.value || "";
    const funktions = Array.from(document.querySelectorAll('#k2-detail [data-anker="k2-funktion"]')).map((s) => ({
      zeile: s.getAttribute("data-zeile"), valeur: s.value || "",
    }));
    const gemeldets = Array.from(document.querySelectorAll('#k2-detail [data-anker="k2-gemeldet"] [data-anker="k2-gemeldet-feld"]')).map((s) => ({
      zeile: s.closest('[data-anker="k2-gemeldet"]')?.getAttribute("data-zeile"), valeur: (s.value || "").trim(),
    }));
    return { bi: bi != null ? Number(bi) : null, jours, uhrzeit, nPersonnes: funktions.length, funktions, gemeldets };
  });
}

async function fonctionChoisir(page, { kasten, zeile }, fonction, { timeoutMs = 8000 } = {}) {
  const sel = page.locator(`#k2-detail [data-anker="k2-funktion"][data-kasten="${kasten}"][data-zeile="${zeile}"]`).first();
  await sel.waitFor({ state: "visible", timeout: timeoutMs });
  await sel.selectOption(fonction).catch((e) => ({ erreur: e.message }));
  await sel.evaluate((el) => el.dispatchEvent(new Event("change", { bubbles: true }))).catch(() => {});
  const relu = await sel.inputValue().catch(() => null);
  return { ok: relu === fonction, valeur_relue: relu };
}

async function namensWahlChoisir(page, { kasten, zeile }, nom, { timeoutMs = 8000 } = {}) {
  const conteneur = page.locator(`#k2-detail [data-anker="k2-gemeldet"][data-kasten="${kasten}"][data-zeile="${zeile}"]`).first();
  const feld = conteneur.locator('[data-anker="k2-gemeldet-feld"]');
  await feld.waitFor({ state: "visible", timeout: timeoutMs });
  await feld.click();
  await feld.press("Control+A").catch(() => {});
  await feld.press("Delete").catch(() => {});
  await feld.type(nom, { delay: 45 });
  const liste = conteneur.locator('[data-anker="k2-gemeldet-zeile"]');
  const trouve = await wiederholtPruefen(async () => {
    const n = await liste.count();
    for (let i = 0; i < n; i++) { const t = (await liste.nth(i).innerText().catch(() => "")).trim(); if (t.startsWith(nom)) return { ok: true, i }; }
    return { ok: false };
  }, { timeoutMs: 5000, taktMs: 200 });
  if (!trouve.ok) return { ok: false, grund: `« ${nom} » absent de la liste NamensWahl`, texte_liste: await liste.allTextContents().catch(() => []) };
  await liste.nth(trouve.i).click({ timeout: timeoutMs });
  await feld.blur().catch(() => {});
  const relu = await feld.inputValue().catch(() => null);
  return { ok: relu === nom, valeur_relue: relu };
}

async function captureCadree(page, chemin) {
  const box = await page.locator("#k2-detail").boundingBox().catch(() => null);
  if (box) await page.screenshot({ path: chemin, clip: box }).catch(() => {});
  else await page.screenshot({ path: chemin, fullPage: false }).catch(() => {});
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const dir = dossierPreuve("M01-SCHICHT");
  const out = { quand_debut: new Date().toISOString(), nom: NOM, heures_voulues: HEURES_VOULUES };
  const ecritures = [];
  const erreursConsole = [];

  const c = await ouvrirCompte(browser, "p-rolle-einsatzleiter", { pfad: "/plan" });
  c.page.on("console", (msg) => { if (msg.type() === "error") erreursConsole.push({ horodatage: new Date().toISOString(), texte: msg.text().slice(0, 500) }); });
  c.page.on("pageerror", (err) => { erreursConsole.push({ horodatage: new Date().toISOString(), texte: String(err).slice(0, 500) }); });
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });

  try {
    await wiederholtPruefen(async () => { const h = await c.page.evaluate(hausInDerSeite); return { ok: h.haus }; }, { timeoutMs: 90000, taktMs: 500 });
    out.build_servi = await c.page.evaluate(() => {
      const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.getAttribute("src"));
      const idx = s.find((x) => /index-.*\.js/.test(x || ""));
      return idx ? idx.replace(/^.*\//, "") : null;
    }).catch(() => null);

    await selectionnerKW45(c.page);

    // --- Etape 1 : cartographie "avant" -- tous les Kasten A..G, Lu-Ve. ---
    out.cartographie_avant = [];
    const lignes = await listerLignes(c.page);
    for (const l of lignes) {
      const site = SITES.find((s) => l.nom.includes(`Musterstadt ${s} -`));
      if (!site) continue;
      const ouvert = await ouvrirParIndex(c.page, l.i);
      if (!ouvert.ok) { out.cartographie_avant.push({ i: l.i, nom: l.nom, erreur: "k2-detail ne s'ouvre pas" }); continue; }
      const etat = await lireEtatKasten(c.page);
      out.cartographie_avant.push({ i: l.i, nom: l.nom, site, ...etat });
      await fermerDetail(c.page);
    }

    // --- Choix du creneau : (a) uhrzeit deja 08:00-16:30, (b) sinon jour sans personne. ---
    const dejaBonneHeure = out.cartographie_avant.find((e) => (e.uhrzeit || "").replace(/\s+/g, "") === HEURES_VOULUES.replace(/\s+/g, "") && !e.erreur);
    const videDePersonne = out.cartographie_avant.find((e) => !e.erreur && (e.nPersonnes || 0) === 0 && (e.jours || []).length > 0);
    const cible = dejaBonneHeure || videDePersonne;
    out.creneau_choisi = cible ? { i: cible.i, nom: cible.nom, bi: cible.bi, jours: cible.jours, uhrzeit_avant: cible.uhrzeit, methode: dejaBonneHeure ? "uhrzeit_deja_bonne" : "jour_sans_personne" } : null;

    if (!cible) {
      out.statut = "NON_EXERCE";
      out.raison = "aucun Kasten/jour KW45 A..G ne porte deja l'heure 08:00-16:30 et aucun n'est totalement libre de personne -- poser cette heure ailleurs toucherait un autre nom. Rien invente, rien force.";
      await c.page.screenshot({ path: join(dir, "aucun-creneau-sans-impact.png"), fullPage: false }).catch(() => {});
    } else {
      // --- Etape 2 : ecriture. ---
      await ouvrirParIndex(c.page, cible.i);
      const bi = cible.bi;
      const pi = cible.nPersonnes || 0; // prochaine ligne vide

      if (!dejaBonneHeure) {
        const champ = c.page.locator('#k2-detail [data-anker="kasten-uhrzeit"]').first();
        await champ.click({ timeout: 5000 });
        await champ.press("Control+A").catch(() => {});
        await champ.press("Delete").catch(() => {});
        await champ.type(HEURES_VOULUES, { delay: 30 });
        await champ.blur().catch(() => {});
        out.uhrzeit_ecrite = await champ.inputValue().catch(() => null);
        await c.page.waitForTimeout(300);
      }

      await c.page.locator("#k2-detail .btn-addp").first().click({ timeout: 8000 });
      await c.page.waitForTimeout(250);
      const rf = await fonctionChoisir(c.page, { kasten: bi, zeile: pi }, FONKTION);
      const rn = await namensWahlChoisir(c.page, { kasten: bi, zeile: pi }, NOM);
      out.geste = { fonction: rf, nom: rn };
      await c.page.waitForTimeout(500);

      out.toasts = await c.page.locator('[data-testid="toast"]').allTextContents().catch(() => []);
      await captureCadree(c.page, join(dir, "apres-geste.png"));
      out.kasten_juste_apres = await lireEtatKasten(c.page);

      await fermerDetail(c.page);

      // --- Etape 3 : rechargement complet, relecture "apres". ---
      await c.page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
      await wiederholtPruefen(async () => { const h = await c.page.evaluate(hausInDerSeite); return { ok: h.haus }; }, { timeoutMs: 90000, taktMs: 500 });
      await selectionnerKW45(c.page);
      const lignesApres = await listerLignes(c.page);
      const ligneApres = lignesApres.find((l) => l.nom === cible.nom);
      if (ligneApres) {
        await ouvrirParIndex(c.page, ligneApres.i);
        out.kasten_apres_reload = await lireEtatKasten(c.page);
        await captureCadree(c.page, join(dir, "apres-reload.png"));
        await fermerDetail(c.page);
      } else {
        out.kasten_apres_reload = { erreur: "ligne introuvable apres reload" };
      }

      const gemeldetApresReload = (out.kasten_apres_reload?.gemeldets || []).find((g) => Number(g.zeile) === pi)?.valeur || null;
      const uhrzeitApresReload = out.kasten_apres_reload?.uhrzeit || null;
      out.schicht_apparait = gemeldetApresReload === NOM;
      out.heures_correctes = (uhrzeitApresReload || "").replace(/\s+/g, "") === HEURES_VOULUES.replace(/\s+/g, "");
      out.statut = out.schicht_apparait ? (out.heures_correctes ? "EXERCE" : "EXERCE_HEURES_NON_CONFORMES") : "ECHEC_NON_PERSISTANT";

      // --- Etape 4 : la Schicht a-t-elle besoin d'une Bestaetigung pour "apparaitre" cote MA ? Constat seul, aucune action. ---
      await c.page.locator('[data-anker="menue-oeffnen"]').first().click({ timeout: 5000 }).catch(() => {});
      await c.page.waitForTimeout(300);
      await c.page.locator('button[data-view="unbest"]').first().click({ timeout: 5000 }).catch(() => {});
      await c.page.waitForTimeout(800);
      await selectionnerKW45(c.page);
      const ligneUnbest = c.page.locator(".ub-row", { hasText: NOM });
      out.bestaetigung_constat = {
        apparait_dans_wer_hat_nicht_bestaetigt: (await ligneUnbest.count().catch(() => 0)) > 0,
        note: "constat seul -- aucun geste de confirmation joue ici, conformement a la consigne 'dis-le, sans contourner'.",
      };
      await c.page.screenshot({ path: join(dir, "unbest-constat.png"), fullPage: false, clip: { x: 0, y: 0, width: 700, height: 400 } }).catch(() => {});
    }

    out.ecritures = ecritures;
    out.erreurs_console = erreursConsole;
    out.quand_fin = new Date().toISOString();
  } catch (e) {
    out.erreur_fatale = e.message;
    out.pile = e.stack;
    await c.page.screenshot({ path: join(dir, "echec.png"), fullPage: true }).catch(() => {});
  } finally {
    off();
    await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
  mkdirSync(dir, { recursive: true });
  const pfad = join(dir, `m01-schicht-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(out, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(out, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
