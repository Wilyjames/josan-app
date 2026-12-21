// ============================================================
//  M8.css-desktop · nuit du 21.11.2026 · lot css-d-uk-leerstand (base 3858760959) — BANC ROUGE PUIS VERT.
//
//  Mesuré au navigateur (?dev=dispo, Administrator, 1280 × 800) : Unterkunft → « Unterkünfte & Belegung »,
//  la tuile « Leerstand (bezahlt, unbewohnt) ». Quand il y a du Leerstand, son montant s'écrit en C.red brut
//  (#8E2A2A, posé en ligne) : 1,91:1 sur la carte sombre. En clair le même rouge se lit (8,3:1 sur blanc).
//
//  ROUGE : sombre < 4,5:1.   VERT : sombre ≥ 4,5:1 ; clair inchangé (le rouge d'origine, ≥ 4,5:1).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { starten, kontrast } from "./_dispo-1280.js";

let b;
beforeAll(async () => { b = await starten(); }, 240000);
afterAll(async () => { if (b) await b.schliessen(); });
const SEL = "[data-anker='unterkunft.uebersicht.kennzahl.leerstand']";

describe("css-d-uk-leerstand · le montant du Leerstand se lit (≥ 4,5:1) à 1280 px", () => {
  for (const [dunkel, nom] of [[false, "clair"], [true, "sombre"]]) {
    it(`${nom} : le montant ≥ 4,5:1 sur sa carte`, async () => {
      const page = await b.seite({ view: "unterkunft", dunkel, klicks: ["Unterkünfte & Belegung"] });
      await page.waitForSelector(SEL, { timeout: 60000 });
      const m = await kontrast(page, SEL);
      await page.context().close();
      expect(m.length).toBe(1);
      expect(m[0].text, "le monde de démonstration porte du Leerstand (montant > 0)").not.toMatch(/^0,00/);
      if (!dunkel) expect(m[0].farbe, "clair : le rouge d'origine").toBe("rgb(142, 42, 42)");
      expect(m[0].ratio, `« ${m[0].text} » ${m[0].farbe} sur ${m[0].fond}`).toBeGreaterThanOrEqual(4.5);
      expect(b.fremd, "aucune requête hors 127.0.0.1").toEqual([]);
    }, 240000);
  }
});
