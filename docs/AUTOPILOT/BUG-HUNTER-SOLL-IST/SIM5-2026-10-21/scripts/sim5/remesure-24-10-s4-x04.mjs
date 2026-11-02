// Complément ciblé : X04 (mois fermé 2026-09) sous p-rolle-fuhrpark, écran
// Kfz-Kosten — bouton d'ouverture retargeté (le premier essai avait pris le
// lien de menu latéral, pas le « ＋ Kfz-Kosten » du panneau).
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";

const ICI = fileURLToPath(new URL(".", import.meta.url));
const RUN_DIR = join(ICI, "..", "..");
const OUT_DIR = join(RUN_DIR, "RUN", "REMESURE-24-10", "S4");
mkdirSync(OUT_DIR, { recursive: true });

async function attendreContenu(page, { timeoutMs = 40000, taktMs = 1000 } = {}) {
  const depart = Date.now();
  while (Date.now() - depart < timeoutMs) {
    const t = await page.evaluate(() => document.body.innerText).catch(() => "");
    if (!/Wird geladen/i.test(t)) return { ok: true };
    await new Promise((r) => setTimeout(r, taktMs));
  }
  return { ok: false };
}

(async () => {
  const { chromium } = await import("@playwright/test");
  const { hausInDerSeite, wiederholtPruefen, toastsHolen } = await import("../../../../../../scripts/v10/lauf4/ecran/seite.mjs");
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const r = {};
  try {
    const { context, page, konto } = await ouvrirCompte(browser, "p-rolle-fuhrpark", { pfad: "/fzkosten" });
    try {
      await wiederholtPruefen(async () => {
        const h = await page.evaluate(hausInDerSeite).catch(() => ({ haus: false }));
        return { ok: h.haus };
      }, { timeoutMs: 60000, taktMs: 500 });
      await attendreContenu(page);

      // Le bouton réel : <button className="btn-ghost sm no-print">＋ Kfz-Kosten</button>,
      // dans le panneau principal, PAS le lien de menu latéral homonyme.
      const ouvrir = page.locator("main button, .app button", { hasText: "＋" }).filter({ hasText: "Kfz-Kosten" }).first();
      let trouve = await ouvrir.count().catch(() => 0);
      if (!trouve) {
        // repli : n'importe quel bouton portant le signe plein ＋ ET le mot Kfz-Kosten, hors nav
        trouve = await page.locator("button", { hasText: "＋ Kfz-Kosten" }).count().catch(() => 0);
      }
      r.bouton_trouve = !!trouve;
      if (trouve) {
        await page.locator("button", { hasText: "＋ Kfz-Kosten" }).first().click({ timeout: 8000 }).catch(async (e) => { r.clic_erreur = e.message; });
        await page.waitForTimeout(800);
        const conteneur = page.locator('[data-anker="fuhrpark-kfzkosten-erfassen"]').first();
        r.conteneur_present = !!(await conteneur.count().catch(() => 0));
        if (r.conteneur_present) {
          await conteneur.locator("input[type=number]").first().fill("12.00").catch(() => {});
          const champsDate = conteneur.locator("input[type=date]");
          const nDate = await champsDate.count().catch(() => 0);
          r.champ_date_type_date = nDate > 0;
          if (nDate) await champsDate.first().fill("2026-09-15").catch(() => {});
          else {
            const texte = conteneur.locator("input[type=text]").last();
            await texte.fill("2026-09-15").catch(() => {});
          }
          r.valeur_datum_lue = await conteneur.locator("input[type=date], input[type=text]").last().inputValue().catch(() => null);
          await page.screenshot({ path: join(RUN_DIR, "evidence", "REMESURE-24-10-S4", "fzkosten-x04-v2-rempli.png") }).catch(() => {});
          const speichern = conteneur.locator("button", { hasText: "Speichern" }).first();
          r.bouton_speichern_present = !!(await speichern.count().catch(() => 0));
          if (r.bouton_speichern_present) {
            await speichern.click({ timeout: 8000 }).catch((e) => { r.clic_speichern_erreur = e.message; });
            await page.waitForTimeout(2500);
            r.toasts = await toastsHolen(page).catch((e) => ({ erreur: e.message }));
            r.conteneur_toujours_ouvert = !!(await conteneur.count().catch(() => 0));
            await page.screenshot({ path: join(RUN_DIR, "evidence", "REMESURE-24-10-S4", "fzkosten-x04-v2-apres.png") }).catch(() => {});
          }
        }
      }
    } finally { await fermerCompte({ context, konto }); }
  } finally { await browser.close().catch(() => {}); }
  const out = join(OUT_DIR, `remesure-x04-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(out, JSON.stringify(r, null, 2));
  console.log("ÉCRIT:", out);
  console.log("EXIT=0");
})().catch((e) => { console.error(e.message); console.log("EXIT=1"); process.exit(1); });
