// Audit métier 10.11.2026 · tank-fuhrpark m3 — le MA lisait « [Unterkunft-Prüfung: Geprüft: …] Nur Mo + Di je 1 Fahrt »
// dans le détail de sa demande : la trace du contrôle interne. Il ne lit plus que la Notiz ; le Verlauf garde la trace.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import TankBlattDetail from "../TankBlattDetail.jsx";
import { pruefungNotiz, PRUEFUNG_ERGEBNISSE } from "../../unterkunft/tankgeld.js";
import { hinweisNotiz } from "../../kraftstoff/fahrerHinweise.js";

const detail = (notiz) => renderToStaticMarkup(<TankBlattDetail anfrage={{ id: "a1", status: "angenommen", betragFreigegeben: 20, bearbeitungNotiz: notiz, createdAt: "2026-11-02T08:00:00Z" }} />);

describe("audit 10.11 tank m3 — la note interne n'arrive pas chez le MA", () => {
  const key = PRUEFUNG_ERGEBNISSE[0].key;
  it("préfixe « Unterkunft-Prüfung » : le MA lit la Notiz seule", () => {
    const gespeichert = pruefungNotiz(key, "Nur Mo + Di je 1 Fahrt");
    expect(gespeichert).toMatch(/^\[Unterkunft-Prüfung:/);   // ce qui est stocké ne change pas (Verlauf)
    const h = detail(gespeichert);
    expect(h).toContain("Nur Mo + Di je 1 Fahrt");
    expect(h).not.toContain("Unterkunft-Prüfung");
  });
  it("suffixe « Trotz Hinweis » : non plus", () => {
    const h = detail(hinweisNotiz("OK so", [{ text: "Führerschein läuft ab" }], "Chef hat zugestimmt"));
    expect(h).toContain("OK so");
    expect(h).not.toContain("Trotz Hinweis");
    expect(h).not.toContain("Führerschein läuft ab");
  });
  it("une Notiz ordinaire reste entière", () => {
    expect(detail("Fahrt zur Schicht — freigegeben")).toContain("Fahrt zur Schicht — freigegeben");
  });
});
