// TÉMOIN (vert attendu) — audit buero-absences : Fixgehalt au prorata calendaire (F2 a, Inhaber). Données inventées.
import { it, expect } from "vitest";
import { bueroLohnMonat } from "../../buero.js";
const sd = (ma) => ({ mitarbeiter: [{ id: "f1", name: "P-Fix", einsatzbereich: "buero", ...ma }], loehne: {} });
const K = { f1: { modus: "fix", fixgehalt: 3100 } };
it("entrée le 15 d'un mois de 31 jours : 17/31", () => expect(bueroLohnMonat([], sd({ eintritt: "2026-10-15" }), "2026-10", K).f1.betrag).toBe(1700));
it("février 2027 (28 j), entrée le 15 : 14/28", () => expect(bueroLohnMonat([], sd({ eintritt: "2027-02-15" }), "2027-02", K).f1.betrag).toBe(1550));
it("sortie le 15.10 : 15/31", () => expect(bueroLohnMonat([], sd({ eintritt: "2026-01-01", austritt: "2026-10-15" }), "2026-10", K).f1.betrag).toBe(1500));
it("mois après la sortie : aucune ligne", () => expect(bueroLohnMonat([], sd({ austritt: "2026-09-30" }), "2026-10", K).f1).toBeUndefined());
