// ============================================================
//  BA-05 F-01 (audit métier 11.11.2026) — LA ZUORDNUNG D'UN TANKBELEG SANS
//  VORSCHLAG NE CHOISIT PAS UN CHANTIER À LA PLACE DU KRAFTSTOFF-MANAGER.
//
//  `LeitstandZuordnung.start` préremplissait `kaesten[0]` quand le Beleg
//  n'avait ni Baustelle ni Vorschlag : un clic sur « Zuordnen » rattachait le
//  Tankbeleg (et son argent) au premier Kasten de la liste, que personne
//  n'avait choisi. Même classe que les lots 523 ② (MaterialAktionSheet) et
//  524 ② (Statistik « Manuell zuordnen ») : seule une Zuordnung déjà décidée
//  ou le Vorschlag de la Schicht préremplit ; sinon « Baustelle wählen » et le
//  bouton reste fermé, avec son motif. Wortlaut (34) : « tout ce qui se fait
//  automatiquement doit tjrs etre freigegeben par l homme ».
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { zuordnungVorwahl, ZUORDNUNG_WAEHLEN } from "../zuordnungVorwahl.js";

const SRC = readFileSync(new URL("../components/LeitstandZuordnung.jsx", import.meta.url), "utf8");

describe("BA-05 F-01 · Tankbeleg-Zuordnung : pas de chantier présélectionné", () => {
  it("sans Baustelle ni Vorschlag : rien n'est choisi", () => {
    expect(zuordnungVorwahl({ belegId: "b1", status: "offen" })).toBe("");
    expect(zuordnungVorwahl({ belegId: "b1", status: "pauschal" })).toBe("");
    expect(zuordnungVorwahl(null)).toBe("");
  });
  it("la Zuordnung déjà décidée revient, puis le Vorschlag de la Schicht", () => {
    expect(zuordnungVorwahl({ baustelleKey: "K2", autoKey: "K9" })).toBe("K2");
    expect(zuordnungVorwahl({ autoKey: "K9" })).toBe("K9");
  });
  it("l'écran n'appelle plus kaesten[0] et passe par le juge", () => {
    expect(SRC).not.toMatch(/kaesten\[0\]/);
    expect(SRC).toMatch(/zuordnungVorwahl\(t\)/);
  });
  it("une ligne « Baustelle wählen » vide et un bouton fermé qui dit pourquoi", () => {
    expect(ZUORDNUNG_WAEHLEN).toBe("Baustellenkasten wählen …");
    expect(SRC).toMatch(/<option value="">\{tt\(ZUORDNUNG_WAEHLEN\)\}<\/option>/);
    expect(SRC).toMatch(/disabled=\{busy \|\| !kaesten\.length \|\| !pickKey\}/);
    expect(SRC).toMatch(/!pickKey \? tt\("Zuerst einen Baustellenkasten wählen\."\)/);
  });
});
