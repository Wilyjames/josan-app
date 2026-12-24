// MA-3 24.12 — S10 et S12 de MA-RECETTE : une liste non lue ne se dit ni « keiner », ni « (0) », ni « (25) ohne Note ».
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
const lies = (p) => readFileSync(p, "utf8");
describe("nicht gelesen ist nicht leer", () => {
  it("S10 Profil : « keiner bestätigten Fahrgemeinschaft » nur, wenn beide Listen gelesen sind", () => {
    const s = lies("src/modules/ma-profil/ProfilMaquette.jsx");
    expect(s).toContain('fgQ.isError || handQ.isError || leseFehlerFuer(kleKey(fgRepo, "FAHRG_KEY")) || leseFehlerFuer(kleKey(fgRepo, "FAHRGN_KEY"))');
    expect(s).toContain("{handAn && !fgQ.isLoading && !handQ.isLoading && !fgMeine.length && !fgHand.length && !fgLeseFehler() &&");
  });
  it("S12 Bewertungen : keine Zahl aus einer gefallenen Lesung", () => {
    const s = lies("src/modules/notation/components/StellungnahmeBereich.jsx");
    expect(s).toContain("zahlOderStrich(noten.length, QUELLE.notation)");
    expect(s).toContain("zahlOderStrich(offen.length, QUELLE.notation)");   // « STELLUNGNAHMEN (0 offen) », vu au bureau
    expect(s).toContain('nichtAllesGeladen(QUELLE.notation) ? "" : `(${ohneNote.length})`');
  });
  it("S12 Fahrgemeinschaft : « VORSCHLÄGE (0) » nur mit gelesenem Plan", () => {
    expect(lies("src/modules/fahrgemeinschaft/components/FgVorschlaege.jsx")).toContain("zahlOderStrich(tagesVorschlaege.length, QUELLE.fahrgemeinschaft)");
  });
});
