// 24.12.2026 — l'ÜZ du jour au Nachweis ne compte que les Schichten que la paie compte.
import { describe, it, expect, beforeEach } from "vitest";
import { an, sdMit, schicht, MA, NAME, MONAT, TAG, leererBefund } from "./_welt.js";
import { berechneLohnMonat } from "../../modules/lohn/logic.js";
import { nachweisMonat } from "../../modules/lohn/nachweis.js";
import { lohnZaehltMarkiert } from "../../modules/lohn/lohnMonatQuelle.js";

const konfig = { nurBestaetigt: true };
const beide = (zeilen, st) => {
  const sd = sdMit(), statusMap = new Map(zeilen.map((e, i) => [e.id, { st: st[i] }])), einsaetze = lohnZaehltMarkiert(zeilen, konfig, statusMap);
  const lohn = berechneLohnMonat({ einsaetze, sd, konfig, monat: MONAT, statusMap }).rows[0];
  const n = nachweisMonat({ monat: MONAT, name: NAME, sd, einsaetze, ist: {}, befund: leererBefund(), kategorien: [] });
  return { lohn: lohn.zuschlagSum, uez: n.lohnkosten.zuschlaege.uez.summe };
};
describe("Nachweis · Überstundenzuschlag des Tages", () => {
  beforeEach(() => an());
  const tag = () => [schicht(TAG(7), "06:00", "11:00", { maId: MA }), schicht(TAG(7), "12:00", "18:00", { maId: MA })];
  it("matin non confirmé : la paie verse 0 €, le Nachweis dit 0 €", () => {
    expect(beide(tag(), ["", "bestaetigt"])).toEqual({ lohn: 0, uez: 0 });
  });
  it("témoin : les deux confirmés, 3 h × 25 % × 20 € = 15 € des deux côtés", () => {
    expect(beide(tag(), ["bestaetigt", "bestaetigt"])).toEqual({ lohn: 15, uez: 15 });
  });
  it("Doppelzeile : la deuxième ligne, plus tôt, ne fait pas d'ÜZ", () => {
    const x = { maId: MA, weekTag: "KW50", tag: 0 };
    const z = [schicht(TAG(7), "07:00", "15:30", { ...x, id: "KW50_0_0_0" }), schicht(TAG(7), "06:00", "14:30", { ...x, id: "KW50_0_0_1" })];
    expect(beide(z, ["bestaetigt", "bestaetigt"])).toEqual({ lohn: 0, uez: 0 });
  });
});
