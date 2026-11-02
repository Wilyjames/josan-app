// ============================================================
//  SIM5-2026-10-21 · CHAPITRE 6 · S027 ter — COMPLETER LES 5 KASTEN DE A SUR
//  KW45, UN A LA FOIS, AVEC RECHARGEMENT ENTRE CHAQUE.
//
//  Mesure du 22.10 (ce run) : creer les 5 jours de A en boucle rapide, dans
//  LA MEME session, a laisse des champs tronques de facon DIFFERENTE sur
//  chaque ligne (voir evidence/S027-bis-KW45/… et l'audit _diag-audit-kw45) —
//  exactement le piege deja nomme ce matin (« debounce de sauvegarde +
//  rechargement trop rapproches, chaque site cree seul a reussi »). Ce
//  script COMPLETE chaque ligne deja ouverte (le Kasten existe, le jour est
//  deja geplant) un champ manquant a la fois, et RECHARGE APRES CHAQUE
//  LIGNE avant de passer a la suivante — jamais deux ecritures rapprochees.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser, wiederholtPruefen, hausInDerSeite, fuellen, schreibungenAbwarten, waehlen } from "./aides.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

// Ce qu'il manque sur chaque ligne de A, d'apres l'audit (indices stables :
// `week.blocks` n'est pas trie, l'ordre d'affichage suit l'ordre de creation).
const A_TITRE = "Musterstadt A - déroulement nominal";
const CIBLES = [
  { i: 0, jour: "Mo", nom: null, kunde: "KUNDE-MUSTER", uhrzeit: null, pnr: "SIM-A" },
  { i: 1, jour: "Di", nom: A_TITRE, kunde: null, uhrzeit: "08:00-16:30", pnr: "SIM-A" },
  { i: 2, jour: "Mi", nom: A_TITRE, kunde: null, uhrzeit: "08:00-16:30", pnr: "SIM-A" },
  { i: 4, jour: "Fr", nom: null, kunde: null, uhrzeit: null, pnr: "SIM-A" },
];

async function selectionnerKW45(page) {
  await waehlen(page, ".wp", ["KW", "45"], { timeoutMs: 8000 });
  await page.waitForTimeout(800);
}

async function lireLigne(page, i) {
  const ligne = page.locator('[data-anker="wochenplan.zeile"]').nth(i);
  await ligne.click();
  await wiederholtPruefen(async () => ({ ok: (await page.locator("#k2-detail").count()) > 0 }), { timeoutMs: 8000, taktMs: 300 });
  const v = {
    nom: await page.locator("#k2-detail .k2-name").inputValue().catch(() => null),
    kunde: await page.locator('[data-anker="k2-kunde-feld"]').first().inputValue().catch(() => null),
    uhrzeit: await page.locator('[data-anker="kasten-uhrzeit"]').first().inputValue().catch(() => null),
    pnr: await page.locator('[data-anker="kasten-pnr"]').first().inputValue().catch(() => null),
    adresse: await page.locator('[data-anker="kasten-adresse"]').first().inputValue().catch(() => null),
    jour_actif: await page.locator("#k2-detail .k2-days .daychip.on").allTextContents().catch(() => []),
  };
  return v;
}

async function fermerLigne(page) {
  await page.locator("#k2-detail .k2-close").first().click({ timeout: 5000 }).catch(() => {});
  await page.waitForTimeout(300);
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const dir = dossierPreuve("S027-ter-completer-A");
  const out = { konto: "p-rolle-einsatzleiter", quand: new Date().toISOString(), resultats: [] };
  const c = await ouvrirCompte(browser, "p-rolle-einsatzleiter", { pfad: "/plan" });
  const ecritures = [];
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
  try {
    await wiederholtPruefen(async () => { const h = await c.page.evaluate(hausInDerSeite); return { ok: h.haus }; }, { timeoutMs: 90000, taktMs: 500 });
    out.build_servi = await c.page.evaluate(() => {
      const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.getAttribute("src"));
      const idx = s.find((x) => /index-.*\.js/.test(x || ""));
      return idx ? idx.replace(/^.*\//, "") : null;
    }).catch(() => null);

    for (const cible of CIBLES) {
      const r = { cible };
      await selectionnerKW45(c.page);
      r.avant = await lireLigne(c.page, cible.i);
      if (cible.nom) { const nomChamp = c.page.locator("#k2-detail .k2-name"); await nomChamp.click(); await nomChamp.fill(cible.nom); await nomChamp.blur().catch(() => {}); await c.page.waitForTimeout(300); }
      if (cible.kunde) { r.kunde_fuellen = await fuellen(c.page, "k2-kunde-feld", cible.kunde, { timeoutMs: 8000 }).catch((e) => ({ ok: false, grund: e.message })); }
      if (cible.uhrzeit) { r.uhrzeit_fuellen = await fuellen(c.page, "kasten-uhrzeit", cible.uhrzeit, { timeoutMs: 8000 }).catch((e) => ({ ok: false, grund: e.message })); }
      if (cible.pnr) { r.pnr_fuellen = await fuellen(c.page, "kasten-pnr", cible.pnr, { timeoutMs: 8000 }).catch((e) => ({ ok: false, grund: e.message })); }
      await schreibungenAbwarten(c.page, { timeoutMs: 20000 }).catch(() => {});
      await c.page.waitForTimeout(1000);
      r.juste_apres = await lireLigne(c.page, cible.i);
      await c.page.screenshot({ path: join(dir, `ligne-${cible.i}-juste-apres.png`), fullPage: false }).catch(() => {});
      await fermerLigne(c.page);

      // RECHARGEMENT COMPLET avant la ligne suivante — c'est le correctif.
      await c.page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
      await wiederholtPruefen(async () => { const h = await c.page.evaluate(hausInDerSeite); return { ok: h.haus }; }, { timeoutMs: 90000, taktMs: 500 });
      await selectionnerKW45(c.page);
      r.apres_reload = await lireLigne(c.page, cible.i);
      await fermerLigne(c.page);

      out.resultats.push(r);
      console.log(`ligne ${cible.i} (${cible.jour}) : apres_reload=${JSON.stringify(r.apres_reload)}`);
    }

    out.ecritures = ecritures;
  } catch (e) {
    out.erreur_en_cours_de_route = e.message;
  } finally {
    off();
    await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
  const pfad = join(dir, `S027-ter-completer-A-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  mkdirSync(dir, { recursive: true });
  writeFileSync(pfad, JSON.stringify(out, null, 2) + "\n");
  console.log("ECRIT:", pfad);
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
