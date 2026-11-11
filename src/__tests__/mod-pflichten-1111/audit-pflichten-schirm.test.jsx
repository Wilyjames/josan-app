// ============================================================
//  AUDIT DU DOMAINE « pflichten » — 11.11.2026.
//
//  Chaque `describe` est UNE faute trouvée en lisant puis en faisant tourner
//  `src/lib/pflichten/` et `src/modules/pflichten/`. Ce sont des bancs de
//  COMPORTEMENT : on appelle la porte publique ou on rend l'écran, et on lit
//  ce qui sort. Les mondes sont inventés (« Anna Muster », « Schein Beispiel »).
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import PflichtenDeckung from "../../modules/pflichten/components/PflichtenDeckung.jsx";

const JETZT = new Date("2026-10-01T08:00:00");
const PERSON = { art: "person", id: "ma-muster", name: "Anna Muster" };
const TYP = { id: "typ-muster", name: "Schein Beispiel", kategorie: "schein", pflicht: true };
const TYP2 = { id: "typ-zwei", name: "Ausweis Beispiel", kategorie: "schein", pflicht: true };
const texte = (html) => html.replace(/<[^>]+>/g, "|");
const peindre = (props) => renderToStaticMarkup(createElement(PflichtenDeckung, {
  objekt: PERSON, jetzt: JETZT, ...props }));

afterEach(() => { vi.restoreAllMocks(); });

describe("A1 · une recherche absente ou qui jette ne blanchit plus l'écran", () => {
  const quellen = { dokumentTypen: [TYP, TYP2], maDokumente: [], funktionen: [] };

  it("sans `nachweiseFuer`, les obligations sont peintes « nicht bewertet » — pas d'exception", () => {
    let html = "";
    expect(() => { html = peindre({ quellen }); }).not.toThrow();
    expect(html).toContain('data-anker="pflichten.zeile-0"');
    expect(html).toContain('data-anker="pflichten.zeile-1"');
    // Ni vert ni rouge sur les lignes : on n'a pas cherché, on ne sait pas.
    expect(texte(html)).toContain("Schein Beispiel||nicht bewertet");
    expect(texte(html)).not.toContain("Nachweis fehlt");
  });

  it("une recherche qui jette pour UNE obligation laisse l'autre lisible", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    let html = "";
    expect(() => {
      html = peindre({ quellen, nachweiseFuer: (p) => {
        if (p.nachweisVerlangt.typId === TYP.id) throw new Error("boum");
        return [];
      } });
    }).not.toThrow();
    expect(texte(html)).toContain("Schein Beispiel||nicht bewertet");
    expect(texte(html)).toContain("Ausweis Beispiel||Nachweis fehlt");
    expect(warn).toHaveBeenCalled();
  });

  it("TÉMOIN : une recherche qui répond `[]` rend toujours « Nachweis fehlt »", () => {
    expect(texte(peindre({ quellen, nachweiseFuer: () => [] })))
      .toContain("Schein Beispiel||Nachweis fehlt");
  });
});

describe("A2 · un jour se lit en allemand à l'écran", () => {
  it("la période du titre et la Frist d'une ligne sont en « TT.MM.JJJJ »", () => {
    const dok = [{ id: "d1", typId: TYP.id, ablaufAm: "2027-03-31", createdAt: "2020-01-01" }];
    const html = texte(peindre({
      zeitraum: { von: "2026-10-05", bis: "2026-10-09" },
      quellen: { dokumentTypen: [TYP], maDokumente: dok, funktionen: [] },
      nachweiseFuer: () => [{ id: "d1", typId: TYP.id, gueltigBis: "2027-03-31", pruefung: "geprueft" }],
    }));
    expect(html).toContain("Pflichten und Deckung · 05.10.2026 → 09.10.2026");
    expect(html).toContain("Frist: 31.03.2027");
    expect(html).not.toMatch(/\d{4}-\d{2}-\d{2}/);
  });
});
