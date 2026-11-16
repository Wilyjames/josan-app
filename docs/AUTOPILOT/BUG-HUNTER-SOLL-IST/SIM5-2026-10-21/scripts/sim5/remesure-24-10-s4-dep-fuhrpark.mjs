// Complément ciblé : /fzzuord (Auto ↔ Mitarbeiter) et /fzprotokoll
// (Übergabe-Protokolle) pour les 5 DEP-fuhrpark-M0x.
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";

const ICI = fileURLToPath(new URL(".", import.meta.url));
const RUN_DIR = join(ICI, "..", "..");
const OUT_DIR = join(RUN_DIR, "RUN", "REMESURE-24-10", "S4");
const EV_DIR = join(RUN_DIR, "evidence", "REMESURE-24-10-S4");
mkdirSync(OUT_DIR, { recursive: true });
mkdirSync(EV_DIR, { recursive: true });

async function attendreContenu(page, { timeoutMs = 40000, taktMs = 1000 } = {}) {
  const depart = Date.now();
  let dernier = null;
  while (Date.now() - depart < timeoutMs) {
    dernier = await page.evaluate(() => document.body.innerText).catch(() => "");
    if (!/Wird geladen/i.test(dernier)) return { ok: true };
    await new Promise((r) => setTimeout(r, taktMs));
  }
  return { ok: false };
}

(async () => {
  const { chromium } = await import("@playwright/test");
  const { navigieren, hausInDerSeite, wiederholtPruefen } = await import("../../../../../../scripts/v10/lauf4/ecran/seite.mjs");
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const r = {};
  try {
    const { context, page, konto } = await ouvrirCompte(browser, "p-rolle-fuhrpark", { pfad: "/fzzuord" });
    try {
      await wiederholtPruefen(async () => {
        const h = await page.evaluate(hausInDerSeite).catch(() => ({ haus: false }));
        return { ok: h.haus };
      }, { timeoutMs: 60000, taktMs: 500 });
      await attendreContenu(page);
      r.fzzuord_texte = await page.evaluate(() => document.body.innerText);
      await page.screenshot({ path: join(EV_DIR, "fzzuord.png") }).catch(() => {});

      const navP = await navigieren(page, "/fzprotokoll");
      r.nav_fzprotokoll = navP;
      await attendreContenu(page);
      r.fzprotokoll_texte = await page.evaluate(() => document.body.innerText);
      await page.screenshot({ path: join(EV_DIR, "fzprotokoll.png") }).catch(() => {});
    } finally { await fermerCompte({ context, konto }); }
  } finally { await browser.close().catch(() => {}); }
  const out = join(OUT_DIR, `remesure-dep-fuhrpark-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(out, JSON.stringify(r, null, 2));
  console.log("ÉCRIT:", out);
  console.log("EXIT=0");
})().catch((e) => { console.error(e.message); console.log("EXIT=1"); process.exit(1); });
