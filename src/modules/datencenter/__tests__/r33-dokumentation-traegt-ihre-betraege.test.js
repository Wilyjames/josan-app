// R3.3 · Datencenter — die Dokumentation trägt seit Agent D das Feld
// `betraege`. Die alte Regel hielt jede Chronik der Abteilungen lohn /
// mitarbeiter für « mit Beträgen » : die eigenen Chroniken des Teamleiters
// verschwanden unter « Lohnabrechnungen » (vertraulich).
import { it, expect } from "vitest";
import { dokumentationMitBetraegen, sammleDokumente, nurSichtbareKategorien } from "../logic.js";

it("das Feld entscheidet ; ohne Feld (alte Einträge) bleibt die alte, vorsichtige Regel", () => {
  expect(dokumentationMitBetraegen({ abteilungId: "mitarbeiter", variante: "", betraege: false })).toBe(false);
  expect(dokumentationMitBetraegen({ abteilungId: "koordination", betraege: true })).toBe(true);
  expect(dokumentationMitBetraegen({ abteilungId: "mitarbeiter", variante: "" })).toBe(true);
  expect(dokumentationMitBetraegen({ abteilungId: "mitarbeiter", variante: "ohneBetraege" })).toBe(false);
  expect(dokumentationMitBetraegen(null)).toBe(false);
});

it("die Chronik ohne Beträge sieht der Teamleiter im Datencenter", () => {
  const dokumentationen = [{ id: "c1", dateiId: "f1", nummer: "MA-2026-1", version: 1, titel: "Chronik",
    abteilungId: "mitarbeiter", variante: "", betraege: false, erstelltAm: "2026-10-27T10:00:00Z" }];
  const doks = sammleDokumente({ dokumentationen });
  const c = doks.find((d) => d.id === "dokumentation:c1");
  expect(c.kategorie).toBe("dokumentation");
  expect(nurSichtbareKategorien(doks, "teamleiter").map((d) => d.id)).toContain("dokumentation:c1");
});
