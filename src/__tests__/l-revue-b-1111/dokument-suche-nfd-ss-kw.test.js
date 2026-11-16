// l-revue-b (11.11.2026) · revue de src/lib/dokument/suche.js.
//  ① Un nom de fichier venu de macOS/iOS est en Unicode DÉCOMPOSÉ (« u » + tréma) :
//    « prüfung » ne le trouvait pas ; « strasse » ne trouvait pas « Straße ».
//  ② « KW 41 » ne trouvait pas un document dont la période va de la KW 40 à la
//    KW 42 quand la fiche ne porte que `von`/`bis` (pas de `tage`) : seules les
//    deux bornes étaient regardées (même défaut que S059-5, corrigé ailleurs).
import { describe, it, expect } from "vitest";
import { dokumenteSuchen } from "../../lib/dokument/suche.js";

const E = (extra) => ({ wurzel: "a", name: "Dokument.pdf", anzeige: {}, zeiger: [], dateien: [], ...extra });
const treffer = (es, frage) => dokumenteSuchen(es, frage).treffer.length;

describe("① la recherche plie l'Unicode décomposé et ß/ss", () => {
  const es = [E({ name: "Prüfung Straße.pdf".normalize("NFD") })];
  for (const frage of ["prüfung", "PRÜFUNG", "strasse", "Straße", "prüfung strasse"])
    it(`« ${frage} » trouve « Prüfung Straße.pdf » (nom décomposé)`, () => { expect(treffer(es, frage)).toBe(1); });
  it("témoin : un autre mot ne trouve rien", () => { expect(treffer(es, "rechnung")).toBe(0); });
});

describe("② une semaine au milieu de la période est trouvée", () => {
  const es = [E({ leistung: { von: "2026-09-28", bis: "2026-10-18", tage: null } })];
  it("KW 40, 41 et 42 trouvent ; KW 43 non", () => {
    expect(treffer(es, "KW 40")).toBe(1);
    expect(treffer(es, "KW 41")).toBe(1);
    expect(treffer(es, "KW 42")).toBe(1);
    expect(treffer(es, "KW 43")).toBe(0);
  });
  it("témoin : avec `tage`, seuls ces jours comptent", () => {
    const nur = [E({ leistung: { von: "2026-09-28", bis: "2026-10-18", tage: ["2026-09-28", "2026-10-18"] } })];
    expect(treffer(nur, "KW 41")).toBe(0);
  });
});
