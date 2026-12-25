// Z0, 25.12.2026 — die zweite Hälfte eines Satzes geht nicht still verloren. Erfundene Namen.
import { describe, expect, it } from "vitest"; import { mitRest, restGesagt, restHinweis } from "../../modules/assistent/restGesagt1225.js";
describe("der Teil, von dem die Antwort nichts sagt", () => {
  for (const [q, g, r] of [
    ["zeig die entscheidungen aus kw 51 und druck se aus", "104 offene Punkte. Dringendste zuerst.", "druck se aus"],
    ["dario hört auf zum 31.1., trag den austritt ein und sperr dann den zugang", "Dario Beispiel geht zum 31.01.2027. Aufgabe an die Verwaltung", "sperr dann den zugang"],
    ["20 absperrbaken ins lager rein, der lieferschein is das foto, häng den dran", "Lieferung buchen Artikel Absperrbake Bestand neu 20", "häng den dran"],
    ["in der wohnung modell geht die heizung nich, meld das dem vermieter", "Mangel melden Wohnung Modell Heizung", "meld das dem vermieter"],
  ]) it(q, () => expect(restGesagt(q, g)).toBe(r));
  it("sonst schweigt die Zeile", () => { for (const [q, g] of [["schreib enno er soll kommen und die lampe mitbringen und druck das aus", "Nachricht senden"], ["der wagen hat nen platten, meld das", "Panne eintragen"], ["zeig den plan und druck ihn", "Wochenplan drucken"], ["trag alba krank ein und sag ihr bescheid", "Krankmeldung. Danach eine Nachricht an Alba"], ["nimm enno raus und druck den plan", "Das habe ich nicht sicher verstanden."], ["zeig mir den plan", "Wochenplan"], ["einschreiben an kunde zwei eintragen, sendungsnummer kommt noch", "Postausgang"], ["", ""]]) expect([q, restGesagt(q, g)]).toEqual([q, null]); });
  it("auf der Karte steht eine Zeile mehr, unter der Antwort ein Hinweis", () => {
    const b = { titel: "Lieferung buchen", entwurf: { art: "x", zeilen: [["Artikel", "Absperrbake"]] }, pruefungen: [] }, k = mitRest(b, "buch 20 absperrbaken ein und druck das etikett"); expect(k.entwurf.zeilen.at(-1)).toEqual(["Noch nicht gemacht", "druck das etikett"]); expect(b.entwurf.zeilen).toHaveLength(1); expect(mitRest(b, "buch 20 absperrbaken ein")).toBe(b); expect(mitRest(null, "x")).toBe(null);
    expect(restHinweis({ art: "antwort", saetze: [{ text: "104 offene Punkte" }] }, "zeig die entscheidungen aus kw 51 und druck se aus")).toContain("„druck se aus“"); expect(restHinweis({ art: "refus", saetze: [] }, "zeig den plan und druck se aus")).toBe(null);
  });
});
