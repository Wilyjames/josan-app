// ============================================================
//  SIM5-2026-10-21 · train Fahrgemeinschaft · BALAYAGE DU MENU.
//  Lecture SEULE : ouvre p-rolle-fahrgemeinschaft, relève TOUTES les entrées
//  de menu réellement présentes dans le DOM pour ce profil (data-view),
//  sans cliquer nulle part — reconnaissance avant le balayage écran par écran.
// ============================================================
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, nouveauGeste } from "./comptes.mjs";
import { dossierPreuve, hausInDerSeite, wiederholtPruefen } from "./aides.mjs";

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  nouveauGeste("fg:balayage-menu");
  const out = {};
  try {
    const c = await ouvrirCompte(browser, "p-rolle-fahrgemeinschaft", { pfad: "/" });
    try {
      out.build_servi = await c.page.evaluate(() => {
        const scripts = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src"));
        const idx = scripts.find((s) => /index-.*\.js/.test(s || ""));
        return idx ? idx.replace(/^.*\//, "") : null;
      }).catch(() => null);
      out.pathname_initial = await c.page.evaluate(() => location.pathname);
      const attente = await wiederholtPruefen(async () => {
        const h = await c.page.evaluate(hausInDerSeite).catch(() => ({}));
        return { ok: !!h.haus, ...h };
      }, { timeoutMs: 60000, taktMs: 1000 });
      out.attente_maison = attente;
      out.texte_page = (await c.page.evaluate(() => document.body.innerText)).slice(0, 800);
      out.pathname_apres_attente = await c.page.evaluate(() => location.pathname);
      await c.page.screenshot({ path: join(dossierPreuve("fg-balayage"), "ecran-apres-connexion.png"), fullPage: false }).catch(() => {});
      out.entrees_menu_desktop = await c.page.evaluate(() => {
        const els = Array.from(document.querySelectorAll('button[data-view]'));
        return els.map((e) => ({
          id: e.getAttribute("data-view"),
          anker: e.getAttribute("data-anker"),
          texte: e.innerText.trim(),
          titre_infobulle: e.getAttribute("title"),
        }));
      });
      // Dédoublonne par id (desktop + mobbar peuvent répéter le même id)
      const parId = new Map();
      for (const e of out.entrees_menu_desktop) if (!parId.has(e.id)) parId.set(e.id, e);
      out.entrees_menu_uniques = [...parId.values()];
      out.compte_entrees_dom_total = out.entrees_menu_desktop.length;
      await c.page.screenshot({ path: join(dossierPreuve("fg-balayage"), "menu-apercu.png"), fullPage: false });
    } finally {
      await fermerCompte(c);
    }
  } catch (e) {
    out.erreur = e.message;
  } finally {
    await browser.close().catch(() => {});
  }
  writeFileSync(join(dossierPreuve("fg-balayage"), "menu-resultat.json"), JSON.stringify(out, null, 2));
  console.log(JSON.stringify(out, null, 2));
}

main().catch((e) => { console.error("fg-balayage-menu.mjs :", e.message); process.exit(2); });
