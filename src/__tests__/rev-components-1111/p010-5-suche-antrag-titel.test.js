// (repris de a/parcours-010-1111, vert depuis rev-components 17) — était ROUGE VOULU : dans « Suchen » (menu du profil du Mitarbeiter), un Antrag trouvé s'affiche sous la clé brute
// « urlaub » (minuscule, mot interne) au lieu du libellé allemand « Urlaubsantrag » — à verdir par la correction
// dans src/components/MaSearch.jsx (maSuchTreffer, l.77 : `a.typ || tt("Antrag")`).
//
// PARCOURS 010 (Mitarbeiter · recherche), 11.11.2026. Joué dans l'app locale (390×844 et 1366×768) : Suchen →
// « Urlaub » → une ligne « urlaub · Antrag · eingereicht · Urlaub: Familienfeier ». Le même mot de type vit déjà
// avec son libellé dans src/modules/chat/gesendetAnsicht.js l.17 (TITEL : urlaub → « Urlaubsantrag », krank →
// « Krankmeldung », gespraech → « Mitarbeitergespräch », …) — la recherche ne le lit pas.
// Banc de COMPORTEMENT : la fonction de recherche réelle (celle des deux feuilles, MaSearch et MaC2Suche).
import { describe, it, expect } from "vitest";
import { maSuchTreffer } from "../../components/MaSearch.jsx";

const NAME = "Anna Muster";
const ANTRAEGE = [
  { id: "a1", name: NAME, typ: "urlaub", status: "eingereicht", detail: "Urlaub: Familienfeier" },
  { id: "a2", name: NAME, typ: "krank", status: "eingereicht", detail: "Krank: Grippe" },
  { id: "a3", name: NAME, typ: "gespraech", status: "eingereicht", detail: "Gespräch: Weiterbildung" },
  { id: "a4", name: "Bert Beispiel", typ: "urlaub", status: "eingereicht", detail: "Urlaub: fremd" },
];
const titel = (q) => maSuchTreffer({ q, name: NAME, antraege: ANTRAEGE }).filter((t) => t.tab === "antr").map((t) => t.titel);

describe("Parcours 010 · Suchen · le titre d'un Antrag est un libellé allemand", () => {
  it("« Urlaub » → « Urlaubsantrag » (aujourd'hui : « urlaub »)", () => {
    expect(titel("Urlaub")).toEqual(["Urlaubsantrag"]);
  });
  it("aucun titre n'est une clé interne en minuscules (krank, gespraech …)", () => {
    for (const q of ["krank", "gespr"]) for (const t of titel(q)) expect(t, q).toMatch(/^[A-ZÄÖÜ]/);
  });
  it("témoin vert : l'Antrag d'un collègue n'apparaît pas", () => {
    expect(maSuchTreffer({ q: "fremd", name: NAME, antraege: ANTRAEGE })).toEqual([]);
  });
});
