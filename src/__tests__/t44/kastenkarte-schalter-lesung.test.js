// ============================================================
//  T44 · kastenKarte (16.11.2026, DIAG, décision M6 6pt6 point 1).
//  App.jsx lisait deux interrupteurs par `kastenKarte(CLÉ) === "an"`. Or
//  kastenKarte = readFromKarte (src/data/backendFlag.js), qui IGNORE son argument
//  et rend la carte ENTIÈRE : la comparaison était TOUJOURS fausse. Les deux clés
//  ne s'allumaient jamais, même posées « an » (V5 les pose).
//    · ma:heute_karte        (App.jsx, hôte MA : la carte « Heute » sur l'appareil)
//    · ma:startpunkt_meldung (App.jsx, MaProfil — écran mort au gel, P60 a)
//  Correctif : lecture par schalterAn, ET une clé neuve AUS chacune, parce que
//  V5 pose déjà les deux clés : sans elle, le correctif ALLUMERAIT au
//  déploiement un comportement jamais essayé.
//    · ma:heute_karte_lesung, ma:startpunkt_meldung_lesung — AUS par défaut.
//  Allumé = la clé d'origine « an » ET sa clé de lecture « an ».
// ============================================================
import { describe, it, expect, afterAll } from "vitest";
import fs from "node:fs";
import { _readFromFuerBank, schalterAn } from "../../data/backendFlag.js";
import * as HK from "../../modules/einsatzsteuerung/maHeuteKarte.js";
import * as SP from "../../modules/notifications/startpunktMeldung.js";

const APP = fs.readFileSync("src/legacy/App.jsx", "utf8");
afterAll(() => _readFromFuerBank({}));

describe("T44 · plus aucune lecture kastenKarte(CLÉ) (toujours fausse)", () => {
  it("App.jsx ne compare plus kastenKarte(…) à une valeur", () => {
    expect(APP).not.toMatch(/kastenKarte\(\s*[A-Za-z_"'][^)]*\)\s*[!=]==?/);
  });
  it("témoin du défaut : readFromKarte(clé) rend la carte entière, jamais « an »", async () => {
    const { readFromKarte } = await import("../../data/backendFlag.js");
    _readFromFuerBank({ "ma:heute_karte": "an" });
    expect(schalterAn("ma:heute_karte")).toBe(true);
    expect(readFromKarte("ma:heute_karte") === "an").toBe(false);
  });
});

describe.each([
  ["ma:heute_karte", HK, "HEUTE_KARTE_SCHALTER", "HEUTE_KARTE_LESUNG", "heuteKarteSchalterLesen", "ma:heute_karte_lesung"],
  ["ma:startpunkt_meldung", SP, "STARTPUNKT_SCHALTER", "STARTPUNKT_LESUNG", "startpunktMeldungAn", "ma:startpunkt_meldung_lesung"],
])("%s : lecture par schalterAn derrière sa clé de lecture AUS", (cle, M, konst, lesungKonst, fn, lesung) => {
  it("les constantes et la fonction de lecture existent", () => {
    expect(M[konst]).toBe(cle);
    expect(M[lesungKonst]).toBe(lesung);
    expect(typeof M[fn]).toBe("function");
  });
  it("AUS sauf si les DEUX clés valent « an » (carte V5 seule = AUS, comme aujourd'hui)", () => {
    const f = (karte) => { _readFromFuerBank(karte); return M[fn](schalterAn); };
    expect(f({})).toBe(false);
    expect(f({ [cle]: "an" })).toBe(false);              // ce que V5 pose : rien ne change au déploiement
    expect(f({ [lesung]: "an" })).toBe(false);
    expect(f({ [cle]: "ein", [lesung]: "an" })).toBe(false);
    expect(f({ [cle]: "an", [lesung]: "an" })).toBe(true);
  });
  it("une lecture qui jette vaut AUS", () => {
    expect(M[fn](() => { throw new Error("x"); })).toBe(false);
  });
  it("App.jsx lit la clé par cette fonction et schalterAn", () => {
    expect(APP).toContain(`${fn}(schalterAn)`);
  });
});
