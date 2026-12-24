import { describe, it, expect } from "vitest";
import { ebenEntschieden, entschieden } from "../modell.js";
import { stadtWahlen } from "../../../planspielFassung/direkt/entschieden.js";
describe("eben entschieden, die Liste ist noch vom Stand davor", () => {
  const offen = [{ id: "a", titel: "Nordhafen: Tom Beispiel kann morgen nicht kommen", person: "Tom Beispiel" }, { id: "b", titel: "Nordhafen: Fahrzeug fehlt", person: "" }];
  const w = (titel, ms, mehr = {}) => ({ id: titel + ms, titel, ms, zurueck: false, ...mehr }), A = "Nordhafen: die Person kann morgen nicht kommen: die Person springt ein";
  it("der Fall wird ohne Namen erkannt ; nur nach der Lesung", () => {
    expect([...ebenEntschieden(offen, [w(A, 20)], 10)]).toEqual([["a", 20]]); expect(ebenEntschieden(offen, [w(A, 10)], 10).size).toBe(0);
    expect(ebenEntschieden(offen, null, 10).size).toBe(0); expect(ebenEntschieden(null, [w(A, 20)], 10).size).toBe(0); expect(ebenEntschieden(offen, [w(A, 20)], null).size).toBe(0);
  });
  it("zurückgenommen zählt nicht ; ein ähnlicher Titel auch nicht", () => { expect(ebenEntschieden(offen, [w(A, 20, { zurueck: true })], 10).size).toBe(0); expect(ebenEntschieden(offen, [w("Nordhafen: Fahrzeug fehlt am Montag: x", 20)], 10).size).toBe(0); });
});
it("ein Schritt zurück, einer bleibt: nicht mehr « übernommen »", () => {
  const jetzt = Date.parse("2030-01-09T10:00:00Z"), e = (id, aktion, nachher, ts) => ({ id, aktion, ref: "p1", nachher, ts, details: { weg: "Weg" } }), les = { tagebuchAus: (l) => l.filter((x) => x.aktion === "planspiel_geste").map((x) => ({ id: x.id, titel: "t", wort: "übernommen" })) };
  const an = e("1", "planspiel_geste", "ganz", "2030-01-09T09:00:00Z"), zu = (n) => e("2", "planspiel_geste_zurueck", n, "2030-01-09T09:05:00Z");
  expect(stadtWahlen([an], les, { jetzt })[0]).toMatchObject({ stand: "übernommen", zurueck: null });
  expect(stadtWahlen([an, zu("teilweise")], les, { jetzt })[0]).toMatchObject({ stand: "zum Teil zurückgenommen", zurueck: null });
  expect(stadtWahlen([an, zu("zurueck")], les, { jetzt })[0].zurueck).toBeTruthy();
});
it("nach einer Panne fertig gemacht, von wem auch immer: die Zeile davor sagt nicht mehr „Offen: Plan senden“", () => {
  const halb = { id: "1", um: "2030-01-09T09:00:00Z", titel: "Nordhafen: die Person springt ein", stand: "nur teilweise", offen: "2 von 3 Schritten gemacht. Offen: Plan senden." }, ganz = { id: "2", um: "2030-01-09T09:10:00Z", titel: halb.titel, stand: "übernommen", offen: "" };
  const noch = (l) => entschieden({ wahlen: l }).find((x) => x.id === "1").noch;
  expect(noch([ganz, halb])).toBe("Der Rest ist danach erledigt worden."); expect(noch([halb])).toContain("Offen: Plan senden");
  for (const x of [{ um: "2030-01-09T08:00:00Z" }, { titel: "Nordhafen: anderer Weg" }, { zurueck: { um: "2030-01-09T09:20:00Z" } }]) expect(noch([{ ...ganz, ...x }, halb])).toContain("Offen: Plan senden");
});
