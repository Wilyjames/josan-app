// ============================================================
//  mod-erfahrung 4 — « ARCHIV LADEN » DIT QU'IL CHARGE.
//
//  Cas : Unterkunft-Entscheidung, carte lue sans archive. Un tap sur « Archiv
//  laden » lance la lecture de l'archive (≈ 1,8 s mesurées en prod, plus sur
//  un réseau de chantier). Pendant ce temps la carte ne changeait PAS : même
//  phrase « Nicht geladen », même bouton — un bouton sans effet visible, qu'on
//  retape. Attendu : « Archiv wird geladen … », bouton désactivé ; puis le
//  bloc disparaît quand la lecture complète arrive (banc r3638-tempo-archiv).
//  Monde inventé.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ErfahrungKarte } from "../../modules/erfahrung/components/ErfahrungAbschnitt.jsx";

const welt = { bereich: "unterkunft", kontext: { baustelle: "Musterstadt Nord" }, gelesen: true, statistik: null,
  verlauf: [], quellenKandidaten: [], lehren: { treffen: [], unklar: [], geschlossen: [] }, archiv: "nicht_geladen" };
const knopf = (html) => (html.match(/<button[^>]*data-archiv-laden="1"[^>]*>/) || [""])[0];

describe("mod-erfahrung 4 — der Klick ist sichtbar unterwegs", () => {
  it("vor dem Klick : « Nicht geladen », Knopf bedienbar", () => {
    const html = renderToStaticMarkup(createElement(ErfahrungKarte, { erfahrung: welt, onArchivLaden: () => {} }));
    expect(html).toContain("Nicht geladen — berücksichtigt sind nur die letzten Wochen.");
    expect(knopf(html)).not.toMatch(/disabled/);
  });
  for (const kompakt of [false, true]) {
    it(`nach dem Klick (kompakt=${kompakt}) : « Archiv wird geladen … », Knopf gesperrt — kein zweiter Tap ins Leere`, () => {
      const html = renderToStaticMarkup(createElement(ErfahrungKarte, { erfahrung: welt, onArchivLaden: () => {}, archivLaedt: true, kompakt }));
      expect(html).toContain("Archiv wird geladen …");
      expect(html).not.toContain("Nicht geladen — berücksichtigt");
      expect(knopf(html)).toMatch(/disabled=""/);
      expect(knopf(html)).toContain('aria-busy="true"');
    });
  }
  it("ist das Archiv da, gibt es weder Hinweis noch Knopf", () => {
    const html = renderToStaticMarkup(createElement(ErfahrungKarte, { erfahrung: { ...welt, archiv: undefined }, onArchivLaden: () => {}, archivLaedt: true }));
    expect(html).not.toContain("data-archiv");
    expect(html).not.toContain("Archiv wird geladen");
  });
});
