// ============================================================
//  TRAIN LN · STATISTIK AU MAXIMUM (ordre de Wilfrid, 22.10 14h45) —
//  p-rolle-statistiker : ouvre TOUS les ecrans accessibles a ce profil,
//  capture chaque chiffre affiche pour confrontation manuelle avec le monde
//  reel du jeu (A/B/C + Baustellen D-G posees par S1-planung).
//
//  Six ecrans du menu lateral (releve par statistik-explore-menu.mjs) :
//  Monat & Statistik, Kosten & Erlöse, Rentabilität je Baustelle,
//  Kosten-Zuordnung, Kostenmodell, Wirtschaft -- plus Lage (accueil).
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, hausInDerSeite } from "./aides.mjs";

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

const ECRANS = [
  { lien: "Lage", fichier: "01-lage" },
  { lien: "Monat & Statistik", fichier: "02-monat-statistik" },
  { lien: "Kosten & Erlöse", fichier: "03-kosten-erloese" },
  { lien: "Rentabilität je Baustelle", fichier: "04-rentabilitaet" },
  { lien: "Kosten-Zuordnung", fichier: "05-kosten-zuordnung" },
  { lien: "Kostenmodell", fichier: "06-kostenmodell" },
  { lien: "Wirtschaft", fichier: "07-wirtschaft" },
];

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const r = { konto: "p-rolle-statistiker", ecrans: {} };
  const c = await ouvrirCompte(browser, "p-rolle-statistiker", { pfad: "/" });
  const dir = dossierPreuve("STATISTIK-balayage");
  try {
    r.maison = await attendreMaison(c.page);
    r.build_servi = await buildServi(c.page);
    await c.page.waitForTimeout(1500);

    for (const ec of ECRANS) {
      const lien = c.page.locator("nav a, nav button, aside a, aside button", { hasText: ec.lien }).first();
      const present = await lien.count();
      const entree = { lien_present: present };
      if (present) {
        await lien.click();
        await c.page.waitForTimeout(2500);
        entree.titre = await c.page.locator("h1, h2, h3").first().innerText({ timeout: 3000 }).catch(() => null);
        // Capture BRUTE de tout le texte visible du corps (pour extraction
        // manuelle des chiffres ensuite -- chaque ecran a une structure trop
        // differente pour un selecteur unique).
        entree.texte_corps = await c.page.locator("main, #root, body").first().innerText({ timeout: 5000 }).catch(() => null);
        await c.page.screenshot({ path: join(dir, `${ec.fichier}.png`), fullPage: true }).catch(() => {});
      }
      r.ecrans[ec.lien] = entree;
      console.log(`-- ${ec.lien} : present=${present}`);
    }
  } catch (e) { r.erreur = e.message; r.stack = e.stack; }
  finally { await fermerCompte(c).catch(() => {}); await browser.close().catch(() => {}); }
  const pfad = join(dossierPreuve("STATISTIK-balayage"), `releve-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
