// ============================================================
//  K3-MA-AU-2 · 02-M1/M2 — MaAntragAktionen PEINT dès qu'on le nourrit
//  (contrepartie de la clause ⑨ de audit-schirm-rendu : muet à vide).
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import MaAntragAktionen from "../components/MaAntragAktionen.jsx";

const a = { id: "u1", typ: "urlaub", name: "Anna Arndt", status: "eingereicht", von: "2026-11-10", bis: "2026-11-12" };
const zeige = (p) => renderToStaticMarkup(createElement(MaAntragAktionen, { name: "Anna Arndt", toast: () => {}, ...p }));

describe("MaAntragAktionen · Schirm", () => {
  it("offen, mit Schreiber : « Zurückziehen »", () => {
    const h = zeige({ antrag: a, setAntraege: async () => true });
    expect(h).toContain('data-testid="ma-antrag-zurueckziehen"');
    expect(h).not.toContain("disabled");
  });
  it("Rückfrage : Grund, « Antworten » und « Zurückziehen »", () => {
    const h = zeige({ antrag: { ...a, status: "rueckfrage", grund: "Welche Tage genau?" },
      setAntraege: async () => true, zumChat: () => {} });
    expect(h).toContain("Welche Tage genau?");
    expect(h).toContain('data-testid="ma-antrag-antworten"');
    expect(h).toContain('data-testid="ma-antrag-zurueckziehen"');
  });
  it("abgelehnt : nur der Grund, kein Knopf", () => {
    const h = zeige({ antrag: { ...a, status: "abgelehnt", grund: "Betriebsurlaub" }, setAntraege: async () => true });
    expect(h).toContain('data-testid="ma-antrag-grund"');
    expect(h).toContain("Betriebsurlaub");
    expect(h).not.toContain("ma-antrag-zurueckziehen");
  });
  it("Ansicht nur lesen : gesperrt", () => {
    expect(zeige({ antrag: a, setAntraege: async () => true, nurLesen: true })).toContain("disabled");
  });
  it("genehmigt ohne Grund, oder kein Antrag : nichts", () => {
    expect(zeige({ antrag: { ...a, status: "genehmigt" }, setAntraege: async () => true })).toBe("");
    expect(zeige({ antrag: null })).toBe("");
  });
});
