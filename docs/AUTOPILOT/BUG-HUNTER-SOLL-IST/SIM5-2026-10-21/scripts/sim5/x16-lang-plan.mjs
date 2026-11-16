// ============================================================
//  SIM5-2026-10-21 · X16-LANG/M0x (DEMANDES-MA.jsonl, delegue par S5) —
//  Ecran Mitarbeiter « Mein Plan / Naechste Schicht » (onglet Plan) releve
//  en entier (innerText) dans la langue DU DOSSIER du salarie (jamais
//  changee a la main), a 1440 px PUIS a 375 px. Pour chaque largeur :
//  htmlLang de <html>, tout libelle reste en allemand (candidat), tout
//  texte qui semble deborder de son cadre (scrollWidth > clientWidth sur un
//  echantillon de blocs), toute action du bureau absente a 375.
//
//  Lecture seule, un compte a la fois. Usage : node x16-lang-plan.mjs <compte>
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve } from "./aides.mjs";
import { fensterSchliessen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const COMPTE = process.argv[2] || "p-sim5-m01";

function lireBuild(page) {
  return page.evaluate(() => {
    const scripts = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src"));
    const idx = scripts.find((s) => /index-.*\.js/.test(s || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}

async function cliquerOnglet(page, ankerAttr, { timeoutMs = 45000, taktMs = 1000 } = {}) {
  const onglet = page.locator(`[data-anker="${ankerAttr}"]`);
  const spaeter = page.getByRole("button", { name: /Später einrichten/ });
  const debut = Date.now();
  while (Date.now() - debut < timeoutMs) {
    await fensterSchliessen(page).catch(() => {});
    if (await onglet.count().then((n) => n > 0).catch(() => false)) {
      try { await onglet.first().click({ timeout: 5000 }); await page.waitForTimeout(600); return { ok: true, attente_ms: Date.now() - debut }; }
      catch { /* reboucle */ }
    }
    if (await spaeter.count().then((n) => n > 0).catch(() => false)) { await spaeter.first().click().catch(() => {}); await page.waitForTimeout(300); continue; }
    await page.waitForTimeout(taktMs);
  }
  return { ok: false, attente_ms: Date.now() - debut };
}

// Mots allemands de la coque qui NE doivent PAS rester tels quels dans une
// langue autre que de : un echantillon des libelles les plus visibles de
// l'onglet Plan (pas un dictionnaire complet -- un indice, pas un verdict).
const MOTS_ALLEMANDS_SURVEILLES = ["Woche", "Baustelle", "Einsatz", "Schicht", "Bestätigen", "Ablehnen", "PSA"];

async function releverLargeur(page, largeur, resultat) {
  await page.setViewportSize({ width: largeur, height: 900 });
  await page.waitForTimeout(500);
  resultat.htmlLang = await page.evaluate(() => document.documentElement.lang);
  resultat.corps_texte = await page.locator(".macontent").first().innerText().then((t) => t.slice(0, 3000)).catch((e) => `erreur: ${e.message}`);
  resultat.mots_allemands_presents = MOTS_ALLEMANDS_SURVEILLES.filter((m) => (resultat.corps_texte || "").includes(m));
  // Echantillon de debordement : les blocs .mcard / .kf-item les plus visibles.
  resultat.debordements = await page.evaluate(() => {
    const els = Array.from(document.querySelectorAll(".macontent .mcard, .macontent .kf-item, .macontent h2, .macontent h3")).slice(0, 25);
    return els.map((el) => ({
      texte: (el.textContent || "").trim().slice(0, 60),
      scrollWidth: el.scrollWidth, clientWidth: el.clientWidth,
      deborde: el.scrollWidth > el.clientWidth + 2,
    })).filter((e) => e.deborde);
  }).catch(() => []);
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const r = { quand: new Date().toISOString(), compte: COMPTE };
  const c = await ouvrirCompte(browser, COMPTE, { pfad: "/" });
  const dir = dossierPreuve("X16-LANG-" + COMPTE);
  try {
    r.build_servi = await lireBuild(c.page);
    r.nav = await cliquerOnglet(c.page, "ma-tab-plan");
    r["1440px"] = {};
    await releverLargeur(c.page, 1440, r["1440px"]);
    await c.page.screenshot({ path: join(dir, "plan-1440px.png"), fullPage: false }).catch(() => {});
    r["375px"] = {};
    await releverLargeur(c.page, 375, r["375px"]);
    await c.page.screenshot({ path: join(dir, "plan-375px.png"), fullPage: true }).catch(() => {});
  } catch (e) { r.erreur_fatale = e.message; }
  finally { await fermerCompte(c); await browser.close().catch(() => {}); }

  const dirJ = dossierPreuve("X16-LANG-journal");
  mkdirSync(dirJ, { recursive: true });
  const pfad = join(dirJ, `${COMPTE}-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(r, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
