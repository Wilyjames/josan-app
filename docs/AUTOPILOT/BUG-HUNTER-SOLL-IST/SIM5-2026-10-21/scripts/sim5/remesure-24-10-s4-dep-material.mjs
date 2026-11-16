// Complément DEP-material : onglet QR-Verfolgung / Lage & Analyse — qui
// détient quoi, par salarié (pour les 5 DEP-material-M0x).
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";

const ICI = fileURLToPath(new URL(".", import.meta.url));
const RUN_DIR = join(ICI, "..", "..");
const OUT_DIR = join(RUN_DIR, "RUN", "REMESURE-24-10", "S4");
mkdirSync(OUT_DIR, { recursive: true });

(async () => {
  const { chromium } = await import("@playwright/test");
  const { hausInDerSeite, wiederholtPruefen } = await import("../../../../../../scripts/v10/lauf4/ecran/seite.mjs");
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const r = {};
  try {
    const { context, page, konto } = await ouvrirCompte(browser, "p-rolle-material", { pfad: "/material" });
    try {
      await wiederholtPruefen(async () => {
        const h = await page.evaluate(hausInDerSeite).catch(() => ({ haus: false }));
        return { ok: h.haus };
      }, { timeoutMs: 60000, taktMs: 500 });
      await page.waitForTimeout(3000);

      r.tous_onglets = await page.evaluate(() => [...document.querySelectorAll('[data-anker^="mat"]')]
        .map((e) => ({ anker: e.getAttribute("data-anker"), texte: (e.innerText || "").trim() })));

      for (const cle of ["mat-volet-verlauf", "mat-volet-qr", "mat-volet-analyse"]) {
        const loc = page.locator(`[data-anker="${cle}"]`).first();
        if (await loc.count().catch(() => 0)) {
          await loc.click().catch(() => {});
          await page.waitForTimeout(2500);
          r[cle] = (await page.evaluate(() => document.body.innerText)).slice(0, 6000);
          await page.screenshot({ path: join(RUN_DIR, "evidence", "REMESURE-24-10-S4", `material-${cle}.png`) }).catch(() => {});
        }
      }
    } finally { await fermerCompte({ context, konto }); }
  } finally { await browser.close().catch(() => {}); }
  const out = join(OUT_DIR, `remesure-dep-material-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(out, JSON.stringify(r, null, 2));
  console.log("ÉCRIT:", out);
  console.log("EXIT=0");
})().catch((e) => { console.error(e.message); console.log("EXIT=1"); process.exit(1); });
