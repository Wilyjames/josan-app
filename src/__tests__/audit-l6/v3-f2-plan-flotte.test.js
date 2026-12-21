// ============================================================
//  VAGUE 3 · F2 points 2 et 3 (30.11.2026) — le Befund du Wochenplan et la flotte.
//   ② C37 §5.8 : l'avertissement « Fahrer mit abgelaufenem Führerschein » (planung:fahrer_fuehrerschein_warnung_1130,
//      AN en prod) n'avait pas de repli sur l'ancienne fiche Fuhrpark : `befund` lisait `k.fuehrerscheine`, que
//      `planungsKontext` ne rendait jamais. Correctif pur : le contexte porte la fiche (couche F2FLOTTE : le plan la passe).
//   ③ C36 : le véhicule du Fahrer au TÜV échu au jour de la Schicht → couche B `fahrzeug_tuev`, sous
//      planung:fahrzeug_tuev_warnung_1130 (AUS). Jamais un blocage ; la même lecture que fuhrpark/planBedarf.js.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { befund, planungsKontext, HINWEIS, REPARATUR, EBENE, FAHRER_FS_WARNUNG_SCHALTER, FAHRZEUG_TUEV_WARNUNG_SCHALTER } from "../../modules/einsatzsteuerung/logic.js";
import { fahrzeugDesFahrersAm, tuevAbgelaufenAm } from "../../modules/einsatzsteuerung/fahrzeugTuevHinweis.js";
import { fahrzeugDesMa } from "../../modules/fuhrpark/planBedarf.js";
import { fahrzeugNutzungssperre } from "../../modules/fuhrpark/logic.js";

afterEach(() => { _readFromFuerBank({}); });
const SD = { mitarbeiter: [
  { id: "f2-ma-a", name: "Fahrer A", funktionen: ["Helfer"] },
  { id: "f2-ma-b", name: "Fahrer B", funktionen: ["Helfer"] },
  { id: "f2-ma-c", name: "Fahrer C", funktionen: ["Helfer"] },
] };
const Z = (name, id, auto) => ({ gemeldet: name, maId: id, abgerechnet: "", abMaId: "", funktion: "Helfer", auto });
const ENT = (posten, datum = "2026-12-01") => ({ datum, tag: 1, baustelle: "F2-Baustelle", posten: posten.map((z) => ({ zelle: z, funktion: "Helfer" })) });
const nur = (code) => (r) => r.b.filter((x) => x.code === code);
const fsWarn = nur(HINWEIS.FUEHRERSCHEIN), tuevWarn = nur(HINWEIS.FAHRZEUG_TUEV);

describe("② C37 §5.8 — le repli sur l'ancienne fiche Fuhrpark", () => {
  const K = planungsKontext({ stammdaten: SD, maDokumente: [], dokumentTypen: [],
    fuehrerscheine: { "f2-ma-a": { nummer: "X1", gueltigBis: "2026-11-20" }, "f2-ma-b": { nummer: "X2", gueltigBis: "2027-01-01" } } });
  it("le contexte porte la fiche (null quand elle n'est pas passée)", () => {
    expect(K.fuehrerscheine["f2-ma-a"].gueltigBis).toBe("2026-11-20");
    expect(planungsKontext({ stammdaten: SD }).fuehrerscheine).toBe(null);
  });
  it("AN : un permis expiré connu seulement de l'ancienne fiche avertit (rouge sur 264be35ca3 : rien)", () => {
    _readFromFuerBank({ [FAHRER_FS_WARNUNG_SCHALTER]: "an" });
    expect(fsWarn(befund(K, ENT([Z("Fahrer A", "f2-ma-a", "x")]))).map((x) => [x.ebene, x.text])).toEqual([[EBENE.B,
      "Fahrer mit abgelaufenem Führerschein (seit 20.11.2026)"]]);
    expect(fsWarn(befund(K, ENT([Z("Fahrer B", "f2-ma-b", "x")])))).toEqual([]);
  });
  it("la pièce de la Verwaltung prime toujours sur la fiche (fuehrerscheineSicht)", () => {
    _readFromFuerBank({ [FAHRER_FS_WARNUNG_SCHALTER]: "an" });
    const K2 = planungsKontext({ stammdaten: SD, dokumentTypen: [], fuehrerscheine: K.fuehrerscheine,
      maDokumente: [{ id: "dok-fs-f2-ma-a", mitarbeiterId: "f2-ma-a", typId: "typ-fuehrerschein", ablaufAm: "2027-06-30", deletedAt: null }] });
    expect(fsWarn(befund(K2, ENT([Z("Fahrer A", "f2-ma-a", "x")])))).toEqual([]);
  });
  it("AUS : rien", () => {
    expect(fsWarn(befund(K, ENT([Z("Fahrer A", "f2-ma-a", "x")])))).toEqual([]);
  });
});

describe("③ C36 — le véhicule du Fahrer au TÜV échu, couche B (planung:fahrzeug_tuev_warnung_1130)", () => {
  const FZ = [
    { id: "fz-1", kennzeichen: "F2-A 1", mitarbeiterId: "f2-ma-a", tuevBis: "2026-11-25" },   // conducteur courant, sans période
    { id: "fz-2", kennzeichen: "F2-B 2", mitarbeiterId: null, tuevBis: "2026-11-30" },          // par période pour B
    { id: "fz-3", kennzeichen: "F2-C 3", mitarbeiterId: "f2-ma-c", tuevBis: "2027-03-01" },
  ];
  const ZU = [{ id: "z1", fahrzeugId: "fz-2", mitarbeiterId: "f2-ma-b", von: "2026-11-01", bis: null }];
  const K = planungsKontext({ stammdaten: SD, maDokumente: [], dokumentTypen: [], fahrzeuge: FZ, fahrzeugZuordnungen: ZU });
  it("AUS (état livré) : aucun mot", () => {
    expect(tuevWarn(befund(K, ENT([Z("Fahrer A", "f2-ma-a", "x")])))).toEqual([]);
  });
  it("AN : avertissement couche B avec le Kennzeichen et la date ; rien ne bloque ni ne change ailleurs", () => {
    const aus = befund(K, ENT([Z("Fahrer A", "f2-ma-a", "x"), Z("Fahrer B", "f2-ma-b", "x")]));
    _readFromFuerBank({ [FAHRZEUG_TUEV_WARNUNG_SCHALTER]: "an" });
    const r = befund(K, ENT([Z("Fahrer A", "f2-ma-a", "x"), Z("Fahrer B", "f2-ma-b", "x")]));
    expect(tuevWarn(r).map((x) => [x.ebene, x.wer, x.text, x.fix, x.fahrzeugId, x.tuevBis])).toEqual([
      [EBENE.B, "Fahrer A", "Fahrzeug F2-A 1 mit abgelaufenem TÜV (seit 25.11.2026)", REPARATUR[HINWEIS.FAHRZEUG_TUEV], "fz-1", "2026-11-25"],
      [EBENE.B, "Fahrer B", "Fahrzeug F2-B 2 mit abgelaufenem TÜV (seit 30.11.2026)", REPARATUR[HINWEIS.FAHRZEUG_TUEV], "fz-2", "2026-11-30"]]);
    expect(r.erlaubt).toBe(aus.erlaubt);
    expect(r.a).toEqual(aus.a);
    expect(r.b.filter((x) => x.code !== HINWEIS.FAHRZEUG_TUEV)).toEqual(aus.b);
  });
  it("AN : pas Fahrer, dernier jour du TÜV, TÜV valable, flotte non lue → rien", () => {
    _readFromFuerBank({ [FAHRZEUG_TUEV_WARNUNG_SCHALTER]: "an" });
    expect(tuevWarn(befund(K, ENT([Z("Fahrer A", "f2-ma-a", "")])))).toEqual([]);
    expect(tuevWarn(befund(K, ENT([Z("Fahrer A", "f2-ma-a", "x")], "2026-11-25")))).toEqual([]);
    expect(tuevWarn(befund(K, ENT([Z("Fahrer C", "f2-ma-c", "x")])))).toEqual([]);
    const ohne = planungsKontext({ stammdaten: SD, maDokumente: [], dokumentTypen: [] });
    expect(ohne.fahrzeuge).toBe(null);
    expect(tuevWarn(befund(ohne, ENT([Z("Fahrer A", "f2-ma-a", "x")])))).toEqual([]);
  });
  it("une période d'un autre conducteur ce jour-là reprend le véhicule : le conducteur courant n'est plus averti", () => {
    _readFromFuerBank({ [FAHRZEUG_TUEV_WARNUNG_SCHALTER]: "an" });
    const K2 = planungsKontext({ stammdaten: SD, maDokumente: [], dokumentTypen: [], fahrzeuge: FZ,
      fahrzeugZuordnungen: [...ZU, { id: "z2", fahrzeugId: "fz-1", mitarbeiterId: "f2-ma-c", von: "2026-11-28", bis: "2026-12-05" }] });
    expect(tuevWarn(befund(K2, ENT([Z("Fahrer A", "f2-ma-a", "x")])))).toEqual([]);
    expect(tuevWarn(befund(K2, ENT([Z("Fahrer C", "f2-ma-c", "x")]))).map((x) => x.fahrzeugId)).toEqual(["fz-1"]);
  });
  it("PARITÉ avec le Fuhrpark (planBedarf.js#fahrzeugDesMa + fahrzeugNutzungssperre) sur une grille", () => {
    const zu = [...ZU, { id: "z2", fahrzeugId: "fz-1", mitarbeiterId: "f2-ma-c", von: "2026-11-28", bis: "2026-12-05" },
      { id: "z3", fahrzeugId: "fz-3", mitarbeiterId: "f2-ma-a", von: "2026-12-10T08:00:00.000Z", bis: "" }];
    const fz = [...FZ, { id: "fz-4", kennzeichen: "F2-D 4", mitarbeiterId: "f2-ma-b", tuevBis: "" }];
    for (const maId of ["f2-ma-a", "f2-ma-b", "f2-ma-c", "f2-ma-x"]) {
      for (const datum of ["2026-11-01", "2026-11-25", "2026-11-26", "2026-11-28", "2026-12-01", "2026-12-05", "2026-12-06", "2026-12-10", "2027-03-02"]) {
        const a = fahrzeugDesFahrersAm({ zuordnungen: zu, fahrzeuge: fz, maId, datum });
        const b = fahrzeugDesMa({ zuordnungen: zu, fahrzeuge: fz, maId, datum });
        expect([maId, datum, a && a.id], "véhicule").toEqual([maId, datum, b && b.id]);
        const sperre = !!(b && b.tuevBis && fahrzeugNutzungssperre(b, new Date(`${datum}T12:00:00`)));
        expect([maId, datum, !!tuevAbgelaufenAm(a, datum)], "TÜV").toEqual([maId, datum, sperre]);
      }
    }
  });
  it("aucune porte d'envoi ni Plansperre : App.jsx ne lit pas la clé, seule la couche F2FLOTTE y passe la flotte", () => {
    const app = fs.readFileSync("src/legacy/App.jsx", "utf8");
    expect(app.includes(FAHRZEUG_TUEV_WARNUNG_SCHALTER)).toBe(false);
    expect(app.split("\n")[7745]).toContain("fuehrerscheine:fpk.fuehrerscheine,fahrzeuge:fpk.fahrzeuge,fahrzeugZuordnungen:fpk.zuordnungen,");
  });
});
