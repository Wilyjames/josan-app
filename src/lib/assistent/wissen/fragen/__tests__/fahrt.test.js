// S1-FRAGEN · Fahrt : Tag und Woche der Frage. Erfundene Namen und Beträge.
import { describe, it, expect } from "vitest";
import { fragenStellen } from "../index.js";
import { welt } from "./welt.js";

const chefin = { drole: "chefin", person: { name: "Muster Chefin" } };
const frag = (t, w = welt(), k = chefin) => fragenStellen(t, k, w);
const text = (e) => [e.antwort.kopf, ...e.antwort.zeilen.map((z) => z.text), e.antwort.grenze || ""].join("\n");

describe("S1-FRAGEN · Fahrt", () => {
  it("fg-f1: wer morgen von wo fährt", () => {
    const e = frag("Wer fährt morgen von wo?"); expect(e.antwort.kopf).toBe("Donnerstag, 17.12.2026: 1 Fahrt ist eingetragen."); expect(text(e)).toContain("Abfahrt 05:15 Uhr, von Tor Nord, dabei: Anna Musterfrau");
  });
  it("fg-f2: wer keinen Platz hat", () => {
    expect(text(frag("Wer hat morgen keinen Platz im Auto?"))).toContain("Beispiel Ben: Gleis Beispiel");
  });
  it("fg-f3: Fahrten nach einer Planänderung", () => {
    expect(text(frag("Welche Fahrt ist nach einer Planänderung zu prüfen?"))).toContain("nicht mehr eingeplant Anna Musterfrau");
  });
  it("fg-f4: gesparte Kilometer der Woche, ohne Fahrt kein erfundener Wert", () => {
    expect(frag("Wie viele Kilometer spart die Woche?").antwort.kopf).toContain("sparen 72 km, davon 30 km schon gefahren");
    expect(text(frag("Wie viele Kilometer spart die Woche?", welt({ tot: ["fahrtListe"] })))).toContain("nicht gelesen");
  });
});
