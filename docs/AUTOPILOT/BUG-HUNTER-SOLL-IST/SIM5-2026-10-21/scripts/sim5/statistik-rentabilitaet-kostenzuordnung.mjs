// ============================================================
//  TRAIN LN · STATISTIK — relecture PATIENTE de Rentabilität je Baustelle et
//  Kosten-Zuordnung (capturees en plein chargement/squelette shimmer par le
//  balayage initial, attente insuffisante).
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

async function attendreFinChargement(page, { timeoutMs = 25000 } = {}) {
  const deadline = Date.now() + timeoutMs;
  let n = await page.locator(".skel-karte, [aria-busy='true']").count();
  while (n > 0 && Date.now() < deadline) {
    await page.waitForTimeout(1000);
    n = await page.locator(".skel-karte, [aria-busy='true']").count();
  }
  return n;
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const r = {};
  const c = await ouvrirCompte(browser, "p-rolle-statistiker", { pfad: "/" });
  const dir = dossierPreuve("STATISTIK-rentabilitaet-kostenzuordnung");
  try {
    r.maison = await attendreMaison(c.page);
    await c.page.waitForTimeout(1500);

    for (const [lien, fichier] of [["Rentabilität je Baustelle", "rentabilitaet"], ["Kosten-Zuordnung", "kosten-zuordnung"]]) {
      const bouton = c.page.locator("nav a, nav button, aside a, aside button", { hasText: lien }).first();
      await bouton.click();
      await c.page.waitForTimeout(1500);
      const skelRestants = await attendreFinChargement(c.page, { timeoutMs: 30000 });
      await c.page.waitForTimeout(1000);
      r[fichier] = {
        skel_restants_apres_attente: skelRestants,
        texte: await c.page.locator("main, #root, body").first().innerText({ timeout: 5000 }).catch(() => null),
      };
      await c.page.screenshot({ path: join(dir, `${fichier}.png`), fullPage: true }).catch(() => {});
    }
  } catch (e) { r.erreur = e.message; r.stack = e.stack; }
  finally { await fermerCompte(c).catch(() => {}); await browser.close().catch(() => {}); }
  const pfad = join(dossierPreuve("STATISTIK-rentabilitaet-kostenzuordnung"), `releve-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
