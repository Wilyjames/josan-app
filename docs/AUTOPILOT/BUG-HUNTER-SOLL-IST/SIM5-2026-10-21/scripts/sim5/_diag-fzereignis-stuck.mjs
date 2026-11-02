// Diagnostic ponctuel (non-mesure) : pourquoi /fzereignis reste bloque sur
// le splash "WIRD GELADEN" apres le retour arriere 16h20 — congestion ou
// defaut applicatif ? Ecoute console + reseau, attente longue (180s).
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const c = await ouvrirCompte(browser, "p-rolle-fuhrpark");
  const { page } = c;
  const erreurs = [];
  page.on("console", (m) => { if (m.type() === "error") erreurs.push(`console: ${m.text()}`); });
  page.on("pageerror", (e) => erreurs.push(`pageerror: ${e.message}`));
  const reqs = [];
  page.on("requestfailed", (r) => reqs.push(`FAIL ${r.method()} ${r.url()} :: ${r.failure()?.errorText}`));
  try {
    const build_servi = await page.evaluate(() => {
      const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.src);
      const idx = s.find((x) => /index-.*\.js/.test(x || ""));
      return idx ? idx.split("/").pop() : null;
    });
    console.log("build_servi avant nav:", build_servi);
    await navigieren(page, "/fzereignis");
    for (let i = 0; i < 18; i++) {
      await page.waitForTimeout(10000);
      const t = await page.evaluate(() => document.body.innerText).catch(() => "ERR");
      const bs = await page.evaluate(() => {
        const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.src);
        const idx = s.find((x) => /index-.*\.js/.test(x || ""));
        return idx ? idx.split("/").pop() : null;
      }).catch(() => "ERR");
      console.log(`[t+${(i + 1) * 10}s] build=${bs} wird_geladen=${/Wird geladen/i.test(t)} len=${t.length}`);
      if (!/Wird geladen/i.test(t) && t.length > 500) {
        console.log("DEBLOQUE a t+" + (i + 1) * 10 + "s. Extrait:", t.slice(0, 300));
        break;
      }
    }
    console.log("--- erreurs console/page ---");
    console.log(erreurs.slice(0, 20).join("\n") || "(aucune)");
    console.log("--- requetes echouees ---");
    console.log(reqs.slice(0, 20).join("\n") || "(aucune)");
  } finally {
    await fermerCompte(c);
    await browser.close();
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
