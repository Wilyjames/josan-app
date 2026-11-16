// AUDIT 10.11.2026 · LOHN m6 — trois totaux d'heures en cours de mois : la vue MA « Stunden » ne compte une Schicht
// qu'une fois finie ; le Lohn-Monat comptait déjà, le jour même, la Schicht confirmée pas encore commencée
// (« Pirmasens (kommt noch) »). Même règle maintenant : le jour `bisTag`, l'heure de fin juge (`bisJetzt`).
// ROUGE sur d0102ce0b3.
import { describe, it, expect } from "vitest";
import { zaehltMit, normLohnKonfig } from "../logic.js";
import { lohnMonatKonfig } from "../lohnMonatQuelle.js";
import { heuteIso } from "../../../lib/dates.js";

const MONTAG = "2026-11-09T00:00:00";
const ms = (iso) => new Date(iso).getTime();
const schicht = (tag, datum, von, bis) => ({ id: "s" + tag + von, name: "MA-A", monday: MONTAG, tag, date: datum, von, bis, wirk: { lohn: true, zuschl: true } });
const K = (jetzt) => normLohnKonfig({ nurBestaetigt: false, bisTag: "2026-11-10", bisJetzt: ms(jetzt) });

describe("Lohn m6 · une Schicht compte au Lohn-Monat quand elle est finie, comme dans la vue MA", () => {
  it("① aujourd'hui 12:00 : la Schicht 14:00–22:00 ne compte pas encore", () => {
    expect(zaehltMit(schicht(1, "2026-11-10", "14:00", "22:00"), K("2026-11-10T12:00:00"), null)).toBe(false);
  });
  it("② aujourd'hui 12:00 : la Schicht 06:00–10:00, finie, compte", () => {
    expect(zaehltMit(schicht(1, "2026-11-10", "06:00", "10:00"), K("2026-11-10T12:00:00"), null)).toBe(true);
  });
  it("③ la veille compte, quelle que soit l'heure", () => {
    expect(zaehltMit(schicht(0, "2026-11-09", "14:00", "22:00"), K("2026-11-10T00:30:00"), null)).toBe(true);
  });
  it("④ sans `bisJetzt` (un autre jour que aujourd'hui, ou un calcul pur), la règle du jour seul reste", () => {
    expect(zaehltMit(schicht(1, "2026-11-10", "14:00", "22:00"), normLohnKonfig({ nurBestaetigt: false, bisTag: "2026-11-10" }), null)).toBe(true);
  });
  it("⑤ lohnMonatKonfig pose `bisJetzt` pour aujourd'hui seulement", () => {
    expect(Number.isFinite(lohnMonatKonfig({}, heuteIso()).bisJetzt)).toBe(true);
    expect(lohnMonatKonfig({}, "2026-01-15").bisJetzt).toBeUndefined();
  });
});
