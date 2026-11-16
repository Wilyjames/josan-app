// ============================================================
//  HOTFIX-FLOTTE · BUCHHALTUNG — le volet (rendu statique, hooks simulés).
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("../hooks.js", () => ({
  useWochenBuch: () => ({ isSuccess: true, data: { klassen: {}, begruendungen: { "KW45-2026": { text: "Umleitung wegen Sperrung", von: "Profil K" } } } }),
  useFahrzeuge: () => ({ fahrzeuge: [{ id: "fz-1", kennzeichen: "XX-T 1" }], gelesen: true }),
  useWochenPrognosen: ({ weeks }) => ({ prognosen: Object.fromEntries(weeks.map((w) => [w.tag, { weekTag: w.tag, summe: { eur: 40, anzahl: 2, offen: 0, vollstaendig: true } }])), laedt: false, regeln: { schwelleProzent: 20 } }),
}));
const { default: KraftstoffBuchhaltung } = await import("../components/KraftstoffBuchhaltung.jsx");
const w = (tag, monday) => ({ tag, monday, blocks: [] });
const WEEKS = [w("KW45-2026", "2026-11-02"), w("KW46-2026", "2026-11-09")];
const ANFRAGEN = [
  { id: "p1", status: "angenommen", maId: "ma-1", name: "Testa Eins", schichtId: "KW45-2026_0_0_0", schichtInfo: { baustelle: "Baustelle Nord", datum: "2026-11-02T00:00:00Z" }, betragFreigegeben: 60 },
  { id: "x2", status: "angenommen", maId: "ma-2", name: "Testb Zwei", betragFreigegeben: 9, createdAt: "2026-11-04T10:00:00Z" },
];

describe("BUCHHALTUNG · le volet du Bericht", () => {
  it("semaines avec prévision, réel, écart, statut et Begründung ; découpage ; analyse ; bouton CSV", () => {
    const html = renderToStaticMarkup(createElement(KraftstoffBuchhaltung, { lt: { anfragen: ANFRAGEN }, weeks: WEEKS, heute: "2026-11-11" }));
    expect(html).toContain("BUCHHALTUNG KRAFTSTOFF");
    expect(html).toContain("KW45-2026");
    expect(html).toContain("erklärt");
    expect(html).toContain("Umleitung wegen Sperrung — Profil K");
    expect(html).toMatch(/\+50 %/);
    expect(html).toContain("kraftstoff.buchhaltung-aufteilung");
    expect(html).toContain("kraftstoff.buchhaltung-anomalien");
    expect(html).toContain("CSV exportieren");
  });
});
