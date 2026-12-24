// Z4, 24.12.2026 : ein Schritt, für den der Zwilling etwas vorbereitet hat, ist nicht « Fertig », solange das Ja fehlt ; und wer « Lohn bezahlt » nicht lesen darf, fragt den Server nicht.
import { describe, expect, it } from "vitest";
import { jaFehlt } from "../LohnMonat.jsx";
import { darfAuszahlungLesen } from "../../../lohn/auszahlung1224.js";
const S = (stand) => ({ id: "vorschuss", stand, wort: "Fertig", grund: [] }), A = (x = {}) => [{ schritt: "vorschuss", auftrag: { id: "a" }, ...x }];
describe("Lohn-Monat : das Ja fehlt", () => {
  it("fertig, aber vorbereitet : « Ja fehlt », nicht grün", () => expect(jaFehlt(S("fertig"), A())).toMatchObject({ stand: "rest", wort: "Ja fehlt" }));
  it("nichts vorbereitet, anderer Schritt, abgelehnt, nicht gelesen : wie es war", () => { for (const l of [[], A({ schritt: "freigabe" }), A({ abgelehnt: "Nein" }), null]) expect(jaFehlt(S("fertig"), l)).toEqual(S("fertig")); });
  it("ein offener Schritt bleibt offen", () => expect(jaFehlt(S("offen"), A())).toEqual(S("offen")));
  it("« Lohn bezahlt » lesen dieselben drei Profile wie am Server", () => expect(["lohn", "chefin", "master", "qm", "teamleiter", "verwaltung", null].map(darfAuszahlungLesen)).toEqual([true, true, true, false, false, false, false]));
});
