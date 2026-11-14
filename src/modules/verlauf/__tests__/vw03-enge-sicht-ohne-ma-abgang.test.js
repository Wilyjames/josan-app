// VW-03 / AV-18 (train 42, C9) — LE JOURNAL BORNÉ MONTRE « stammdaten », SANS LE RETRAIT D'UN MA.
//
// `EIGENE_VERLAUF_DOMAENEN` (App.jsx:3825-3827) donne à un profil SANS le droit `verlauf`
// son propre journal, borné à ses domaines. AV-18 y ajoute `stammdaten` : la Verwaltung voit
// enfin les gestes de fiche. Mais l'entrée `stammdaten/mitarbeiter_entfernt`
// (StammdatenSchirm.jsx:488) recopie le `details.stundenlohn` de la personne qui s'en va,
// et ce taux n'est masqué QUE derrière l'interrupteur n°26 `verlauf:lohnsatz_maske`
// (lohnMaske.js#gehaltMaskieren, AUS par défaut) — alors que la Verwaltung n'a pas
// `sonder.verdienst_je_person`. L'arbitrage (PLAN-4) : « garder stammdaten, sans
// mitarbeiter_entfernt ». Une vue bornée se tait donc sur cette paire, interrupteur ou pas.
//
// PAIRE (domaine, action), jamais une action seule : le retrait écrit AUSSI une ligne
// `verwaltung/mitarbeiter_entfernt` (verwaltung/repository.js:1263 #spure) qui ne porte aucun
// taux et que la Verwaltung lit déjà aujourd'hui — elle reste lisible.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { ENGE_SICHT_OHNE, inEngerSichtVerdeckt, ohneVerdeckteInEngerSicht } from "../sicht.js";

const stamm = {
  domaene: "stammdaten", aktion: "mitarbeiter_entfernt", ref: "ma-1",
  vorher: "Mitarbeiter A", nachher: null,
  details: { id: "ma-1", name: "Mitarbeiter A", austritt: "2026-11-14", stundenlohn: 17.5 },
};
const verw = {
  domaene: "verwaltung", aktion: "mitarbeiter_entfernt", ref: "ma-1",
  vorher: "Mitarbeiter A", nachher: null,
  details: { mitarbeiterId: "ma-1", name: "Mitarbeiter A", archiviert: 3, nachweise: 1 },
};

describe("VW-03 — la vue bornée se tait sur stammdaten/mitarbeiter_entfernt", () => {
  it("① la table nomme la PAIRE, pas une action seule", () => {
    expect(Array.isArray(ENGE_SICHT_OHNE)).toBe(true);
    expect(ENGE_SICHT_OHNE).toContainEqual({ domaene: "stammdaten", aktion: "mitarbeiter_entfernt" });
    expect(Object.isFrozen(ENGE_SICHT_OHNE), "une table de silence ne se complète pas à chaud").toBe(true);
  });

  it("② le retrait écrit par la fiche — celui qui porte le taux — se tait", () => {
    expect(stamm.details.stundenlohn, "le banc perdrait son objet sans le taux").not.toBe(undefined);
    expect(inEngerSichtVerdeckt(stamm)).toBe(true);
  });

  it("③ la ligne de tête du retrait (domaine verwaltung, sans taux) reste lisible", () => {
    expect(inEngerSichtVerdeckt(verw)).toBe(false);
    expect(Object.keys(verw.details)).not.toContain("stundenlohn");
  });

  it("④ les autres gestes de fiche restent lisibles", () => {
    expect(inEngerSichtVerdeckt({ domaene: "stammdaten", aktion: "mitarbeiter_geaendert" })).toBe(false);
    expect(inEngerSichtVerdeckt({ domaene: "stammdaten", aktion: "mitarbeiter_angelegt" })).toBe(false);
  });

  it("⑤ la Richtigstellung qui RECOPIE le retrait se tait avec lui", () => {
    expect(inEngerSichtVerdeckt({
      domaene: "stammdaten", aktion: "eintrag_richtiggestellt",
      details: { vorher: { aktion: "mitarbeiter_entfernt", details: { stundenlohn: 17.5 } } },
    })).toBe(true);
    expect(inEngerSichtVerdeckt({
      domaene: "stammdaten", aktion: "eintrag_richtiggestellt",
      details: { korrigierteAktion: "mitarbeiter_entfernt" },
    })).toBe(true);
    expect(inEngerSichtVerdeckt({
      domaene: "verwaltung", aktion: "eintrag_richtiggestellt",
      details: { korrigierteAktion: "mitarbeiter_entfernt" },
    }), "la correction de la ligne SANS taux reste lisible").toBe(false);
  });

  it("⑥ la liste se rend filtrée — et une absence de liste rend une liste vide", () => {
    expect(ohneVerdeckteInEngerSicht([verw, stamm, { domaene: "antraege", aktion: "antrag_genehmigt" }]))
      .toEqual([verw, { domaene: "antraege", aktion: "antrag_genehmigt" }]);
    expect(ohneVerdeckteInEngerSicht(null)).toEqual([]);
    expect(ohneVerdeckteInEngerSicht(undefined)).toEqual([]);
    expect(inEngerSichtVerdeckt(null)).toBe(false);
  });

  it("⑦ TÉMOIN — l'écran passe sa branche bornée par le silence (source lue)", () => {
    const vue = readFileSync("src/modules/verlauf/components/VerlaufView.jsx", "utf8");
    expect(vue).toContain("ohneVerdeckteInEngerSicht");
    const i = vue.indexOf("const nur = (l) =>");
    expect(i).toBeGreaterThan(0);
    const ligne = vue.slice(i, vue.indexOf("\n", i));
    expect(ligne, "le filtre de domaine et le silence vont ensemble, à la SOURCE").toMatch(/nurSet[\s\S]*ohneVerdeckteInEngerSicht|ohneVerdeckteInEngerSicht[\s\S]*nurSet/);
  });

  it("⑧ TÉMOIN — la raison d'être : le taux est bien recopié, et masqué SOUS l'interrupteur seulement", () => {
    const schirm = readFileSync("src/modules/stammdaten/StammdatenSchirm.jsx", "utf8");
    expect(schirm).toMatch(/logEreignis\(\{domaene:"stammdaten",aktion:"mitarbeiter_entfernt"/);
    expect(schirm).toMatch(/stundenlohn/);
    const maske = readFileSync("src/modules/verlauf/lohnMaske.js", "utf8");
    const j = maske.indexOf("if (lohnsatz) {");
    expect(j).toBeGreaterThan(0);
    expect(maske.indexOf('e.aktion === "mitarbeiter_entfernt"'), "le masque du taux est DANS la branche de l'interrupteur n°26")
      .toBeGreaterThan(j);
  });
});
