import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

function lireBuild(page) {
  return page.evaluate(() => {
    const scripts = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src"));
    const idx = scripts.find((s) => /index-.*\.js/.test(s || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const c = await ouvrirCompte(browser, "p-rolle-material", { pfad: "/material" });
  const statuts = {};
  c.page.on("response", (res) => {
    const s = res.status();
    if (s >= 400) {
      const u = new URL(res.url());
      const cle = s + " " + u.pathname + (u.searchParams.get("key") || "");
      statuts[cle] = (statuts[cle] || 0) + 1;
    }
  });
  try {
    await navigieren(c.page, "/material");
    await c.page.waitForTimeout(45000);
    const build = await lireBuild(c.page);
    const texte = await c.page.locator("body").innerText().then(t => t.slice(0, 150)).catch(() => "ERREUR");
    console.log("build_servi:", build);
    console.log("ecran:", texte.replace(/\n/g, " | "));
  } finally {
    await fermerCompte(c).catch(() => {});
  }
  await browser.close().catch(() => {});
  console.log("=== repartition des erreurs (45s) ===");
  const tri = Object.entries(statuts).sort((a,b)=>b[1]-a[1]);
  for (const [k,v] of tri) console.log(v, k);
}
main().catch(e => { console.error("ECHEC", e); process.exit(2); });
