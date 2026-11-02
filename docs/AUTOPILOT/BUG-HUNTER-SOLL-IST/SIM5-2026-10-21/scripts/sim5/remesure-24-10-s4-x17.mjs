// Complément X17 : liste TOUS les boutons/liens d'un écran (texte+titre+anker),
// pour repérer une commande d'export qui échapperait au filtre texte.
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";

const ICI = fileURLToPath(new URL(".", import.meta.url));
const RUN_DIR = join(ICI, "..", "..");
const OUT_DIR = join(RUN_DIR, "RUN", "REMESURE-24-10", "S4");
mkdirSync(OUT_DIR, { recursive: true });

async function attendreTout(page) {
  const { hausInDerSeite, wiederholtPruefen } = await import("../../../../../../scripts/v10/lauf4/ecran/seite.mjs");
  await wiederholtPruefen(async () => {
    const h = await page.evaluate(hausInDerSeite).catch(() => ({ haus: false }));
    return { ok: h.haus };
  }, { timeoutMs: 60000, taktMs: 500 });
  const depart = Date.now();
  while (Date.now() - depart < 40000) {
    const t = await page.evaluate(() => document.body.innerText).catch(() => "");
    if (!/Wird geladen/i.test(t)) return;
    await new Promise((r) => setTimeout(r, 1000));
  }
}

async function tousBoutons(page) {
  return page.evaluate(() => [...document.querySelectorAll("button, a")]
    .map((b) => ({ texte: (b.innerText || "").trim().slice(0, 30), titre: b.getAttribute("title") || b.getAttribute("aria-label") || "", anker: b.getAttribute("data-anker") || "" }))
    .filter((x) => x.texte || x.titre || x.anker));
}

(async () => {
  const { chromium } = await import("@playwright/test");
  const { navigieren } = await import("../../../../../../scripts/v10/lauf4/ecran/seite.mjs");
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const r = {};
  try {
    const { context, page, konto } = await ouvrirCompte(browser, "p-rolle-fuhrpark", { pfad: "/fzfahrten" });
    try {
      await attendreTout(page);
      r.fzfahrten_tous_boutons = await tousBoutons(page);
      await navigieren(page, "/datencenter");
      await attendreTout(page);
      r.datencenter_tous_boutons = await tousBoutons(page);
    } finally { await fermerCompte({ context, konto }); }

    const m = await ouvrirCompte(browser, "p-rolle-material", { pfad: "/material" });
    try {
      await attendreTout(m.page);
      r.material_bestand_tous_boutons = await tousBoutons(m.page);
      const abgleich = m.page.locator('[data-anker="mat-volet-abgleich"]').first();
      if (await abgleich.count().catch(() => 0)) {
        await abgleich.click().catch(() => {});
        await m.page.waitForTimeout(2000);
        r.material_abgleich_tous_boutons = await tousBoutons(m.page);
      }
      const verbrauch = m.page.locator('[data-anker="mat-volet-verbrauch"]').first();
      if (await verbrauch.count().catch(() => 0)) {
        await verbrauch.click().catch(() => {});
        await m.page.waitForTimeout(2000);
        r.material_verbrauch_tous_boutons = await tousBoutons(m.page);
      }
    } finally { await fermerCompte(m); }
  } finally { await browser.close().catch(() => {}); }
  const out = join(OUT_DIR, `remesure-x17-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(out, JSON.stringify(r, null, 2));
  console.log("ÉCRIT:", out);
  console.log("EXIT=0");
})().catch((e) => { console.error(e.message); console.log("EXIT=1"); process.exit(1); });
