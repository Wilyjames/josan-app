// ============================================================
//  M8.css-desktop · nuit du 21.11.2026 · lot css-d-uk-csv (base 3858760959) — BANC ROUGE PUIS VERT.
//
//  Mesuré au navigateur (?dev=dispo, Administrator, 1280 × 800) : Unterkunft → « Verträge & Zahlungen »,
//  carte « Buchhaltung Unterkunft ». Les deux boutons « ⬇ CSV » portent className="ghost", une classe
//  qu'aucune règle de la feuille ne connaît : ils s'affichent en bouton NATIF du navigateur (pavé gris).
//  En thème sombre : 3,97:1 (rangée du mois) et 2,11:1 (ligne « Preis pro Nacht », qui hérite du gris de .hint).
//
//  ROUGE : sombre < 4,5:1 ; coins à 0 px (bouton natif).   VERT : les deux boutons ≥ 4,5:1 en clair et en sombre,
//  et habillés par la feuille (coins arrondis de .btn).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { starten, kontrast } from "./_dispo-1280.js";

let b;
beforeAll(async () => { b = await starten(); }, 240000);
afterAll(async () => { if (b) await b.schliessen(); });
const SEL = "[data-anker='unterkunft.buchhaltung.csv'], [data-anker='unterkunft.buchhaltung.prognose-csv']";

describe("css-d-uk-csv · les deux boutons « ⬇ CSV » de la Buchhaltung Unterkunft sont habillés et lisibles à 1280 px", () => {
  for (const [dunkel, nom] of [[false, "clair"], [true, "sombre"]]) {
    it(`${nom} : chaque bouton ≥ 4,5:1, coins arrondis`, async () => {
      const page = await b.seite({ view: "unterkunft", dunkel });
      // la tuile de la Zentrale « Verträge & Zahlungen » (premier bouton visible du contenu dont le texte commence ainsi)
      const offen = await page.evaluate(() => { const k = [...document.querySelectorAll("main button, main [role=tab]")].find((e) => e.getBoundingClientRect().width > 2 && (e.innerText || "").replace(/\s+/g, " ").trim().startsWith("Verträge & Zahlungen")); if (!k) return false; k.click(); return true; });
      expect(offen, "la tuile « Verträge & Zahlungen »").toBe(true);
      await page.waitForSelector(SEL, { timeout: 60000 });
      const m = await kontrast(page, SEL);
      await page.context().close();
      expect(m.length).toBe(2);
      for (const k of m) {
        expect(parseFloat(k.radius), `« ${k.text} » : coins`).toBeGreaterThanOrEqual(6);
        expect(k.ratio, `« ${k.text} » ${k.farbe} sur ${k.fond}`).toBeGreaterThanOrEqual(4.5);
      }
      expect(b.fremd, "aucune requête hors 127.0.0.1").toEqual([]);
    }, 240000);
  }
});
