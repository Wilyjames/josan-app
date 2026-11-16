// T15-B · CH27/S132.N02 — « nicht gemessen » : où exactement ? Un comptage
// brut ne prouve rien (l'expression apparaît aussi dans le pied du menu,
// à côté de « Nach Nutzung ordnen »). On lit donc le texte PROPRE de chaque
// element lage.dimension, et le pied de menu à part.
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, nouveauGeste } from "./comptes.mjs";
import { dossierPreuve } from "./aides.mjs";

const executablePath = resoudreCheminChromium();
const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
const out = { sujet: "ou apparait nicht gemessen", quand: new Date().toISOString(), profils: {} };
try {
  for (const konto of ["p-rolle-chefin", "p-rolle-qm"]) {
    nouveauGeste(`S132-N02-${konto}`);
    const c = await ouvrirCompte(browser, konto, { pfad: "/lage" });
    try {
      await c.page.waitForTimeout(10000);
      const rec = await c.page.evaluate(() => {
        const dims = Array.from(document.querySelectorAll('[data-anker="lage.dimension"]'))
          .map((e) => (e.innerText || "").replace(/\n+/g, " | ").trim().slice(0, 220));
        const warum = Array.from(document.querySelectorAll('[data-anker="josan-warum"]'))
          .map((e) => (e.innerText || "").replace(/\n+/g, " | ").trim().slice(0, 160));
        const satz = Array.from(document.querySelectorAll('[data-anker="josan-satz"]'))
          .map((e) => (e.innerText || "").replace(/\n+/g, " | ").trim().slice(0, 200));
        const ordnung = Array.from(document.querySelectorAll('[data-anker="menue-ordnung"],[data-anker="menue-ordnung-schalter"]'))
          .map((e) => (e.innerText || "").replace(/\n+/g, " | ").trim().slice(0, 160));
        return { dims, warum, satz, ordnung,
          dims_avec_nicht_gemessen: dims.filter((x) => /nicht gemessen/i.test(x)).length,
          ordnung_avec_nicht_gemessen: ordnung.filter((x) => /nicht gemessen/i.test(x)).length };
      }).catch(() => null);
      out.profils[konto] = rec;
      console.log(`\n=== ${konto}`);
      console.log(` dimensions (${rec.dims.length}), dont avec "nicht gemessen" : ${rec.dims_avec_nicht_gemessen}`);
      rec.dims.slice(0, 8).forEach((d, i) => console.log(`  [${i}] ${d}`));
      console.log(` pied de menu (ordnung) : ${JSON.stringify(rec.ordnung)} -> avec nicht gemessen : ${rec.ordnung_avec_nicht_gemessen}`);
      console.log(` josan-satz : ${JSON.stringify(rec.satz.slice(0, 3))}`);
      console.log(` josan-warum : ${JSON.stringify(rec.warum.slice(0, 3))}`);
    } finally { await fermerCompte(c).catch(() => {}); }
  }
} catch (e) { out.echec = String((e && e.message) || e); console.log("ECHEC " + out.echec); }
finally { await browser.close().catch(() => {}); }
writeFileSync(join(dossierPreuve("CH27"), "chap27-nicht-gemessen.json"), JSON.stringify(out, null, 2));
console.log("\njournal écrit");
