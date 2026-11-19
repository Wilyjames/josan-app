// 07.11.2026 · MINEURS PAIE m11 (AUDIT-lohn AS-4) — le Stundenzettel d'un mois à deux Grundlohn imprime deux lignes.
// Recette de l'audit : taux 20 → 22 € le 15.10 ; nuit du 14.10 (7,5 h) à 20 €, 15.10 (8 h) à 22 € : paie 326,00 €.
// Avant : « 15,5 h · 22,00 € · 326,00 € » (15,5 × 22 = 341). Après : 7,5 h × 20 € = 150 € et 8 h × 22 € = 176 €.
// Esprit de la décision 39 (Proprietaire, 06.09) : « le papier dit ce que la paie a fait ». MONDE INVENTÉ.
import "../../../../__tests__/_ln-abgleich-aus.js";
import { describe, it, expect, afterEach } from "vitest";
import { lohnMineureAlleSetzen } from "../../../../lib/lohnMineurs.js";
lohnMineureAlleSetzen(true);   // D1 (13.11) : ces bancs jugent le lot ALLUMÉ (toutes les clés lohn:… sur « an ») ; AUS : mineurs/d1-aus-identique
import { nachweisMonat } from "../../nachweis.js";
import { nachweisVorlageDaten } from "../../nachweisVorlage.js";
import { berechneLohnMonat } from "../../logic.js";
import { konditionenAnwenden } from "../../konditionen.js";
import { sdMit, schicht, NAME, MA } from "../audit/_audit-welt.js";

afterEach(() => { konditionenAnwenden(null); });
const MONAT = "2026-10";
const ES = () => [schicht(new Date(2026, 9, 14), "08:00", "16:00"), schicht(new Date(2026, 9, 15), "08:00", "16:30")];   // 7,5 h + 8 h nettes

describe("m11 · deux taux, deux lignes de Grundlohn", () => {
  it("20 € puis 22 € dès le 15.10 : 150 € + 176 € = 326 € = la paie", () => {
    konditionenAnwenden([{ id: "g-m11", mitarbeiterId: MA, art: "grundlohn", wert: 22, gueltigAb: "2026-10-15" }]);
    const sd = sdMit(), es = ES();
    const N = nachweisMonat({ monat: MONAT, name: NAME, sd, einsaetze: es });
    expect(N.lohnkosten.grundlohn.summe).toBe(326);
    expect(N.lohnkosten.grundlohn.versionen.map((v) => [v.satz, v.stunden, v.summe])).toEqual([[20, 7.5, 150], [22, 8, 176]]);
    const zeilen = nachweisVorlageDaten(N).lohnkosten.zeilen.filter((z) => z.label === "Grundlohn");
    expect(zeilen.map((z) => [z.total, z.menge, z.summe])).toEqual([[7.5, 20, 150], [8, 22, 176]]);
    for (const z of zeilen) expect(Math.round(z.total * z.menge * 100) / 100).toBe(z.summe);   // se refait à la calculette
    const L = berechneLohnMonat({ einsaetze: es, sd, konfig: { nurBestaetigt: false }, monat: MONAT }).rows[0];
    expect(L.grund).toBe(326);
  });
  it("témoin : un seul taux → une ligne, pas de `versionen`", () => {
    const N = nachweisMonat({ monat: MONAT, name: NAME, sd: sdMit(), einsaetze: ES() });
    expect(N.lohnkosten.grundlohn.versionen).toBeUndefined();
    expect(nachweisVorlageDaten(N).lohnkosten.zeilen.filter((z) => z.label === "Grundlohn")).toHaveLength(1);
  });
});
