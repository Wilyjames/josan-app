// T15-B · CH19 — le contenu des deux panneaux du contrat sur SIM-C :
// « Nachtrag-Kandidaten » et « Nachträge ». Lecture seule.
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, nouveauGeste } from "./comptes.mjs";
import { dossierPreuve } from "./aides.mjs";

const executablePath = resoudreCheminChromium();
const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
const out = { chapitre: 19, sujet: "panneaux Nachtrag-Kandidaten / Nachtraege de SIM-C", quand: new Date().toISOString() };
const dir = dossierPreuve("S096-S097");
try {
  nouveauGeste("S096-panneaux");
  const c = await ouvrirCompte(browser, "p-rolle-projektmanager", { pfad: "/projekte" });
  try {
    await c.page.waitForTimeout(10000);
    await c.page.locator('[data-anker="projekte.projekt"]').nth(15).click({ timeout: 8000 }).catch(() => {});
    await c.page.waitForTimeout(7000);
    out.titre = await c.page.locator('[data-anker="projekte.titel"]').innerText().catch(() => null);
    for (const a of ["projekte.nachtrag-kandidaten", "projekte.nachtraege", "projekte.baustellen", "projekte.soll"]) {
      const loc = c.page.locator(`[data-anker="${a}"]`).first();
      const present = await loc.count().then((n) => n > 0).catch(() => false);
      out[a] = { present };
      if (present) {
        // Ouvrir si c'est un <details> replié, puis lire.
        await c.page.evaluate((sel) => {
          const e = document.querySelector(`[data-anker="${sel}"]`);
          if (!e) return;
          const d = e.closest("details") || e.querySelector("details");
          if (d) d.open = true;
        }, a).catch(() => {});
        await c.page.waitForTimeout(1500);
        out[a].texte = await loc.innerText().then((t) => t.replace(/\n{2,}/g, "\n").slice(0, 1600)).catch(() => null);
      }
    }
    await c.page.screenshot({ path: join(dir, "pm-simc-panneaux.png"), fullPage: true }).catch(() => {});
  } finally { await fermerCompte(c).catch(() => {}); }
} catch (e) { out.echec = String((e && e.message) || e); console.log("ECHEC " + out.echec); }
finally { await browser.close().catch(() => {}); }
writeFileSync(join(dir, "chap19-simc-panneaux.json"), JSON.stringify(out, null, 2));
console.log("titre:", out.titre);
for (const k of ["projekte.nachtrag-kandidaten", "projekte.nachtraege", "projekte.baustellen", "projekte.soll"]) {
  console.log(`\n=== ${k} (present=${out[k] && out[k].present}) ===\n` + String((out[k] || {}).texte || "").slice(0, 900));
}
