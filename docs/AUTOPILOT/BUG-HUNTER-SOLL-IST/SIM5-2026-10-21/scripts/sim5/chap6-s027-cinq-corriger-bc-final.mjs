// ============================================================
//  SIM5-2026-10-21 · CHAPITRE 6 · S027 cinq — DERNIERE PASSE : COMPLETER B/C
//  SUR KW45 ET CREER LE VENDREDI MANQUANT DE C, UN CHAMP A LA FOIS, AVEC
//  RECHARGEMENT ENTRE CHAQUE ECRITURE.
//
//  Audit complet (_audit-complet-kw45.json, ce run) : meme course deja
//  nommee pour A (voir chap6-s027-ter) touche aussi B et C, MEME AVEC un
//  rechargement entre chaque JOUR -- la collision n'est donc pas seulement
//  un probleme de cadence locale au script : d'autres lignes de la campagne
//  (vague 2 : Unterkunft, Fahrgemeinschaft, Material, Kraftstoff, QM)
//  ecrivent EN MEME TEMPS sur le MEME blob partage (COORDINATION.md, 22.10
//  07h10). Ce script corrige donc UN CHAMP a la fois, PAS une ligne entiere,
//  avec un rechargement + une relecture complete entre chaque ecriture, et
//  RETROUVE sa ligne cible par (nom attendu ou vide) + jour actif a chaque
//  fois (jamais par index numerique, qui peut deriver si un tiers ecrit).
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser, wiederholtPruefen, hausInDerSeite, fuellen, schreibungenAbwarten, waehlen } from "./aides.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

const JOURS = ["Mo", "Di", "Mi", "Do", "Fr"];

async function selectionnerKW45(page) { await waehlen(page, ".wp", ["KW", "45"], { timeoutMs: 8000 }); await page.waitForTimeout(800); }

/** Relit TOUTES les lignes (nom + jour actif, lecture legere sans ouvrir
 *  chaque Kasten) pour localiser une cible par jour + (nom attendu ou vide). */
async function trouverIndex(page, { jourAttendu, nomAttendu }) {
  const lignes = await page.evaluate(() => Array.from(document.querySelectorAll('[data-anker="wochenplan.zeile"]'))
    .map((z) => (z.querySelector(".wm-zl-name")?.textContent || "").trim()));
  // On doit ouvrir chaque candidat pour lire son jour actif (non visible dans la ligne resumee).
  for (let i = 0; i < lignes.length; i++) {
    const nomLigne = lignes[i];
    const nomOk = nomAttendu == null ? true : (nomAttendu === "" ? (nomLigne === "" || nomLigne === "(ohne Namen)") : nomLigne === nomAttendu);
    if (!nomOk) continue;
    const ligne = page.locator('[data-anker="wochenplan.zeile"]').nth(i);
    await ligne.click();
    await wiederholtPruefen(async () => ({ ok: (await page.locator("#k2-detail").count()) > 0 }), { timeoutMs: 8000, taktMs: 300 });
    const jours = await page.locator("#k2-detail .k2-days .daychip.on").allTextContents().catch(() => []);
    if (jours.includes(jourAttendu)) return i;
    await page.locator("#k2-detail .k2-close").first().click({ timeout: 5000 }).catch(() => {});
    await page.waitForTimeout(200);
  }
  return -1;
}

async function ouvrirEtLire(page, i) {
  const ligne = page.locator('[data-anker="wochenplan.zeile"]').nth(i);
  await ligne.click();
  await wiederholtPruefen(async () => ({ ok: (await page.locator("#k2-detail").count()) > 0 }), { timeoutMs: 8000, taktMs: 300 });
  return {
    nom: await page.locator("#k2-detail .k2-name").inputValue().catch(() => null),
    kunde: await page.locator('[data-anker="k2-kunde-feld"]').first().inputValue().catch(() => null),
    uhrzeit: await page.locator('[data-anker="kasten-uhrzeit"]').first().inputValue().catch(() => null),
    pnr: await page.locator('[data-anker="kasten-pnr"]').first().inputValue().catch(() => null),
    adresse: await page.locator('[data-anker="kasten-adresse"]').first().inputValue().catch(() => null),
  };
}

async function fermer(page) { await page.locator("#k2-detail .k2-close").first().click({ timeout: 5000 }).catch(() => {}); await page.waitForTimeout(300); }

/** Ecrit UN SEUL champ (type() pour le texte brut, fuellen() pour le reste),
 *  attend la persistance, ferme, RECHARGE, relit — tout sous le meme compte
 *  ouvert une fois pour tout le script (login reutilise, pas le rechargement). */
async function corrigerUnChamp(page, { jourAttendu, nomAttendu, champ, valeur, viaType }, dir, label) {
  const r = { jourAttendu, nomAttendu, champ, valeur };
  await selectionnerKW45(page);
  const idx = await trouverIndex(page, { jourAttendu, nomAttendu });
  r.index_trouve = idx;
  if (idx < 0) { r.refus = "ligne cible introuvable"; return r; }
  r.avant = await ouvrirEtLire(page, idx);

  if (champ === "nom") {
    const el = page.locator("#k2-detail .k2-name");
    await el.click(); await el.type(valeur, { delay: 50 }); await el.blur().catch(() => {});
  } else if (viaType) {
    const el = page.locator(`[data-anker="${champ}"]`).first();
    await el.click(); await el.type(valeur, { delay: 50 }); await el.blur().catch(() => {});
  } else {
    r.fuellen = await fuellen(page, champ, valeur, { timeoutMs: 8000 }).catch((e) => ({ ok: false, grund: e.message }));
  }
  await schreibungenAbwarten(page, { timeoutMs: 15000 }).catch(() => {});
  await page.waitForTimeout(700);
  r.juste_apres = await ouvrirEtLire(page, idx);
  await page.screenshot({ path: join(dir, `${label}.png`), fullPage: false }).catch(() => {});
  await fermer(page);

  await page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
  await wiederholtPruefen(async () => { const h = await page.evaluate(hausInDerSeite); return { ok: h.haus }; }, { timeoutMs: 90000, taktMs: 500 });
  await selectionnerKW45(page);
  const idx2 = await trouverIndex(page, { jourAttendu, nomAttendu: nomAttendu === "" ? valeur && champ === "nom" ? valeur : "" : nomAttendu });
  r.index_apres_reload = idx2;
  if (idx2 >= 0) { r.apres_reload = await ouvrirEtLire(page, idx2); await fermer(page); }
  return r;
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const dir = dossierPreuve("S027-cinq-fix-BC");
  const out = { konto: "p-rolle-einsatzleiter", quand: new Date().toISOString(), resultats: [] };
  const c = await ouvrirCompte(browser, "p-rolle-einsatzleiter", { pfad: "/plan" });
  const ecritures = [];
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
  try {
    await wiederholtPruefen(async () => { const h = await c.page.evaluate(hausInDerSeite); return { ok: h.haus }; }, { timeoutMs: 90000, taktMs: 500 });

    // --- 1) La ligne de C vendredi a DEJA ete creee et nommee par le run
    //     precedent de ce meme script (tue a la correction suivante pour un
    //     bug de recherche de ligne, pas de creation) : ne pas la recreer.
    out.creation_C_vendredi = "deja faite par le run precedent (nom confirme 'Musterstadt C - évolution de commande')";

    // --- 2) Corriger chaque champ manquant, un par un, avec rechargement entre chaque. ---
    const CORRECTIONS = [
      { jourAttendu: "Mi", nomAttendu: "", champ: "nom", valeur: "Musterstadt C - évolution de commande" },
      { jourAttendu: "Do", nomAttendu: "", champ: "nom", valeur: "Musterstadt C - évolution de commande" },
      { jourAttendu: "Fr", nomAttendu: "Musterstadt C - évolution de commande", champ: "k2-kunde-feld", valeur: "KUNDE-MUSTER" },
      { jourAttendu: "Di", nomAttendu: "Musterstadt B - imprévus", champ: "kasten-pnr", valeur: "SIM-B", viaType: true },
      { jourAttendu: "Mi", nomAttendu: "Musterstadt B - imprévus", champ: "kasten-uhrzeit", valeur: "08:00-16:30", viaType: true },
      { jourAttendu: "Do", nomAttendu: "Musterstadt B - imprévus", champ: "k2-kunde-feld", valeur: "KUNDE-MUSTER" },
      { jourAttendu: "Fr", nomAttendu: "Musterstadt B - imprévus", champ: "kasten-uhrzeit", valeur: "08:00-16:30", viaType: true },
    ];
    for (const corr of CORRECTIONS) {
      const r = await corrigerUnChamp(c.page, corr, dir, `${corr.nomAttendu.replace(/[^A-Za-z]/g, "")}-${corr.jourAttendu}-${corr.champ.replace(/[^A-Za-z0-9]/g, "")}`);
      out.resultats.push(r);
      console.log(`${corr.nomAttendu} ${corr.jourAttendu} champ=${corr.champ} : index=${r.index_trouve} apres_reload=${JSON.stringify(r.apres_reload)}`);
    }

    // Puis re-faire pnr+kunde manquants sur B-Do et B-Fr (deux champs par ligne, l'un apres l'autre).
    const CORRECTIONS2 = [
      { jourAttendu: "Do", nomAttendu: "Musterstadt B - imprévus", champ: "kasten-pnr", valeur: "SIM-B", viaType: true },
      { jourAttendu: "Fr", nomAttendu: "Musterstadt B - imprévus", champ: "kasten-pnr", valeur: "SIM-B", viaType: true },
    ];
    for (const corr of CORRECTIONS2) {
      const r = await corrigerUnChamp(c.page, corr, dir, `${corr.nomAttendu.replace(/[^A-Za-z]/g, "")}-${corr.jourAttendu}-${corr.champ.replace(/[^A-Za-z0-9]/g, "")}-bis`);
      out.resultats.push(r);
      console.log(`${corr.nomAttendu} ${corr.jourAttendu} champ=${corr.champ} (bis) : index=${r.index_trouve} apres_reload=${JSON.stringify(r.apres_reload)}`);
    }

    out.ecritures = ecritures;
  } catch (e) {
    out.erreur_en_cours_de_route = e.message;
  } finally {
    off();
    await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
  const pfad = join(dir, `S027-cinq-fix-BC-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  mkdirSync(dir, { recursive: true });
  writeFileSync(pfad, JSON.stringify(out, null, 2) + "\n");
  console.log("ECRIT:", pfad);
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
