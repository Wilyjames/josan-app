// ============================================================
//  HOTFIX 14.12 · HF-NAV — le profil mitarbeiter (app Mitarbeiter, sans barre latérale Dispo) : clé
//  nav:ordnung_premium_1214 AN et AUS, 1440 et 390, clair et sombre. Banc : scripts/profils-1111/ma-f-banc.mjs.
//  Sortie : docs/releves/nav-ordnung-1214/<clé>-mitarbeiter-<largeur>-<thème>.png + liste-ma.json. DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { bancOuvrir } from "../profils-1111/ma-f-banc.mjs";

const AUS_DIR = path.join(process.cwd(), "docs", "releves", "nav-ordnung-1214");
fs.mkdirSync(AUS_DIR, { recursive: true });
const PROD = { "tagesbericht:modul": "an", "zwilling:mein_zwilling_1205": "an", "ui:ressort_zwilling_1205": "an", "zwilling:regler_1213": "an", "ui:zwilling_menue_oben_1206": "an" };
const B = await bancOuvrir();
const liste = [];
try {
  for (const an of [false, true]) {
    const v = { ...PROD, ...(an ? { "nav:ordnung_premium_1214": "an" } : {}) };
    await B.db.query(`update public.app_config set value = (value - 'nav:ordnung_premium_1214') || $1::jsonb where key = 'read_from'`, [JSON.stringify(v)]);
    for (const breite of [1440, 390]) for (const sombre of [false, true]) {
      const { page, ctx } = await B.ouvrir({ largeur: breite, hauteur: breite === 390 ? 844 : 900, sombre });
      if (sombre) await page.evaluate(() => { document.documentElement.dataset.theme = "dark"; });
      await page.waitForTimeout(800);
      const datei = `${an ? "an" : "aus"}-mitarbeiter-${breite}-${sombre ? "dunkel" : "hell"}.png`;
      const menue = await page.evaluate(() => [...document.querySelectorAll("nav button, nav a, [role=tablist] button")].filter((b) => b.offsetParent !== null).map((b) => b.textContent.trim()).filter(Boolean));
      await page.screenshot({ path: path.join(AUS_DIR, datei) });
      liste.push({ an, breite, sombre, datei, menue });
      console.error(datei, "·", menue.join(" · "));
      await ctx.close();
    }
  }
} finally {
  fs.writeFileSync(path.join(AUS_DIR, "liste-ma.json"), JSON.stringify(liste, null, 1));
  await B.fermer();
  process.exit(0);
}
