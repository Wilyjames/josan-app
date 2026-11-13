// 07.11.2026 · C.aud-lohn DEMANDE 07:24 n°1 — le Stundenzettel au taux EXPLICITE par fonction.
// Monde e2b (inventé), MA_B, octobre : 8 h « 150 SA » au taux explicite 20 € + 8 h « 100 SI » au Grundlohn 14 €.
// Paie juste (272 €), papier faux : « 16 h · 14 € · 272 € » (16 × 14 = 224). Même règle que m11 :
// « le papier dit ce que la paie a fait » — une ligne par taux de Grundlohn (le taux explicite DIT le total : rateFor).
import "../../../../__tests__/_ln-abgleich-aus.js";
import { describe, it, expect } from "vitest";
import { lohnMineureAlleSetzen } from "../../../../lib/lohnMineurs.js";
lohnMineureAlleSetzen(true);   // D1 (13.11) : ces bancs jugent le lot ALLUMÉ (toutes les clés lohn:… sur « an ») ; AUS : mineurs/d1-aus-identique
import { nachweisMonat } from "../../nachweis.js";
import { nachweisVorlageDaten } from "../../nachweisVorlage.js";
import { SD, MA_A, MA_B, welt, einsaetzeVon } from "../e2b-welt.js";

describe("m11b · taux explicite par fonction → une ligne par taux", () => {
  it("MA_B octobre : 8 h × 14 € = 112 € et 8 h × 20 € = 160 € ; Σ = 272 € = la ligne", () => {
    const N = nachweisMonat({ monat: "2026-10", name: MA_B.name, sd: SD, einsaetze: einsaetzeVon(welt()), kategorien: [] });
    const g = N.lohnkosten.grundlohn;
    expect([g.stunden, g.summe]).toEqual([16, 272]);
    expect((g.versionen || []).map((v) => [v.satz, v.stunden, v.summe]).sort()).toEqual([[14, 8, 112], [20, 8, 160]]);
    const zeilen = nachweisVorlageDaten(N).lohnkosten.zeilen.filter((z) => z.label === "Grundlohn");
    for (const z of zeilen) expect(Math.round(z.total * z.menge * 100) / 100).toBe(z.summe);
  });
  it("témoin : MA_A (Grundlohn + Zusatz composé, un seul Grundlohn) → une ligne, pas de `versionen`", () => {
    for (const m of ["2026-09", "2026-10"]) {
      const N = nachweisMonat({ monat: m, name: MA_A.name, sd: SD, einsaetze: einsaetzeVon(welt()), kategorien: [] });
      expect(N.lohnkosten.grundlohn.versionen).toBeUndefined();
    }
  });
});
