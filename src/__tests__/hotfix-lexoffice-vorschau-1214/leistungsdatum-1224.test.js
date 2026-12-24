// A4 24.12 : Lexware refuse `shippingDate` sur une facture d'achat → le Leistungsdatum part dans la Bemerkung, jamais dans son propre champ.
import { expect, it } from "vitest";
import { vorschauVorgaben, vorschauSetzen, vorschauAuftrag, vorschauFehler, bemerkungMitPerson } from "../../modules/kraftstoff/lexofficeVorschau1214.js";
const z = { beleg_datum: "2026-12-09", betrag_aktuell: 41.7, voucher_nummer: "TB-0123456789" };
it("mit Leistungsdatum : in der Bemerkung, vor der Person ; kein eigenes Feld", () => {
  const o = vorschauVorgaben(z, "Test"), f = vorschauSetzen(o, "leistung_datum", "2026-12-08"), a = vorschauAuftrag(f, o, "Test");
  expect(a.werte.leistung_datum).toBeUndefined(); expect(a.werte.bemerkung).toBe("Tankbeleg TB-0123456789 · Leistungsdatum: 08.12.2026 · Person: Test"); expect(vorschauFehler(f, o, "Test")).toBeNull();
});
it("ohne Leistungsdatum : wie bisher", () => { expect(bemerkungMitPerson(vorschauVorgaben(z, "Test"), "Test")).toBe("Tankbeleg TB-0123456789 · Person: Test"); });
