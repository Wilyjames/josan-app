// ============================================================
//  K3-MA-AU-2 · 02-M2 — MaAntragAktionen PEINT dès qu'on le nourrit
//  (contrepartie de la clause ⑨ de audit-schirm-rendu : muet à vide).
//  RÉÉCRIT sur le gel 39 : « Zurückziehen » n'est plus dans ce composant —
//  le gel le porte dans MaAntragZurueckziehen.jsx, avec son interrupteur.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import MaAntragAktionen from "../components/MaAntragAktionen.jsx";

const a = { id: "u1", typ: "urlaub", name: "Anna Arndt", status: "eingereicht", von: "2026-11-10", bis: "2026-11-12" };
const zeige = (p) => renderToStaticMarkup(createElement(MaAntragAktionen, { ...p }));

describe("MaAntragAktionen · Schirm", () => {
  it("Rückfrage : der Grund und « Antworten »", () => {
    const h = zeige({ antrag: { ...a, status: "rueckfrage", grund: "Welche Tage genau?" }, zumChat: () => {} });
    expect(h).toContain("Welche Tage genau?");
    expect(h).toContain('data-anker="ma-antrag-antworten"');
    expect(h).toContain("Rückfrage");
  });
  it("abgelehnt : nur der Grund, kein Knopf", () => {
    const h = zeige({ antrag: { ...a, status: "abgelehnt", grund: "Betriebsurlaub" } });
    expect(h).toContain('data-anker="ma-antrag-grund"');
    expect(h).toContain("Betriebsurlaub");
    expect(h).not.toContain("<button");
  });
  it("storniert : der Grund der Rücknahme (zurueckGrund de la porte du gel)", () => {
    expect(zeige({ antrag: { ...a, status: "storniert", zurueckGrund: "Doch gearbeitet" } })).toContain("Doch gearbeitet");
  });
  it("Ansicht nur lesen : « Antworten » gesperrt", () => {
    expect(zeige({ antrag: { ...a, status: "rueckfrage", grund: "?" }, zumChat: () => {}, nurLesen: true })).toContain("disabled");
  });
  it("genehmigt ohne Datum, oder kein Antrag : nichts ; offen : seit 23.12 der Satz, was bis dahin gilt, ohne Knopf", () => {
    expect(zeige({ antrag: a })).toContain('data-anker="ma-antrag-info"');
    expect(zeige({ antrag: a })).not.toContain("<button");
    expect(zeige({ antrag: { ...a, status: "genehmigt", grund: "ok" } })).toBe("");
    expect(zeige({ antrag: null })).toBe("");
  });
});
