import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const c = await ouvrirCompte(browser, "p-rolle-material", { pfad: "/material" });
  const compteurs = {};
  c.page.on("request", (req) => {
    if (!req.url().includes("supabase")) return;
    const u = new URL(req.url());
    const cle = u.pathname + (u.searchParams.get("key") || u.searchParams.get("id") || "");
    compteurs[cle] = (compteurs[cle] || 0) + 1;
  });
  try {
    await navigieren(c.page, "/material");
    for (let i = 0; i < 24; i++) {
      await c.page.waitForTimeout(10000);
      const texte = await c.page.locator("body").innerText().then(t => t.slice(0, 150)).catch(() => "ERREUR");
      console.log(`t+${(i+1)*10}s:`, texte.replace(/\n/g, " | "));
      if (!/wird geladen/i.test(texte)) { console.log(">>> CHARGE !"); break; }
    }
    console.log("=== compteurs de requetes (repetitions suspectes) ===");
    const tri = Object.entries(compteurs).sort((a,b)=>b[1]-a[1]).slice(0,15);
    for (const [k,v] of tri) console.log(v, k);
  } finally {
    await fermerCompte(c).catch(() => {});
  }
  await browser.close().catch(() => {});
}
main().catch(e => { console.error("ECHEC", e); process.exit(2); });
