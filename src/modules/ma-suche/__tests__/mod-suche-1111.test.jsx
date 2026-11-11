// 11.11.2026 · audit du domaine « suche » — la feuille de recherche du Mitarbeiter :
// l'option active ne sort jamais de la liste, « Nichts gefunden. » ne se dit pas
// pendant que le matériel se lit encore, le champ nomme la liste qu'il pilote.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { C2SucheBlatt } from "../MaC2Suche.jsx";
import { aktivIndex, schritt } from "../auswahl.js";

const blatt = (p) => renderToStaticMarkup(<C2SucheBlatt q="" onQ={() => {}} results={[]} aktiv={0} onAktiv={() => {}} onWahl={() => {}} onClose={() => {}} onTaste={() => {}} {...p} />);
const ZWEI = [{ art: "Material", titel: "Bohrhammer", sub: "M-1", tab: "material", ziel: { matId: "m1" } },
  { art: "Material", titel: "Bohrkrone", sub: "M-2", tab: "material", ziel: { matId: "m2" } }];

describe("mod-suche-1111 · feuille Suche du Mitarbeiter", () => {
  it("S1 · ↓ sur une liste vide ne pose pas l'index à −1 : quand les résultats arrivent, Entrée ouvre le premier", () => {
    const nachPfeil = schritt(0, 1, 0);            // ↓ tapé avant que l'inventaire soit lu
    expect(nachPfeil).toBe(0);
    expect(aktivIndex(nachPfeil, 2)).toBe(0);      // les résultats arrivent pour la même frappe
    expect(ZWEI[aktivIndex(nachPfeil, 2)]).toBe(ZWEI[0]);
    expect(aktivIndex(-1, 2)).toBe(0);             // un ancien état négatif se rattrape aussi
  });
  it("S1 · ↑/↓ restent dans la liste, aux deux bouts", () => {
    expect(schritt(0, -1, 3)).toBe(0);
    expect(schritt(0, 1, 3)).toBe(1);
    expect(schritt(2, 1, 3)).toBe(2);
    expect(aktivIndex(7, 3)).toBe(2);              // la liste a raccourci
    expect(aktivIndex(undefined, 3)).toBe(0);
  });
  it("S2 · tant que le matériel se lit, la feuille ne dit pas « Nichts gefunden. »", () => {
    const laedt = blatt({ q: "bohr", laedt: true });
    expect(laedt).not.toContain("Nichts gefunden.");
    expect(laedt).toContain("Wird geladen …");
    expect(blatt({ q: "bohr", laedt: false })).toContain("Nichts gefunden.");
    expect(blatt({ q: "bohr" })).toContain("Nichts gefunden.");
    // des résultats déjà là (ses Schichten) se montrent sans attendre, et sans message
    const mit = blatt({ q: "bohr", laedt: true, results: ZWEI });
    expect(mit).not.toContain("Wird geladen …");
    expect((mit.match(/class="mx-row"/g) || []).length).toBe(2);
    // une frappe trop courte garde son propre message
    expect(blatt({ q: "b", laedt: true })).toContain("Mindestens 2 Zeichen eingeben.");
  });
  it("S3 · le champ (combobox) nomme la liste qu'il pilote", () => {
    const h = blatt({ q: "bohr", results: ZWEI });
    const id = (h.match(/aria-controls="([^"]+)"/) || [])[1];
    expect(id).toBeTruthy();
    expect(h).toMatch(new RegExp('id="' + id + '"[^>]*role="listbox"|role="listbox"[^>]*id="' + id + '"'));
    expect(h).toContain('aria-autocomplete="list"');
  });
});
