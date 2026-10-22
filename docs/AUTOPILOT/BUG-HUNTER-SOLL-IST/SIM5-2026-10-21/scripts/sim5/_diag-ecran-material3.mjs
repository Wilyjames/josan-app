import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const c = await ouvrirCompte(browser, "p-rolle-material", { pfad: "/material" });
  const pendants = new Map();
  const consoleMsgs = [];
  c.page.on("console", (msg) => consoleMsgs.push(`[${msg.type()}] ${msg.text()}`));
  c.page.on("pageerror", (err) => consoleMsgs.push(`[pageerror] ${err.message}`));
  c.page.on("request", (req) => { if (req.url().includes("supabase")) pendants.set(req.url(), { methode: req.method(), depart: Date.now() }); });
  c.page.on("requestfinished", (req) => pendants.delete(req.url()));
  c.page.on("requestfailed", (req) => { consoleMsgs.push(`[requestfailed] ${req.method()} ${req.url()} :: ${req.failure()?.errorText}`); pendants.delete(req.url()); });
  try {
    await navigieren(c.page, "/material");
    await c.page.waitForTimeout(15000);
    console.log("=== requetes supabase ENCORE EN VOL apres 15s ===");
    for (const [url, info] of pendants) console.log(info.methode, url, `(${Date.now() - info.depart}ms)`);
    console.log("=== messages console/erreurs ===");
    for (const m of consoleMsgs) console.log(m);
  } finally {
    await fermerCompte(c).catch(() => {});
  }
  await browser.close().catch(() => {});
}
main().catch(e => { console.error("ECHEC", e); process.exit(2); });
