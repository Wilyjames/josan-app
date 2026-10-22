// ============================================================
//  TRAIN LN · STATISTIK AU MAXIMUM — reconnaissance du menu complet du
//  profil p-rolle-statistiker avant de mesurer chaque ecran un par un.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, hausInDerSeite } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

async function attendreMaison(page) {
  const deadline = Date.now() + 90000;
  let h = await page.evaluate(hausInDerSeite).catch(() => ({}));
  while (!h.haus && !h.profilwahl && !h.formular && Date.now() < deadline) {
    await page.waitForTimeout(500);
    h = await page.evaluate(hausInDerSeite).catch(() => ({}));
  }
  return h;
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const r = {};
  const c = await ouvrirCompte(browser, "p-rolle-statistiker", { pfad: "/" });
  const dir = dossierPreuve("STATISTIK-menu");
  try {
    r.maison = await attendreMaison(c.page);
    await c.page.waitForTimeout(2000);
    // Les liens de navigation laterale (menu principal gauche).
    r.liens_nav = await c.page.locator("nav a, nav button, aside a, aside button").evaluateAll((els) =>
      els.map((e) => ({ texte: (e.textContent || "").replace(/\s+/g, " ").trim(), href: e.getAttribute("href") || null }))
        .filter((x) => x.texte));
    await c.page.screenshot({ path: join(dir, "accueil-statistiker.png"), fullPage: true }).catch(() => {});
  } catch (e) { r.erreur = e.message; r.stack = e.stack; }
  finally { await fermerCompte(c).catch(() => {}); await browser.close().catch(() => {}); }
  const pfad = join(dossierPreuve("STATISTIK-menu"), `releve-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(r, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
