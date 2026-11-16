import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen } from "./aides.mjs";
import { join } from "node:path";

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const r = {};
  try {
    const c = await ouvrirCompte(browser, "p-sim5-m01", { pfad: "/ma/profil" });
    r.attente_maison = await wiederholtPruefen(async () => {
      const n = await c.page.locator(".maapp, nav.tabbar").count().catch(() => 0);
      return { ok: n > 0 };
    }, { timeoutMs: 90000, taktMs: 1500 });
    await c.page.waitForTimeout(1500);
    r.texte = (await c.page.evaluate(() => document.body.innerText).catch(() => "")).replace(/\s+/g, " ").slice(0, 2000);
    r.sections_sec_n = await c.page.locator("span.sec-n").evaluateAll((els) => els.map((e) => e.textContent)).catch(() => "ERR");
    const sec = c.page.locator('section.sec:has(span.sec-n:text("🎓"))').first();
    r.sec_present = await sec.count().then((n) => n > 0).catch(() => false);
    r.inputs_dans_sec = await sec.locator("input").evaluateAll((els) => els.map((e) => ({ type: e.type, placeholder: e.placeholder, klass: e.className }))).catch((e) => String(e));
    r.buttons_dans_sec = await sec.locator("button").evaluateAll((els) => els.map((e) => (e.textContent || "").trim())).catch((e) => String(e));
    const dir = dossierPreuve("S012-diag");
    await sec.screenshot({ path: join(dir, "profil-m01-nachweise.png") }).catch(() => {});
    await fermerCompte(c);
  } catch (e) {
    r.erreur = e.message;
  } finally {
    await browser.close().catch(() => {});
  }
  console.log(JSON.stringify(r, null, 2));
}
main();
