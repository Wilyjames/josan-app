// A2-TERRAIN · 23.12.2026 — lot 8 : à l'Audit, un nombre dit sa période, un jour s'écrit en allemand, et trois absences ont trois phrases. Données inventées.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { kennzahlZeile, parcoursKennzahlen } from "../parcours.js";
import { mappePaketBefunde } from "../mappePaket.js";
const basis = (nks) => Object.fromEntries(parcoursKennzahlen({ nks, zeitraum: { von: "2026-12-01", bis: "2026-12-23" }, jetzt: "2026-12-23T10:00:00.000Z", ziel: { art: "qm", id: "x", bezeichnung: "Probe" } }).messungen.map((m) => [m.fehlendeQuelle || m.schluessel, kennzahlZeile(m).basis]));
describe("Audit: Zahlen und Wörter", () => {
  it("hier nicht gezählt und nicht gelesen sind zwei Sätze ; Risiken und Ergebnisse haben ihre Quelle (N6 24.12)", () => {
    const b = basis([]);
    expect(b.risiken).toBeFalsy(); expect(b.ergebnisse).toBeFalsy();
    expect(b.paketLaeufe).toBe("Nachweis-Pakete werden in dieser Ansicht nicht gezählt");
    expect(b.lnDeckung).toBe("Leistungsnachweise werden in dieser Ansicht nicht gezählt");
    expect(Object.values(b).join(" ")).not.toContain("nicht gelesen");
    expect(basis(null).nichtkonformitaeten).toBe("Quelle nicht gelesen: Nichtkonformitäten");
  });
  it("das Paket nennt die Tage deutsch", () => {
    const [x] = mappePaketBefunde([{ aNummer: "A-1", glieder: [{ code: "leistungsnachweis", wort: "Leistungsnachweis", stand: "fehlt", hinweis: "1 von 1 Tagen ohne angenommenen LN: 2026-12-23" }] }]);
    expect(x.text).toBe("1 von 1 Tagen ohne angenommenen LN: 23.12.2026");
  });
  it("die Schritte 3 und 4 sagen, welche Zeit gezählt ist", () => {
    const s = readFileSync("src/modules/audit/components/AuditParcours.jsx", "utf8");
    expect(s.match(/\{zaehlSatz\}/g)).toHaveLength(2); expect(s).not.toMatch(/\{[gl]\.hinweis\}</);
  });
});
