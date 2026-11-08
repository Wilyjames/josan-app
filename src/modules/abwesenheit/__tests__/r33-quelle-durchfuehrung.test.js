// R3.3 — Eine Krankmeldung, die die Einsatzleitung über die Durchführung
// anlegt (R3.2 F9, quelle "durchfuehrung"), stand in der Übersicht als
// „vom Mitarbeiter beantragt“.
import { describe, it, expect } from "vitest";
import { abwesenheitsListe } from "../logic.js";

describe("R3.3 Herkunft einer Abwesenheit", () => {
  it("quelle durchfuehrung → „aus der Durchführung gemeldet“", () => {
    const l = abwesenheitsListe({ antraege: [
      { id: "D", name: "Dora", typ: "krank", status: "genehmigt", von: "2026-06-01", bis: "2026-06-01", quelle: "durchfuehrung" },
      { id: "B", name: "Berta", typ: "krank", status: "genehmigt", von: "2026-06-01", bis: "2026-06-01", quelle: "buero" },
      { id: "M", name: "Mia", typ: "krank", status: "genehmigt", von: "2026-06-01", bis: "2026-06-01" },
    ], mitarbeiter: [], heute: "2026-06-01" });
    const q = Object.fromEntries(l.krank.map((z) => [z.name, z.quelle]));
    expect(q).toEqual({ Dora: "aus der Durchführung gemeldet", Berta: "telefonisch erfasst", Mia: "vom Mitarbeiter beantragt" });
  });
});
