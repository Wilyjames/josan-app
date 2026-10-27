// R3.3 · Todo — eine abgeschlossene Aufgabe (geprüft, storniert, verworfen)
// bietet dem Träger keine Knöpfe « In Arbeit » / « Erledigt » mehr.
// Vorher: in der TodoEcke konnte der Träger eine geprüfte Aufgabe mit einem
// Klick auf « In Arbeit » zurücksetzen (Endabnahme ohne Grund, ohne Recht
// und ohne pruefungVerlauf ausgehebelt) oder eine stornierte Aufgabe wieder
// beleben — die Teamleiter-Zeile bietet diese Knöpfe dort bewusst nicht an.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { AufgabeKarte } from "../components/TodoEcke.jsx";

const td = { todoStatus: async () => {}, todoOrganisation: async () => {}, todoNachricht: async () => {}, todoLoeschen: async () => {} };
const wer = { rolle: "lnb" };
const basis = { id: "a1", titel: "LN nachreichen", prioritaet: "wichtig", quelle: "zugewiesen",
  zugewiesenVon: "teamleiter", besitzerRolle: "lnb" };
const karte = (status) => renderToStaticMarkup(
  <AufgabeKarte t={{ ...basis, status }} td={td} wer={wer} toast={() => {}} />);

describe("R3.3 — Statusknöpfe der Trägerkarte", () => {
  for (const status of ["geprueft", "storniert", "verworfen"]) {
    it(`${status}: weder « In Arbeit » noch « Erledigt »`, () => {
      const h = karte(status);
      expect(h).not.toContain("In Arbeit");
      expect(h).not.toMatch(/✓ Erledigt/);
    });
  }
  it("offen: beide Knöpfe bleiben", () => {
    const h = karte("offen");
    expect(h).toContain("In Arbeit");
    expect(h).toMatch(/✓ Erledigt/);
  });
});
