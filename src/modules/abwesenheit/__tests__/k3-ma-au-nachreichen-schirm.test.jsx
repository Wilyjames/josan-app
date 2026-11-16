// ============================================================
//  K3-FIX-MA-AU · 02-H1 — le geste « AU nachreichen » PEINT dès qu'on le
//  nourrit (contrepartie de la clause ⑨ de audit-schirm-rendu : muet à vide,
//  par dessein).
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import MaAuNachreichen from "../components/MaAuNachreichen.jsx";

const krank = { id: "k1", typ: "krank", name: "Anna Arndt", status: "genehmigt", von: "2026-10-26", bis: "2026-10-28" };
const zeige = (p) => renderToStaticMarkup(createElement(MaAuNachreichen, { name: "Anna Arndt", toast: () => {}, ...p }));

describe("MaAuNachreichen · Schirm", () => {
  it("Krank ohne AU, mit Schreiber : der Knopf ist da", () => {
    const h = zeige({ antrag: krank, setAntraege: async () => true });
    expect(h).toContain('data-testid="ma-au-nachreichen"');
    expect(h).toContain("AU nachreichen");
    expect(h).not.toContain("disabled");
  });
  it("Ansicht nur lesen : der Knopf ist gesperrt", () => {
    expect(zeige({ antrag: krank, setAntraege: async () => true, nurLesen: true })).toContain("disabled");
  });
  it("AU schon da, Urlaub, oder kein Schreiber : nichts", () => {
    expect(zeige({ antrag: { ...krank, fileId: "f" }, setAntraege: async () => true })).toBe("");
    expect(zeige({ antrag: { ...krank, typ: "urlaub" }, setAntraege: async () => true })).toBe("");
    expect(zeige({ antrag: krank, setAntraege: null })).toBe("");
  });
});
