// MA-3 · 24.12.2026 — « Bestätigungen » dit si la personne a ouvert son plan, et n'affirme rien qu'elle n'a pas lu. Données inventées.
import { it, expect } from "vitest";
import { planGeoeffnetWort as w } from "../../modules/bestaetigung/planGeoeffnetWort1224.js";
const X = { tag: "28.12-03.01.27", maId: "ma-1", gesendetAm: "2026-12-24T12:00:00Z", jetzt: new Date("2026-12-24T14:00:00Z") };
const zeile = (am) => [{ tag: X.tag, mitarbeiterId: "ma-1", zuletztAm: am }];
it("ouvert, jamais ouvert, ouvert avant l'envoi", () => {
  expect(w(zeile("2026-12-24T13:30:00Z"), X)).toEqual({ art: "ja", wort: "zuletzt geöffnet", zeit: "vor 30 min" });
  expect(w([], X).art).toBe("nie"); expect(w([{ ...zeile("2026-12-24T13:30:00Z")[0], mitarbeiterId: "ma-2" }], X).art).toBe("nie"); expect(w(zeile("2026-12-24T09:00:00Z"), X).art).toBe("alt");
});
it("moins d'une heure avant l'envoi : l'heure seule, pas « nicht geöffnet » (le téléphone annonce une fois par heure)", () => expect(w(zeile("2026-12-24T11:30:00Z"), X).art).toBe("ja"));
it("pas lu, pas envoyé, sans fiche : rien", () => { expect(w(null, X)).toBe(null); expect(w([], { ...X, gesendetAm: null })).toBe(null); expect(w([], { ...X, maId: "" })).toBe(null); });
