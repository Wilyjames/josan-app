// ============================================================
//  LN-ABGLEICH · lot E1 (05.11.2026) — la sous-vue « Lohn-Monat » (App.jsx,
//  LohnMonatView) taisait le Ausgleich d'un mois déjà payé et l'avertissement
//  « hier nicht noch einmal auszahlen oder exportieren » (alte Regel), alors
//  qu'elle garde son export CSV/DATEV. Elle les dit désormais, en lecture
//  seule, par la même fonction que LohnBereich. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { lohnAusgleichSaetze } from "../../components/lohnAusgleichSaetze.js";
import { quelle } from "../_quelle.js";   // T36 : App.jsx + écrans sortis (Stammdaten…)

describe("Lohn-Monat — Ausgleich sichtbar", () => {
  it("① Ausgleich aus dem Vormonat : bereits ausgezahlt, neu, Ausgleich, et où il est verrechnet", () => {
    const [s] = lohnAusgleichSaetze({ mk: "2026-11", ausgleichMonat: { monat: "2026-10", alteRegel: false,
      summe: { personen: 2, bereitsAusgezahlt: 3000, neu: 3120.5, ausgleich: 120.5 } } });
    expect(s.art).toBe("vormonat");
    expect(s.text).toContain("Ausgleich aus dem wieder geöffneten Monat");
    expect(s.text).toContain("bereits ausgezahlt");
    expect(s.text).toContain("+120,50");
    expect(s.text).toContain("Lohn (automatisch)");
  });
  it("② Monat nach alter Regel ausgezahlt : l'avertissement d'export", () => {
    const l = lohnAusgleichSaetze({ mk: "2026-10", ausgleichEigen: { alteRegel: true, gesamt: { bereitsAusgezahlt: 1000, neu: 950 }, summe: { ausgleich: -50 } } });
    expect(l.map((x) => x.art)).toEqual(["eigen"]);
    expect(l[0].text).toContain("bereits ausgezahlt (alte Regel)");
    expect(l[0].text).toContain("hier nicht noch einmal auszahlen oder exportieren");
  });
  it("③ rien à compenser : aucun bandeau", () => {
    expect(lohnAusgleichSaetze({ mk: "2026-11" })).toEqual([]);
  });
  it("④ LohnMonatView porte le bandeau (même calcul que LohnBereich)", () => {
    const app = quelle();
    expect(app).toContain("<LohnAusgleichHinweis lmq={lmq} sd={sd} ist={ist} befund={befund} mk={mk}/>");
    // l'import est du CODE, pas la fin d'un commentaire `//` de la même ligne (vu au lint : no-undef)
    const zeile = app.split("\n").find((l) => l.includes('import LohnAusgleichHinweis from "../components/LohnAusgleichHinweis.jsx"')) || "";
    const vorKommentar = zeile.split(" // ")[0];
    expect(vorKommentar).toContain('import LohnAusgleichHinweis from "../components/LohnAusgleichHinweis.jsx"');
    expect(vorKommentar).toContain('import FicheLueckenHinweis from "../modules/stammdaten/FicheLueckenHinweis.jsx"');
    const k = readFileSync(new URL("../../components/LohnAusgleichHinweis.jsx", import.meta.url), "utf8");
    expect(k).toContain("lohnAusgleichBauer({");
    expect(k).not.toMatch(/sSet|setLohn|logEreignis/);
  });
});
