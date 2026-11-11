// ============================================================
//  mod-erfahrung 2 — LA DATE D'UNE LEÇON EST CELLE DE BERLIN.
//
//  Cas : une leçon tenue en Nachtschicht le 11.11.2026 à 00:30 (Berlin) est
//  enregistrée « 2026-11-10T23:30:00.000Z ». La carte coupait les dix premiers
//  caractères : elle affichait « 10.11.2026 », la veille. De même en été
//  (00:00–02:00), pour la date de clôture et pour la date d'une source.
//  Un jour nu (« 2026-07-10 », la période de la statistique) ne bouge pas.
//  Monde inventé.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ErfahrungKarte } from "../../modules/erfahrung/components/ErfahrungAbschnitt.jsx";
import { lehrenFuer } from "../../lib/erfahrung/lehren.js";

const lehre = (id, am, extra = {}) => ({ id, text: "Lehre " + id, bereich: "unterkunft", geltung: { kunde: "Musterbahn" },
  aktion: null, quelle: { verlaufIds: ["v1"] }, autor: "Gerda Muster", am, ereignisse: [], ...extra });
const karte = (lehren, extra = {}) => renderToStaticMarkup(createElement(ErfahrungKarte, {
  erfahrung: { bereich: "unterkunft", kontext: { kunde: "Musterbahn" }, gelesen: true, statistik: null, verlauf: [],
    lehren: lehrenFuer({ lehren, bereich: "unterkunft", kontext: { kunde: "Musterbahn" } }), quellenKandidaten: [], ...extra },
}));

describe("mod-erfahrung 2 — der Tag der Firma, nicht der UTC-Tag", () => {
  it("Winter : 23:30 UTC am 10.11. ist der 11.11. in Berlin", () => {
    const html = karte([lehre("w", "2026-11-10T23:30:00.000Z")]);
    expect(html).toContain("Gerda Muster · 11.11.2026");
    expect(html).not.toContain("10.11.2026");
  });
  it("Sommer : 22:15 UTC am 30.06. ist der 01.07. in Berlin (Monatsende)", () => {
    const html = karte([lehre("s", "2026-06-30T22:15:00.000Z")]);
    expect(html).toContain("Gerda Muster · 01.07.2026");
  });
  it("mittags bleibt der Tag derselbe", () => {
    expect(karte([lehre("m", "2026-09-01T10:00:00.000Z")])).toContain("Gerda Muster · 01.09.2026");
  });
  it("der Schluss einer Lehre trägt seinen Berliner Tag", () => {
    const html = karte([lehre("z", "2026-09-01T10:00:00.000Z", { ereignisse: [
      { art: "geschlossen", am: "2026-12-31T23:10:00.000Z", rang: 1, grund: "erledigt" }] })]);
    expect(html).toContain("Geschlossen · 01.01.2027");
  });
  it("ohne Datum oder mit Unsinn : kein Datum, kein Absturz", () => {
    for (const am of [null, "", "gestern"]) {
      const html = karte([lehre("o", am)]);
      expect(html).toContain("Lehre o");
      expect(html).not.toMatch(/Gerda Muster · /);
    }
  });
  it("ein reiner Tag (Zeitraum der Statistik) bleibt, wie er ist", () => {
    const html = renderToStaticMarkup(createElement(ErfahrungKarte, { erfahrung: { bereich: "ln", kontext: {}, gelesen: true,
      lehren: { treffen: [], unklar: [], geschlossen: [] }, verlauf: [], quellenKandidaten: [],
      statistik: { aussage: null, grund: "zu_wenig_faelle", faelle: 1, fenster: 12, baustellen: [], grenzen: [],
        zeitraum: { von: "2026-07-10", bis: "2026-07-31" }, definition: { kriterien: [] } } } }));
    expect(html).toContain("10.07.2026 – 31.07.2026");
  });
});
