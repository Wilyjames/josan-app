// ============================================================
//  SIM5-2026-10-21 · CHAPITRE 11 (TRAIN FUHRPARK) · EXPLORATION D'ÉTAT.
//  Ouvre p-rolle-fuhrpark, visite chaque vue du module Fuhrpark, journalise
//  ce qui est trouvé (sans rien écrire). Sert à juger l'état du monde avant
//  de jouer les gestes réels.
// ============================================================
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, STAGING, resoudreCheminChromium } from "./comptes.mjs";
import { navigieren, hausInDerSeite, wiederholtPruefen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { dossierPreuve } from "./aides.mjs";

const RUN_DIR = join(new URL(".", import.meta.url).pathname.replace(/^\/([A-Za-z]):/, "$1:"), "..", "..");

const VUES = (process.argv[2] ? process.argv[2].split(",") : ["fzliste", "fzfuehrerschein", "fzzuord", "fzprotokoll", "fzpostfach", "fzadac", "fzwartung", "fzereignis", "fzversicherung", "fzkosten", "fzfahrten"]);

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const resultats = {};
  try {
    const c = await ouvrirCompte(browser, "p-rolle-fuhrpark");
    for (const v of VUES) {
      const r = await navigieren(c.page, `/${v}`);
      await wiederholtPruefen(async () => {
        const n = await c.page.evaluate(() => document.body.innerText.length).catch(() => 0);
        return { ok: n > 500, n };
      }, { timeoutMs: 15000, taktMs: 500 });
      await c.page.waitForTimeout(600);
      const info = await c.page.evaluate((view) => {
        const body = document.body.innerText || "";
        const main = document.querySelector("main, .content, .app-main, [data-view]");
        return {
          pathname: location.pathname,
          bodyLen: body.length,
          hasFuhrparkWord: /fuhrpark/i.test(body),
          dataViewEl: !!document.querySelector(`[data-view="${view}"]`),
          mainTag: main ? main.tagName : null,
          mainText: main ? main.innerText.slice(0, 1500) : null,
          navText: (document.querySelector("nav.side-nav") || {}).innerText || null,
        };
      }, v).catch((e) => ({ error: String(e) }));
      const refus = await c.page.evaluate(() => { const e = document.querySelector(".jg-err,[role=alert]"); return e ? e.textContent : null; }).catch(() => null);
      resultats[v] = { nav: r, info, refus };
      console.log(`== ${v} == nav=${JSON.stringify(r)} hasFuhrparkWord=${info.hasFuhrparkWord} dataViewEl=${info.dataViewEl} bodyLen=${info.bodyLen}`);
      console.log(`   mainText: ${(info.mainText || "").replace(/\s+/g, " ").slice(0, 300)}`);
      const dir = dossierPreuve(`chap11-explore-${v}`);
      await c.page.screenshot({ path: join(dir, "vue.png"), fullPage: true }).catch(() => {});
    }
    await fermerCompte(c);
  } finally {
    await browser.close().catch(() => {});
  }
  const dir = join(RUN_DIR, "evidence", "chap11-explore");
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "resultats.json"), JSON.stringify(resultats, null, 2) + "\n");
  console.log("ecrit:", join(dir, "resultats.json"));
}

main().catch((e) => { console.error("chap11-explore:", e.message); process.exit(2); });
