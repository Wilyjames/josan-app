import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen, hausInDerSeite, waehlen } from "./aides.mjs";

const TITRE = process.env.TITRE_SITE;

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const dir = dossierPreuve("S027-DEF-G-cartographie");
  const c = await ouvrirCompte(browser, "p-rolle-master", { pfad: "/plan" });
  const out = { quand: new Date().toISOString(), titre: TITRE };
  try {
    out.build_servi = await c.page.evaluate(() => {
      const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.getAttribute("src"));
      const idx = s.find((x) => /index-.*\.js/.test(x || ""));
      return idx ? idx.replace(/^.*\//, "") : null;
    }).catch(() => null);
    const posee = await wiederholtPruefen(async () => {
      const h = await c.page.evaluate(hausInDerSeite);
      return { ok: h.haus || h.profilwahl || h.formular, ...h };
    }, { timeoutMs: 120000, taktMs: 1000 });
    out.maison_posee = posee;
    if (!posee.ok) throw new Error("la maison ne s'est pas posee sur /plan");
    await c.page.locator(".wp").first().waitFor({ state: "visible", timeout: 30000 });
    await waehlen(c.page, ".wp", ["KW", "45"], { timeoutMs: 8000 });
    await c.page.waitForTimeout(800);
    await c.page.locator('[data-anker="wochenplan.zeile"]').first().waitFor({ state: "attached", timeout: 15000 }).catch(() => {});
    const lignes = await c.page.evaluate(() => Array.from(document.querySelectorAll('[data-anker="wochenplan.zeile"]'))
      .map((z, i) => ({ i, nom: (z.querySelector(".wm-zl-name")?.textContent || "").trim() })));
    out.n_lignes_total = lignes.length;
    const cibles = lignes.filter(l => l.nom === TITRE);
    out.n_lignes_titre = cibles.length;
    out.details = [];
    for (const l of cibles) {
      await c.page.locator('[data-anker="wochenplan.zeile"]').nth(l.i).click();
      await wiederholtPruefen(async () => ({ ok: (await c.page.locator("#k2-detail").count()) > 0 }), { timeoutMs: 8000, taktMs: 300 });
      const bi = await c.page.locator('#k2-detail [data-anker="kasten.duplizieren"]').first().getAttribute("data-id").catch(() => null);
      const joursOn = await c.page.locator("#k2-detail .k2-days .daychip.on").allTextContents().catch(() => []);
      const kunde = await c.page.locator('[data-anker="k2-kunde-feld"]').first().inputValue().catch(() => null);
      const uhrzeit = await c.page.locator('[data-anker="kasten-uhrzeit"]').first().inputValue().catch(() => null);
      out.details.push({ i: l.i, bi, joursOn, kunde, uhrzeit });
      await c.page.locator("#k2-detail .k2-close").first().click({ timeout: 5000 }).catch(() => {});
      await c.page.waitForTimeout(200);
    }
    writeFileSync(join(dir, `cartographie-${TITRE.replace(/[^A-Za-z0-9]/g,"_")}.json`), JSON.stringify(out, null, 2) + "\n");
    console.log(JSON.stringify(out, null, 2));
  } catch (e) {
    out.erreur = e.message;
    await c.page.screenshot({ path: join(dir, "echec.png"), fullPage: true }).catch(() => {});
    writeFileSync(join(dir, `cartographie-${(TITRE||"ERR").replace(/[^A-Za-z0-9]/g,"_")}-ECHEC.json`), JSON.stringify(out, null, 2) + "\n");
    console.log(JSON.stringify(out, null, 2));
  } finally {
    await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
}
main().catch(e=>{console.error(e);process.exit(1);});
