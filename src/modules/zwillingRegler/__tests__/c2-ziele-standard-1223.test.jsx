// C2-EINSTELLEN W9 (23.12.2026) — une valeur standard se lit « Standardwert », jamais « von der Leitung », partout où l'app montre l'objectif.
import { describe, it, expect, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import SollZiele from "../eineSeite/SollZiele.jsx";
import { profilSollKarte, sollHerkunftText } from "../eineSeite/sollZieleRein.js";
import { reglerZielZeile } from "../conceptReste/reglerZiele.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";

const lesung = (standard) => ({ soll: [{ profil: "chefin", ziel: "entscheidung_2t", wert: 0, stand: "2026-12-23T10:00:00Z", standard }], darf_regeln: true });
afterEach(() => schalterLeserSetzen(null));
const zeile = (standard) => /data-sz-ziel="entscheidung_2t".*?<\/li>/.exec(renderToStaticMarkup(<SollZiele daten={{ darf_regeln: true }} start={{ profil: lesung(standard), bedingung: { soll: [] } }} />))[0];
describe("W9 · l'origine d'un objectif", () => {
  it("écran « Soll je Regelkreis » : Standardwert, avec la saisie pour le remplacer", () => {
    const z = zeile(true);
    expect(z).toContain("Standardwert"); expect(z).toContain('data-herkunft="standard"'); expect(z).not.toContain("von der Leitung"); expect(z).toContain("soll-ziel-speichern");
  });
  it("choisi par une personne : von der Leitung, comme hier", () => {
    const z = zeile(false);
    expect(z).toContain("von der Leitung"); expect(z).not.toContain("Standardwert");
    expect(profilSollKarte(lesung(false)).get("chefin:entscheidung_2t")).toEqual({ wert: 0, stand: "2026-12-23T10:00:00Z" });
  });
  it("matrice et texte : trois origines distinctes", () => {
    const h = (s) => reglerZielZeile("chefin", { soll: profilSollKarte(s) }).ziele[0].herkunft;
    expect([h(lesung(true)), h(lesung(false)), h({ soll: [] })]).toEqual(["Standardwert", "Leitung", "Startwert Kap. 11"]);
    expect([null, { abgeleitet: { standard: true } }, { wert: 1 }].map(sollHerkunftText)).toEqual(["Startwert", "Standardwert", "von der Leitung"]);
  });
});
