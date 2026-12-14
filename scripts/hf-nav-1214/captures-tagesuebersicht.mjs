// ============================================================
//  HOTFIX 14.12 · HF-NAV — l'écran « Cockpit » de la Disposition (vue `cockpit`) : « Tagesübersicht » clé
//  nav:ordnung_premium_1214 AN, « Cockpit » AUS. chefin et master, 1440, clair. Lit le fil d'Ariane, la bande et les titres.
//  Sortie : docs/releves/nav-ordnung-1214/<clé>-<profil>-1440-tagesuebersicht.png + liste-tagesuebersicht.json.
//  Banc : scripts/zero-pr-1111/gf-l-lib.mjs (DONNÉES INVENTÉES). Usage : node scripts/hf-nav-1214/captures-tagesuebersicht.mjs
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { banc, warten } from "../zero-pr-1111/gf-l-lib.mjs";

const AUS_DIR = path.join(process.cwd(), "docs", "releves", "nav-ordnung-1214");
const PROD = { "tagesbericht:modul": "an", "zwilling:mein_zwilling_1205": "an", "ui:ressort_zwilling_1205": "an", "zwilling:regler_1213": "an", "ui:zwilling_menue_oben_1206": "an" };
const B = await banc();
const liste = [];
try {
  for (const an of [false, true]) {
    const v = { ...PROD, ...(an ? { "nav:ordnung_premium_1214": "an" } : {}) };
    await B.db.query(`update public.app_config set value = (value - 'nav:ordnung_premium_1214') || $1::jsonb where key = 'read_from'`, [JSON.stringify(v)]);
    for (const p of ["chefin", "master"]) {
      const s = await B.sitzung(p, { viewport: { width: 1440, height: 1100 } });
      // la vue `cockpit` est repliée sous la tête « Disposition » : son bouton reste dans le DOM (ancre menue-eintrag-cockpit)
      const ok = await s.oeffnen("cockpit");
      await s.ruhe(8000); await warten(400);
      const lesen = await s.page.evaluate(() => ({
        oben: (document.querySelector('[data-anker="schale-schirm-titel"]') || {}).textContent || "",
        faden: [...document.querySelectorAll('[data-anker="nav.faden"] li')].map((x) => x.textContent.trim()),
        titel: [...document.querySelectorAll("main h1, main h2, h1, h2")].filter((x) => x.offsetParent !== null).slice(0, 4).map((x) => x.textContent.trim()),
        bande: [...document.querySelectorAll("button, a")].filter((x) => x.offsetParent !== null && !x.closest("nav.side-nav") && !x.closest('[data-anker="nav.faden"]') && /^\s*(Cockpit|Tagesübersicht)/.test(x.textContent || "")).map((x) => x.textContent.trim().slice(0, 60)),
      }));
      const datei = `${an ? "an" : "aus"}-${p}-1440-tagesuebersicht.png`;
      await s.page.screenshot({ path: path.join(AUS_DIR, datei) });
      liste.push({ an, p, ok, datei, ...lesen });
      console.error(datei, ok, JSON.stringify(lesen));
      await s.ctx.close();
    }
  }
} finally {
  fs.writeFileSync(path.join(AUS_DIR, "liste-tagesuebersicht.json"), JSON.stringify(liste, null, 1));
  await B.zu();
}
