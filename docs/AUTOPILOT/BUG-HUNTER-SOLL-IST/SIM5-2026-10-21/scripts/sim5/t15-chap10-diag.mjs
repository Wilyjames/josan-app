// ============================================================
//  T15 · CHAPITRE 10 · Diagnostics après un premier essai : le build servi
//  a changé en cours de route (index-C6paDQ0l.js → index-CYE75cJk.js, un
//  déploiement a eu lieu) — avant de conclure quoi que ce soit sur le
//  Vorschuss, relire l'écran tel qu'il est MAINTENANT, pas deviner.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen } from "./aides.mjs";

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
  const resultat = { quand: new Date().toISOString() };
  const c = await ouvrirCompte(browser, "p-sim5-m02", { pfad: "/ma/antr" });
  try {
    resultat.build_servi = await lireBuild(c.page);
    await wiederholtPruefen(async () => ({ ok: (await c.page.locator(".antr-vorschuss").count()) > 0 }), { timeoutMs: 20000, taktMs: 600 });
    await c.page.locator(".antr-vorschuss").click();
    await c.page.waitForTimeout(800);
    resultat.texte_espace_vorschuss = (await c.page.locator("body").innerText().catch(() => "")).replace(/\s+/g, " ").slice(0, 700);
    resultat.nb_input_number = await c.page.locator('input[type="number"]').count();
    resultat.nb_input_text = await c.page.locator('input[type="text"]').count();
    resultat.nb_input_tout = await c.page.locator("input").count();
    resultat.tous_inputs = await c.page.locator("input").evaluateAll((els) => els.map((e) => ({ type: e.type, placeholder: e.placeholder, name: e.name })));
  } catch (e) { resultat.erreur = e.message; }
  finally { await fermerCompte(c); await browser.close().catch(() => {}); }

  const dirJ = dossierPreuve("chap10-journal");
  const pfad = join(dirJ, `diag-vorschuss-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(resultat, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(resultat, null, 2));
}
main().catch((e) => { console.error("t15-chap10-diag : ECHEC FATAL", e); process.exit(2); });
