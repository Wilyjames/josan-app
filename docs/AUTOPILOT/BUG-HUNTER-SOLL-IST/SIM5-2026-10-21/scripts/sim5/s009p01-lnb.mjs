// ============================================================
//  TRAIN LN · S009.P01 (volet LN-Management, laissé partiel par S1) —
//  p-rolle-lnb, /ln, onglet LNW-Vorbereitung : la sélection retrouve-t-elle
//  KUNDE-MUSTER et son modèle (FWD) ?
//  Aussi : relevé de dépendance pour les chapitres 17/18/19 (le même écran).
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, hausInDerSeite } from "./aides.mjs";
import { navigieren, refusGelesen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

async function attendreMaison(page) {
  const deadline = Date.now() + 90000;
  let h = await page.evaluate(hausInDerSeite).catch(() => ({}));
  while (!h.haus && !h.profilwahl && !h.formular && Date.now() < deadline) {
    await page.waitForTimeout(500);
    h = await page.evaluate(hausInDerSeite).catch(() => ({}));
  }
  return h;
}
async function buildServi(page) {
  return page.evaluate(() => {
    const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.getAttribute("src"));
    const idx = s.find((x) => /index-.*\.js/.test(x || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const r = { konto: "p-rolle-lnb" };
  const c = await ouvrirCompte(browser, "p-rolle-lnb", { pfad: "/ln" });
  const dir = dossierPreuve("S009-P01-lnb");
  try {
    r.maison = await attendreMaison(c.page);
    r.build_servi = await buildServi(c.page);
    await navigieren(c.page, "/ln");
    await c.page.waitForTimeout(2000);
    const btn = c.page.locator("button", { hasText: "LNW-Vorbereitung" }).first();
    r.bouton_lnw_present = await btn.count();
    if (await btn.count()) {
      await btn.click();
      await c.page.waitForTimeout(2000);
      r.lnw_schirm_present = await c.page.locator('[data-anker="lnw.schirm"]').count();
      // JosanWahl n'est PAS un <select> natif (src/modules/gemeinsam/
      // JosanWahl.jsx) : un bouton "jw-knopf" ouvre une feuille "jw-blatt"
      // (portail sur document.body) dont chaque ligne est un
      // button[role=option]. On l'ouvre et on LIT, jamais selectOption.
      const bouton = c.page.locator('[data-anker="lnw.baustelle-waehlen"]');
      r.baustelle_select_present = await bouton.count();
      await bouton.click();
      await c.page.waitForTimeout(600);
      const feuille = c.page.locator('[data-anker="lnw.baustelle-waehlen.blatt"]');
      r.feuille_presente = await feuille.count();
      // Attente patiente et répétée (jamais un seul relevé) : la liste des
      // Baustellen se peuple depuis plan_woche_lesen, lent sous la charge
      // actuelle.
      let options = [];
      let texteVide = null;
      for (let i = 0; i < 10; i++) {
        options = await feuille.locator('button[role="option"]').evaluateAll((els) => els.map((e) => e.textContent.trim()));
        texteVide = await feuille.locator(".jw-leer-text").innerText({ timeout: 500 }).catch(() => null);
        if (options.length > 0 || texteVide) break;
        await c.page.waitForTimeout(2000);
      }
      r.options_baustelle = options;
      r.feuille_texte_vide = texteVide;
      r.kunde_muster_dans_les_options = options.some((o) => /KUNDE-MUSTER/i.test(o));
      r.leer_message = await c.page.locator('[data-anker="lnw.leer"]').innerText({ timeout: 2000 }).catch(() => null);
      await c.page.screenshot({ path: join(dir, "lnw-vorbereitung.png"), fullPage: true }).catch(() => {});
    }
    r.refus = await refusGelesen(c.page).catch(() => null);
  } catch (e) { r.erreur = e.message; r.stack = e.stack; }
  finally { await fermerCompte(c).catch(() => {}); await browser.close().catch(() => {}); }
  const pfad = join(dossierPreuve("S009-P01-lnb"), `releve-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(r, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
