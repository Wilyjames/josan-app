import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const c = await ouvrirCompte(browser, "p-rolle-material", { pfad: "/material" });
  const logs = [];
  c.page.on("console", (msg) => { if (["error","warning"].includes(msg.type())) logs.push(`[console.${msg.type()}] ${msg.text()}`); });
  c.page.on("pageerror", (err) => logs.push(`[pageerror] ${err.message}`));
  c.page.on("requestfailed", (req) => logs.push(`[requestfailed] ${req.url()} :: ${req.failure()?.errorText}`));
  c.page.on("response", (res) => { if (res.status() >= 400) logs.push(`[http ${res.status()}] ${res.url()}`); });
  try {
    await navigieren(c.page, "/material");
    await c.page.waitForTimeout(60000);
    const texte = await c.page.locator("body").innerText().then(t => t.slice(0, 150)).catch(() => "ERREUR");
    console.log("ecran:", texte.replace(/\n/g, " | "));
  } finally {
    await fermerCompte(c).catch(() => {});
  }
  await browser.close().catch(() => {});
  console.log("=== journal console/erreurs (60s) ===");
  if (!logs.length) console.log("(aucune entree)");
  for (const l of logs) console.log(l);
}
main().catch(e => { console.error("ECHEC", e); process.exit(2); });
