// ============================================================
//  TRAIN LN · balayage general (ordre 5) — chaque ecran restant accessible
//  a p-rolle-projektmanager et p-rolle-lnb.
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

async function visiter(page, dir, ecrans) {
  const out = {};
  for (const ec of ecrans) {
    const lien = page.locator("nav a, nav button, aside a, aside button", { hasText: ec.lien }).first();
    const present = await lien.count();
    const entree = { present };
    if (present) {
      await lien.click();
      await page.waitForTimeout(2000);
      // Attendre la fin d'un squelette de chargement si present (piege deja
      // trouve sur Rentabilitat je Baustelle).
      const deadline = Date.now() + 15000;
      while ((await page.locator(".skel-karte, [aria-busy='true']").count()) > 0 && Date.now() < deadline) {
        await page.waitForTimeout(1000);
      }
      await page.waitForTimeout(500);
      entree.texte = await page.locator("main, #root, body").first().innerText({ timeout: 5000 }).catch(() => null);
      await page.screenshot({ path: join(dir, `${ec.fichier}.png`), fullPage: true }).catch(() => {});
    }
    out[ec.lien] = entree;
    console.log(`  -- ${ec.lien} : present=${present}`);
  }
  return out;
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const out = {};

  console.log("== p-rolle-projektmanager ==");
  {
    const c = await ouvrirCompte(browser, "p-rolle-projektmanager", { pfad: "/" });
    const dir = dossierPreuve("BALAYAGE-pm");
    try {
      await attendreMaison(c.page);
      await c.page.waitForTimeout(1500);
      out["p-rolle-projektmanager"] = await visiter(c.page, dir, [
        { lien: "Wochen-Übersicht", fichier: "wochen-uebersicht" },
        { lien: "Wochenbilanz", fichier: "wochenbilanz" },
        { lien: "Baustellen-Postfach", fichier: "baustellen-postfach" },
        { lien: "Datencenter", fichier: "datencenter" },
        { lien: "Mitteilungen", fichier: "mitteilungen" },
        { lien: "Meine Aufgaben", fichier: "meine-aufgaben" },
        { lien: "Abweichungen & Maßnahmen", fichier: "abweichungen" },
        { lien: "Dokumentation", fichier: "dokumentation" },
        { lien: "Mein Konto", fichier: "mein-konto" },
      ]);
    } catch (e) { out["p-rolle-projektmanager"] = { erreur: e.message }; }
    finally { await fermerCompte(c).catch(() => {}); }
  }

  console.log("== p-rolle-lnb ==");
  {
    const c = await ouvrirCompte(browser, "p-rolle-lnb", { pfad: "/" });
    const dir = dossierPreuve("BALAYAGE-lnb");
    try {
      await attendreMaison(c.page);
      await c.page.waitForTimeout(1500);
      out["p-rolle-lnb"] = await visiter(c.page, dir, [
        { lien: "Wochen-Übersicht", fichier: "wochen-uebersicht" },
        { lien: "Wochenbilanz", fichier: "wochenbilanz" },
        { lien: "Baustellen-Postfach", fichier: "baustellen-postfach" },
        { lien: "Datencenter", fichier: "datencenter" },
        { lien: "Leistungsnachweise", fichier: "leistungsnachweise" },
        { lien: "Mitteilungen", fichier: "mitteilungen" },
        { lien: "Meine Aufgaben", fichier: "meine-aufgaben" },
        { lien: "Speicher", fichier: "speicher" },
        { lien: "Abweichungen & Maßnahmen", fichier: "abweichungen" },
        { lien: "Dokumentation", fichier: "dokumentation" },
      ]);
    } catch (e) { out["p-rolle-lnb"] = { erreur: e.message }; }
    finally { await fermerCompte(c).catch(() => {}); }
  }

  await browser.close().catch(() => {});
  const pfad = join(dossierPreuve("BALAYAGE-general"), `releve-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(out, null, 2) + "\n");
  console.log("ECRIT:", pfad);
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
