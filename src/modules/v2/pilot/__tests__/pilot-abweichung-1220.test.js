// Lot 25 (concept 17.4) · fix:v2_pilot_abweichung_1220 — une seule règle de correction, livrée AUS.
//  ① AUS : sortie d'af681c95c5 (toEqual), même avec `ausloeser` différent du cas rejoué.
//  ② AN : le rejeu vert doit porter sur le cas révélateur ; passageEntscheiden le suit.
//  ③ AN sans ausloeser, rouge, absent, motif sans correction : règle d'hier.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import { abweichungPruefen, passageEntscheiden, V2_PILOT_ABWEICHUNG, abweichungAn, KORREKTUR_GRUENDE } from "../pilot1218.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";

const WURZEL = path.resolve(__dirname, "../../../../..");
const AUS = { an: () => false }, AN = { an: () => true };
const fiche = (o = {}) => ({ id: "d1", vorschlagV1: "SI · X auf A", varianteV2: "SI · X auf B", versionen: { Wochenplan: "v7" },
  entscheidung: { grund: "regel", begruendung: "Ruhezeit", wer: "p-1" }, nachgespielt: { fall: "fall-07", ergebnis: "gruen" }, ...o });

describe("① clé AUS : la règle d'hier", () => {
  it("un autre cas rejoué ferme la fiche, comme hier", () => {
    const e = fiche({ ausloeser: "fall-99" });
    expect(abweichungPruefen(e, AUS)).toEqual({ id: "d1", vollstaendig: true, fehlt: [], grund: "Regel falsch", motiv: "regel_falsch", korrektur: true, nachgespielt: "gruen" });
    expect(abweichungPruefen(e)).toEqual(abweichungPruefen(e, AUS));
    expect(abweichungPruefen(e, { an: () => "an" })).toEqual(abweichungPruefen(e, AUS));
  });
  it("la porte lit la carte : absente ou « AN » = AUS", () => {
    for (const k of [{}, { [V2_PILOT_ABWEICHUNG]: "AN" }, { [V2_PILOT_ABWEICHUNG]: "aus" }]) { schalterLeserSetzen(() => k); expect(abweichungAn()).toBe(false); }
    schalterLeserSetzen(() => ({ [V2_PILOT_ABWEICHUNG]: "an" })); expect(abweichungAn()).toBe(true);
    schalterLeserSetzen(null);
  });
  it("passageEntscheiden AUS : la différence reste expliquée", () => {
    const p = passageEntscheiden({ abweichungen: [fiche({ ausloeser: "fall-99" })], recetteGruen: true, stoppGetestet: true, an: () => false });
    expect(p.offen).toBe(0);
  });
});

describe("② clé AN : le cas révélateur", () => {
  it("un autre cas : fiche ouverte, raison nommée", () => {
    const r = abweichungPruefen(fiche({ ausloeser: "fall-99" }), AN);
    expect(r.vollstaendig).toBe(false);
    expect(r.nachgespielt).toBe("anderer fall");
    expect(r.fehlt).toEqual(["Nachspiel nicht mit dem auslösenden Fall: ein anderer Fall wurde nachgespielt"]);
  });
  it("le même cas (espaces ignorés) : fermée", () => {
    expect(abweichungPruefen(fiche({ ausloeser: " fall-07 " }), AN).vollstaendig).toBe(true);
  });
  it("chaque motif de correction suit la même règle", () => {
    for (const g of KORREKTUR_GRUENDE) {
      expect(abweichungPruefen(fiche({ ausloeser: "x", entscheidung: { grund: g, begruendung: "b", wer: "w" } }), AN).vollstaendig, g).toBe(false);
      expect(abweichungPruefen(fiche({ ausloeser: "fall-07", entscheidung: { grund: g, begruendung: "b", wer: "w" } }), AN).vollstaendig, g).toBe(true);
    }
  });
  it("passageEntscheiden AN compte la fiche comme non expliquée", () => {
    const p = passageEntscheiden({ abweichungen: [fiche({ ausloeser: "fall-99" })], recetteGruen: true, stoppGetestet: true, an: () => true });
    expect(p.offen).toBe(1);
    expect(p.naechste).toBe("lesepilot");
  });
});

describe("③ AN : le reste inchangé", () => {
  it("sans ausloeser, rouge, absent, motif sans correction : comme AUS", () => {
    const cas = [fiche(), fiche({ ausloeser: "f", nachgespielt: { fall: "f", ergebnis: "rot" } }), fiche({ ausloeser: "f", nachgespielt: null }),
      fiche({ ausloeser: "zzz", entscheidung: { grund: "umfang", begruendung: "b", wer: "w" } }), {}, null];
    for (const e of cas) expect(abweichungPruefen(e, AN)).toEqual(abweichungPruefen(e, AUS));
  });
  it("fiche, pas de ligne plan.js, aucune paie ni écriture", () => {
    expect(fs.readFileSync(path.join(WURZEL, "docs/schalter/fix-v2-pilot-abweichung-1220.md"), "utf8")).toContain(V2_PILOT_ABWEICHUNG);
    expect(fs.readFileSync(path.join(WURZEL, "src/modules/v2/pilot/plan.js"), "utf8")).not.toContain("v2_pilot_abweichung_1220");
    expect(fs.readFileSync(path.join(WURZEL, "src/modules/v2/pilot/pilot1218.js"), "utf8")).not.toMatch(/supabase|fetch\(|localStorage|lohn/i);
  });
});
