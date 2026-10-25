import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { hausInDerSeite } from "./aides.mjs";
import { dossierPreuve } from "./aides.mjs";
import { join } from "node:path";

(async () => {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  let c;
  try {
    c = await ouvrirCompte(browser, "p-rolle-qm", { pfad: "/postfach" });
    let h = await c.page.evaluate(hausInDerSeite);
    let deadline = Date.now() + 60000;
    while (!h.haus && !h.formular && Date.now() < deadline) { await c.page.waitForTimeout(1000); h = await c.page.evaluate(hausInDerSeite); }
    await c.page.waitForTimeout(500);
    const champ = c.page.locator('input[placeholder*="Baustelle"]').first();
    await champ.fill("KUNDE-MUSTER");
    await c.page.waitForTimeout(800);

    const dir = dossierPreuve("S105-FREIGABE-DEBUG");

    await c.page.locator('[data-anker="bau-postfach.kontrolle"]').click();
    await c.page.waitForTimeout(1500);

    const reqs = [];
    c.page.on("requestfinished", async (req) => {
      if (/supabase/.test(req.url()) && ["POST", "PATCH", "PUT"].includes(req.method())) {
        let status = null;
        try { status = (await req.response())?.status(); } catch {}
        reqs.push({ methode: req.method(), url: req.url().replace(/^https?:\/\/[^/]+/, ""), status });
      }
    });
    c.page.on("console", (msg) => { if (msg.type() === "error") console.log("CONSOLE ERR:", msg.text()); });
    c.page.on("pageerror", (e) => console.log("PAGE ERROR:", e.message));

    const btn = c.page.locator('[data-anker="kontrolle.freigeben"]');
    console.log("btn count:", await btn.count(), "disabled:", await btn.isDisabled().catch(() => null));
    await btn.click();
    await c.page.waitForTimeout(500);
    await c.page.screenshot({ path: join(dir, "immediat-apres-clic.png"), fullPage: true });
    console.log("disabled juste apres clic:", await btn.isDisabled().catch(() => null));
    await c.page.waitForTimeout(3000);
    await c.page.screenshot({ path: join(dir, "3s-apres-clic.png"), fullPage: true });
    const toast = await c.page.locator('[data-testid="toast"]').allInnerTexts().catch(() => []);
    console.log("TOASTS:", JSON.stringify(toast));
    console.log("REQUETES ECRITURE:", JSON.stringify(reqs, null, 2));
    const standTxt = await c.page.locator('[data-testid="kvb-freigabe-stand"]').innerText().catch(() => "(absent)");
    console.log("STAND APRES:", standTxt);
  } finally {
    if (c) await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
})().catch((e) => { console.error("ERREUR:", e.message); process.exit(1); });
