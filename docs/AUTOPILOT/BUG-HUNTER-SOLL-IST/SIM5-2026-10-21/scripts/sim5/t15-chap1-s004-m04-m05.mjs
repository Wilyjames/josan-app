// ============================================================
//  T15 · CHAPITRE 1 · S004 — M04 (Daria), M05 (Elena) : les sept espaces.
//  Patron repris de chap1-s004-m01.mjs (M01 déjà PASS), pour les deux
//  dernières instances NOT_RUN du chapitre 1.
// ============================================================
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen } from "./aides.mjs";
import { writeFileSync } from "node:fs";
import { join } from "node:path";

const ONGLETS = ["heute", "plan", "stunden", "chat", "material", "antr", "profil"];
const CIBLES = [{ m: "M04", konto: "p-sim5-m04" }, { m: "M05", konto: "p-sim5-m05" }];

async function mesurer(browser, { m, konto }) {
  const r = { konto, m, id: `S004-${m}` };
  try {
    const c = await ouvrirCompte(browser, konto, { pfad: "/" });
    const attente = await wiederholtPruefen(async () => {
      const h = await c.page.evaluate(() => ({ haus: !!document.querySelector(".maapp, nav.tabbar"), profilwahl: !!document.querySelector(".pw-h1"), formular: !!document.querySelector("form input[type=password]") }));
      return { ok: h.haus || h.profilwahl, ...h };
    }, { timeoutMs: 90000, taktMs: 1500 });
    r.connexion = attente;
    if (attente.profilwahl && !attente.haus) {
      const tuiles = await c.page.locator("button.pw-tile").count();
      r.profilwahl_tuiles = tuiles;
      if (tuiles >= 1) {
        await c.page.locator("button.pw-tile").first().click();
        await wiederholtPruefen(async () => ({ ok: await c.page.evaluate(() => !!document.querySelector(".maapp, nav.tabbar")) }), { timeoutMs: 30000, taktMs: 1000 });
      }
    }
    const texteMaison = await c.page.evaluate(() => (document.querySelector(".maapp, nav.tabbar") || document.body).innerText.slice(0, 300)).catch(() => "");
    r.texte_maison = texteMaison.replace(/\s+/g, " ").trim();
    const dir = dossierPreuve(r.id);
    await c.page.screenshot({ path: join(dir, "heute.png"), clip: { x: 0, y: 0, width: 375, height: 200 } }).catch(() => {});

    r.onglets = {};
    for (const o of ONGLETS) {
      await c.page.evaluate((pfad) => { history.pushState({}, "", pfad); window.dispatchEvent(new PopStateEvent("popstate")); }, `/ma/${o}`);
      await c.page.waitForTimeout(1200);
      const etat = await c.page.evaluate(() => ({ pfad: location.pathname, vide: document.body.innerText.trim().length < 20 }));
      r.onglets[o] = etat;
      await c.page.screenshot({ path: join(dir, `onglet-${o}.png`), clip: { x: 0, y: 0, width: 375, height: 300 } }).catch(() => {});
    }
    // N02 : profil propre, pas de fuite d'une autre identité (nom attendu dans le profil)
    await c.page.evaluate((pfad) => { history.pushState({}, "", pfad); window.dispatchEvent(new PopStateEvent("popstate")); }, `/ma/profil`);
    await c.page.waitForTimeout(1000);
    r.profil_texte = (await c.page.evaluate(() => document.body.innerText.slice(0, 400)).catch(() => "")).replace(/\s+/g, " ").trim();
    await fermerCompte(c);
  } catch (e) {
    r.erreur = e.message;
  }
  return r;
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const sortie = [];
  try {
    for (const cible of CIBLES) {
      const r = await mesurer(browser, cible);
      sortie.push(r);
      const dirJ = dossierPreuve("S004-journal");
      writeFileSync(join(dirJ, `${cible.m}-${new Date().toISOString().replace(/[:.]/g, "-")}.json`), JSON.stringify(r, null, 2) + "\n");
    }
  } finally {
    await browser.close().catch(() => {});
  }
  console.log(JSON.stringify(sortie, null, 2));
}
main();
