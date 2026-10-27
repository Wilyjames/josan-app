// R34 (27.10.2026) · Nachtrag- und Projekt-PDF gehen an den Kunden. Vorher:
// Zeitraum „2026-10-01 – 2026-12-31“, Stunden „12.50“, Menge „2.5 h“.
import { describe, it, expect } from "vitest";
import { nachtragDokument, projektDokument } from "../export.js";

const projekt = { titel: "Mühlheim Süd – Gleiserneuerung", pnr: "P-104", kunde: "DB InfraGO", anrs: ["A-1", "A-2"],
  zeitraum: { von: "2026-10-01", bis: "2026-12-31" } };
const text = (d) => JSON.stringify(d);

describe("R34 · Projekt-Dokumente sprechen deutsch", () => {
  it("Nachtrag: Zeitraum TT.MM.JJJJ, Menge mit Komma", () => {
    const d = nachtragDokument({ projekt, nachtrag: { nr: "N-3", menge: 2.5, einheit: "h", betrag: 120, typ: "stunden", betreff: "Mehrarbeit" } });
    const zr = d.meta.find(([k]) => k === "Zeitraum");
    expect(zr[1]).toBe("01.10.2026 – 31.12.2026");
    expect(text(d.bloecke)).toContain("2,5 h");
    expect(text(d.bloecke)).not.toContain("2.5 h");
  });
  it("Projekt: Stunden mit Komma in Tabelle, Summe und Kennzahl", () => {
    const ist = { schichten: 3, gesamtStunden: 22.5, verbraucht: 900,
      perioden: { kw: [{ label: "KW 44", schichten: 3, stunden: 22.5, verbraucht: 900 }] } };
    const d = projektDokument({ projekt, ist, budget: { gesamt: 5000, verbraucht: 900, rest: 4100 }, ansicht: "kw" });
    const t = text(d.bloecke);
    expect(t).toContain("22,50");
    expect(t).not.toContain("22.50");
  });
});
