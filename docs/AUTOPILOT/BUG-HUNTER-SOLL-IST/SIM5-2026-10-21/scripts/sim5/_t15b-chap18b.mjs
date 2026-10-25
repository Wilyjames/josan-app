// T15-B · CHAPITRE 18 — le bloc `ln-unterwegs` de M04/M05 : QUEL LN, et que
// propose-t-il ? (lecture seule ; aucun bouton d'écriture cliqué)
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, nouveauGeste } from "./comptes.mjs";
import { dossierPreuve } from "./aides.mjs";

const executablePath = resoudreCheminChromium();
const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
const out = { chapitre: 18, sujet: "bloc ln-unterwegs des MA non responsables de B", quand: new Date().toISOString(), comptes: {} };
try {
  for (const konto of ["p-sim5-m04", "p-sim5-m05"]) {
    const id = `S089-${konto.slice(-3).toUpperCase()}`;
    const dir = dossierPreuve(id);
    nouveauGeste(id);
    const c = await ouvrirCompte(browser, konto, { pfad: "/ma/heute" });
    try {
      await c.page.waitForTimeout(7000);
      const nom = await c.page.evaluate(() => {
        const g = document.querySelector('[data-anker="ma-gruss"]');
        return g ? (g.parentElement?.innerText || g.innerText || "").split("\n").slice(0, 3).join(" | ") : null;
      }).catch(() => null);
      const bloc = c.page.locator('[data-anker="ln-unterwegs"]').first();
      const present = await bloc.count().then((n) => n > 0).catch(() => false);
      const rec = { nom, ln_unterwegs_present: present };
      if (present) {
        rec.texte = await bloc.innerText().then((t) => t.replace(/\n{2,}/g, "\n")).catch(() => null);
        rec.boutons = await c.page.evaluate(() => {
          const b = document.querySelector('[data-anker="ln-unterwegs"]');
          if (!b) return [];
          return Array.from(b.querySelectorAll("button,a,[role=button]")).map((e) => ({
            ancre: e.getAttribute("data-anker"), texte: (e.innerText || "").trim().slice(0, 60),
            desactive: e.disabled === true || e.getAttribute("aria-disabled") === "true",
          }));
        }).catch(() => []);
        await bloc.screenshot({ path: join(dir, "ln-unterwegs.png") }).catch(() => {});
      }
      // Le texte complet de Heute, pour nommer la mission/période citée.
      rec.heute_texte = await c.page.locator("body").innerText().then((t) => t.replace(/\n{2,}/g, "\n").slice(0, 3500)).catch(() => null);
      out.comptes[konto] = rec;
      console.log(`=== ${konto} (${nom}) ln-unterwegs=${present}`);
      if (present) { console.log("TEXTE:\n" + rec.texte); console.log("BOUTONS: " + JSON.stringify(rec.boutons, null, 1)); }
    } finally { await fermerCompte(c).catch(() => {}); }
  }
} catch (e) { out.echec = String((e && e.message) || e); console.log("ECHEC: " + out.echec); }
finally { await browser.close().catch(() => {}); }
writeFileSync(join(dossierPreuve("S089-journal"), "chap18-ln-unterwegs.json"), JSON.stringify(out, null, 2));
console.log("journal écrit");
