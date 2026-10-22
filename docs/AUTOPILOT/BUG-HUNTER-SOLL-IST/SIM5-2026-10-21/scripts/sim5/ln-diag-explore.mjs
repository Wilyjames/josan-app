// ============================================================
//  TRAIN LN · diagnostic d'exploration (pas une mesure) — un seul passage,
//  avant d'écrire les scripts de chapitre réels. N'écrit RIEN de nouveau dans
//  l'app au-delà de ce que le chargement fait déjà. Ouvre chaque compte prêté
//  (projektmanager, lnb, statistiker) sur l'écran utile et relève l'état réel.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, hausInDerSeite } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

async function buildServi(page) {
  return page.evaluate(() => {
    const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.getAttribute("src"));
    const idx = s.find((x) => /index-.*\.js/.test(x || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}

/** Attend jusqu'à 90 s que la maison soit posée (pas « Wird geladen »),
 *  comme fumee.mjs#essaiCompte — sinon on lit un sol qui charge encore. */
async function attendreMaison(page) {
  const deadline = Date.now() + 90000;
  let h = await page.evaluate(hausInDerSeite).catch(() => ({}));
  while (!h.haus && !h.profilwahl && !h.formular && Date.now() < deadline) {
    await page.waitForTimeout(500);
    h = await page.evaluate(hausInDerSeite).catch(() => ({}));
  }
  return h;
}

async function explorerProjektmanager(browser) {
  const r = { konto: "p-rolle-projektmanager" };
  const c = await ouvrirCompte(browser, "p-rolle-projektmanager", { pfad: "/projekte" });
  try {
    r.maison = await attendreMaison(c.page);
    r.build_servi = await buildServi(c.page);
    await navigieren(c.page, "/projekte");
    await c.page.waitForTimeout(2000);
    r.projets = await c.page.locator('[data-anker="projekte.projekt"]').evaluateAll((els) => els.map((e) => (e.textContent || "").replace(/\s+/g, " ").trim()));
    r.titre_visible = await c.page.locator('[data-anker="projekte"]').count();
    r.pm_projekt_anlegen_bouton_present = await c.page.locator('[data-anker="pm-projekt-anlegen"]').count();
    const dir = dossierPreuve("_diag-chap5-projekte");
    await c.page.screenshot({ path: join(dir, "projekte-liste.png"), fullPage: false }).catch((e) => { r.capture_erreur = e.message; });
    // Chercher un champ de création (texte visible)
    r.texte_page = await c.page.evaluate(() => (document.querySelector("main, .app, body").innerText || "").slice(0, 1500)).catch(() => null);
  } catch (e) { r.erreur = e.message; }
  finally { await fermerCompte(c).catch(() => {}); }
  return r;
}

async function explorerLnb(browser) {
  const r = { konto: "p-rolle-lnb" };
  const c = await ouvrirCompte(browser, "p-rolle-lnb", { pfad: "/ln" });
  try {
    r.maison = await attendreMaison(c.page);
    r.build_servi = await buildServi(c.page);
    await navigieren(c.page, "/ln");
    await c.page.waitForTimeout(2000);
    r.ln_schirm_present = await c.page.locator('[data-anker="ln"], .sec').count();
    // L'onglet LNW-Vorbereitung est un bouton texte, pas une ancre (vu dans la source).
    const btn = c.page.locator("button", { hasText: "LNW-Vorbereitung" }).first();
    r.bouton_lnw_present = await btn.count();
    if (await btn.count()) {
      await btn.click();
      await c.page.waitForTimeout(1500);
      r.lnw_schirm_present = await c.page.locator('[data-anker="lnw.schirm"]').count();
      const sel = c.page.locator('[data-anker="lnw.baustelle-waehlen"]');
      r.baustelle_select_present = await sel.count();
      if (await sel.count()) {
        r.options = await sel.locator("option").evaluateAll((els) => els.map((e) => e.textContent.trim()));
      }
      r.leer_message = await c.page.locator('[data-anker="lnw.leer"]').innerText({ timeout: 2000 }).catch(() => null);
    }
    const dir = dossierPreuve("_diag-chap17-ln");
    await c.page.screenshot({ path: join(dir, "ln-lnw.png"), fullPage: false }).catch((e) => { r.capture_erreur = e.message; });
    r.texte_page = await c.page.evaluate(() => (document.querySelector("main, .app, body").innerText || "").slice(0, 1500)).catch(() => null);
  } catch (e) { r.erreur = e.message; }
  finally { await fermerCompte(c).catch(() => {}); }
  return r;
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const out = {};
  try {
    out.projektmanager = await explorerProjektmanager(browser);
    out.lnb = await explorerLnb(browser);
  } finally { await browser.close().catch(() => {}); }
  const dir = dossierPreuve("_diag-chap5-chap17");
  const pfad = join(dir, `diag-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(out, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(out, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
