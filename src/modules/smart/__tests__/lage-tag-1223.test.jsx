// S5-LAGE · 23.12.2026 — « Dein Tag » sous la liste : rien n'y est dit deux fois.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { ProfilTagAnsicht } from "../profil/ProfilTag.jsx";
const zeile = (id, mehr = {}) => ({ id, art: "offen", wort: id, punkte: [], zahl: 2, ton: "rot", ziel: null, ...mehr });
const t = { phase: "morgen", tag: "2030-01-09", zuerst: { id: "x", was: "Erste Sache", wo: null, wann: null, folge: null, ziel: null, ton: "rot" }, zeilen: [zeile("AusDerListe", { regeln: ["ln_fehlt"] }), zeile("AusDemMetier")], ersteZeile: null, nichtGelesen: [], erledigt: null, auftraege: [] };
const html = (p) => renderToStaticMarkup(<ProfilTagAnsicht t={t} {...p} />);
describe("Dein Tag", () => {
  it("sous la liste : ni la première chose, ni ce qui vient de la file ; le métier reste", () => {
    const h = html({ unterListe: true }); expect(h).toContain("Dein Tag"); expect(h).toContain("AusDemMetier"); for (const w of ["Erste Sache", "AusDerListe", "Heute zuerst"]) expect(h).not.toContain(w);
    expect(renderToStaticMarkup(<ProfilTagAnsicht unterListe t={{ ...t, zeilen: [] }} />)).not.toContain("Heute wartet nichts auf dich");
  });
  it("seul, il ne change pas", () => { const h = html({}); for (const w of ["Erste Sache", "AusDerListe", "Heute zuerst"]) expect(h).toContain(w); });
});
