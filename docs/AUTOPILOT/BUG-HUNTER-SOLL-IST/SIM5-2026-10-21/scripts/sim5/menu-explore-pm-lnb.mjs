// ============================================================
//  TRAIN LN · balayage general (ordre 5) — reconnaissance des menus complets
//  de p-rolle-projektmanager et p-rolle-lnb, pour reperer chaque ecran
//  restant a visiter.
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

async function releverMenu(browser, konto) {
  const r = { konto };
  const c = await ouvrirCompte(browser, konto, { pfad: "/" });
  const dir = dossierPreuve("MENU-" + konto);
  try {
    r.maison = await attendreMaison(c.page);
    await c.page.waitForTimeout(1500);
    r.liens = await c.page.locator("nav a, nav button, aside a, aside button").evaluateAll((els) =>
      els.map((e) => (e.textContent || "").replace(/\s+/g, " ").trim()).filter(Boolean));
    await c.page.screenshot({ path: join(dir, "accueil.png"), fullPage: true }).catch(() => {});
  } catch (e) { r.erreur = e.message; }
  finally { await fermerCompte(c).catch(() => {}); }
  return r;
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const out = {};
  out["p-rolle-projektmanager"] = await releverMenu(browser, "p-rolle-projektmanager");
  out["p-rolle-lnb"] = await releverMenu(browser, "p-rolle-lnb");
  await browser.close().catch(() => {});
  const pfad = join(dossierPreuve("MENU-balayage"), `releve-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(out, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(out, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
