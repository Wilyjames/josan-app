// ============================================================
//  M8.lohn · nuit du 21.11.2026 · lot css-lohn-feiertage (base N2 2fa30c8c64) — BANC ROUGE PUIS VERT.
//  OUI de M3 (607w, point 5) : contraste seul, encre seule, App.jsx 1+/1−.
//
//  Mesuré au navigateur (?dev=dispo, Administrator, 1280 × 800) : Lohn-Monat → « Zuschläge & Feiertage »,
//  la liste des jours fériés. Chaque pastille de date porte son encre EN LIGNE (App.jsx, ZuschlagConfig) :
//  var(--feiertag-tx, #8F7434) sur var(--feiertag-fl, #F6EFDD). Les deux jetons ne sont définis qu'en sombre
//  (src/styles/dunkel.js) ; en clair c'est le repli qui rend : #8F7434 sur #F6EFDD = 3,88:1 (12 px, 600).
//
//  ROUGE : clair < 4,5:1.   VERT : clair ≥ 4,5:1 (repli = l'or foncé de --tx-gold, #6F5926) ;
//  le fond clair et tout le sombre restent ceux d'avant. Le banc ne lit que des dates : aucun montant.
//  CAPTURE_DIR=<dossier> pose une capture de la liste (dates seules) par thème — jamais dans le dépôt.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import path from "node:path";
import process from "node:process";
import { starten, kontrast } from "./_dispo-1280.js";

let b;
beforeAll(async () => { b = await starten(); }, 240000);
afterAll(async () => { if (b) await b.schliessen(); });
const SEL = "span.wchip[style*='--feiertag-tx']";

describe("css-lohn-feiertage · les dates des jours fériés se lisent (≥ 4,5:1) à 1280 px", () => {
  for (const [dunkel, nom] of [[false, "clair"], [true, "sombre"]]) {
    it(`${nom} : chaque pastille de date ≥ 4,5:1 sur son fond`, async () => {
      const page = await b.seite({ view: "lohnmonat", dunkel, klicks: ["Zuschläge & Feiertage"] });
      await page.waitForSelector(SEL, { timeout: 60000 });
      const m = await kontrast(page, SEL);
      if (process.env.CAPTURE_DIR) await page.locator(SEL).first().locator("xpath=..").screenshot({ path: path.join(process.env.CAPTURE_DIR, `pastilles-${nom}.png`) });
      await page.context().close();
      expect(m.length, "le monde de démonstration porte des jours fériés").toBeGreaterThan(0);
      for (const x of m) {
        expect(x.text, "une date, rien d'autre").toMatch(/^\d{2}\.\d{2}\.\d{4}/);   // 25.12 : le jour s'écrit à l'allemande
        expect(x.fond, `${nom} : le fond d'avant`).toBe(dunkel ? "rgb(38,34,26)" : "rgb(246,239,221)");
        if (dunkel) expect(x.farbe, "sombre : l'encre d'avant").toBe("rgb(212, 188, 133)");
        expect(x.ratio, `« ${x.text} » ${x.farbe} sur ${x.fond}`).toBeGreaterThanOrEqual(4.5);
      }
      expect(b.fremd, "aucune requête hors 127.0.0.1").toEqual([]);
    }, 240000);
  }
});
