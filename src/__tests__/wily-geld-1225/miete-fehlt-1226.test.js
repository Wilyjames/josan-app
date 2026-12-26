// S2, 26.12.2026 — der Schirm warnt « Mietmaterial nicht gemessen » ; Wily nannte dem QM 18 € Material, der Statistiker las 1.128 €. Erfundene Zahlen, heute ist der 16.12.2026.
import { describe, expect, it } from "vitest"; import { frag, mit, text } from "../../lib/assistent/wissen/fragen/__tests__/hilfe-neu-1224.js";
const geld = (mehr = {}) => mit("statistikZahlen", { geld: { "monat:2026-12": { erloes: 3, kosten: 100, gewinn: -97, posten: [{ key: "material", label: "Material", betrag: 18 }, { key: "kraftstoff", label: "Kraftstoff", betrag: 12 }], zeilen: [] } }, stunden: {}, ...mehr }), HIN = "Gemietetes Material fehlt hier";
const sagt = (q, mehr, drole = "qm") => text(frag(drole, q, geld(mehr)));
describe("Mietpreise verborgen", () => {
  it("Material, alle Kosten und der Gewinn tragen den Hinweis", () => { for (const q of ["⇢wi-f35 Wie hoch sind die Kosten für Material im Dezember?", "⇢wi-f35 Wie hoch sind die Kosten im Dezember?", "⇢wi-f35 Wie hoch ist der Gewinn im Dezember?"]) expect(sagt(q, { mieteFehlt: true }), q).toContain(HIN); });
  it("Sprit und Umsatz nicht ; und nie, wenn die Preise da sind", () => { for (const q of ["⇢wi-f35 Wie hoch sind die Kosten für Kraftstoff im Dezember?", "⇢wi-f35 Wie hoch ist der Umsatz im Dezember?"]) expect(sagt(q, { mieteFehlt: true }), q).not.toContain(HIN); expect(sagt("⇢wi-f35 Wie hoch sind die Kosten für Material im Dezember?", {})).not.toContain(HIN); });
});
