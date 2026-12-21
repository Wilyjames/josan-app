// F10e (audit einsatzsteuerung H4) — <AdressenErfassen> sans `key` : la saisie d'une semaine survivait
// au changement de semaine. Attendu : une instance par semaine (key = tag de la semaine).
import { describe, it, expect } from "vitest";
import { jsxElement, jsxAusfuehren } from "./_app.js";

describe("LOT C · F10e — l'état du dialogue des adresses ne survit pas au changement de semaine", () => {
  it("key = week.tag", async () => {
    const jsx = jsxElement("AdressenErfassen", "onSpeichern", { nurKopf: true });
    const a = await jsxAusfuehren(jsx, { AdressenErfassen: "A", week: { tag: "KW-A", blocks: [] }, data: { stammdaten: { mitarbeiter: [] } }, clean: (x) => x });
    const b = await jsxAusfuehren(jsx, { AdressenErfassen: "A", week: { tag: "KW-B", blocks: [] }, data: { stammdaten: { mitarbeiter: [] } }, clean: (x) => x });
    expect(a.props.key).toBe("KW-A");
    expect(b.props.key).toBe("KW-B");
  });
});
