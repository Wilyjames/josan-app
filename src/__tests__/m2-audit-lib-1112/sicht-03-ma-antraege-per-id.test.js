// ============================================================
//  M2.audit-lib · 12.11.2026 — SICHT-03 (audit ba-14), moitié App.jsx.
//  Deux Mitarbeiter portent le même nom : « Mes Anträge » (MaAntraege, App.jsx) prenait toute ligne de ce NOM,
//  donc aussi celle de l'homonyme (autre maId). Correction sous ma:antraege_per_id (AUS par défaut) :
//  par maId, repli sur le nom pour une ligne sans id ; sans meId, par le nom comme avant.
//  meId vient du compte (mitarbeiter_id), sinon de maByName ; il est passé aux deux montages
//  (MaAntraege et la recherche MA). La moitié MaSearch.jsx est celle de M1.ba-14.
//  Le banc lit la ligne d'App.jsx et joue SON filtre. Données FICTIVES. Aucun réseau, aucun navigateur.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { gleicherName } from "../../lib/format.js";

const APP = readFileSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../legacy/App.jsx"), "utf8").split("\n");
const SCHALTER = "ma:antraege_per_id";
const ZEILE = APP.find((l) => l.trimStart().startsWith("const perId=") && l.includes("const meine=antraege.filter("));
const AUSDRUCK = ZEILE ? ZEILE.slice(ZEILE.indexOf("const perId="), ZEILE.indexOf(".sort(")) + ";return meine;" : "return null;";
const meine = ({ an, antraege, name, meId }) =>
  new Function("stammSchalterAn", "gleicherName", "antraege", "name", "meId", AUSDRUCK)((k) => an && k === SCHALTER, gleicherName, antraege, name, meId);

const NAME = "Testperson Fiktiv";
const ANTRAEGE = [
  { id: "a-eigen", name: NAME, maId: "ma-1", typ: "urlaub", status: "genehmigt" },
  { id: "a-homonym", name: NAME, maId: "ma-2", typ: "abwesend", status: "genehmigt" },
  { id: "a-ohne-id", name: NAME, typ: "frei", status: "offen" },
  { id: "a-andere", name: "Andere Person", maId: "ma-3", typ: "urlaub", status: "offen" },
];
const ids = (l) => l.map((a) => a.id);

describe("SICHT-03 · « Mes Anträge » par id (ma:antraege_per_id), moitié App.jsx", () => {
  it("la ligne existe une fois ; MaAntraege accepte meId ; les deux montages le passent", () => {
    expect(ZEILE).toBeTruthy();
    expect(APP.filter((l) => l.includes("const meine=antraege.filter(")).length).toBe(1);
    expect(APP.some((l) => l.startsWith("function MaAntraege({onTeam,antraege,name,meId=null,"))).toBe(true);
    const ID = "meId={(konto&&konto.mitarbeiter_id)||(me&&me.id)||null}";
    expect(APP.filter((l) => l.includes("<MaAntraege onTeam={zuTeam} " + ID)).length).toBe(1);
    expect(APP.filter((l) => l.includes("<MaC2SucheTor ersatz={MaSearch} data={data} name={name} antraege={antraege} " + ID)).length).toBe(1);
  });
  it("AN : mon id seulement, plus la ligne sans id (repli sur le nom) ; l'homonyme sort", () => {
    expect(ids(meine({ an: true, antraege: ANTRAEGE, name: NAME, meId: "ma-1" }))).toEqual(["a-eigen", "a-ohne-id"]);
  });
  it("AN : l'id se compare en texte (nombre du compte, chaîne de la ligne)", () => {
    expect(ids(meine({ an: true, antraege: [{ id: "x", name: NAME, maId: "7" }], name: NAME, meId: 7 }))).toEqual(["x"]);
  });
  it("AN sans meId : par le nom, comme avant", () => {
    expect(ids(meine({ an: true, antraege: ANTRAEGE, name: NAME, meId: null }))).toEqual(["a-eigen", "a-homonym", "a-ohne-id"]);
  });
  it("AUS : par le nom, comme aujourd'hui (l'homonyme reste)", () => {
    expect(ids(meine({ an: false, antraege: ANTRAEGE, name: NAME, meId: "ma-1" }))).toEqual(["a-eigen", "a-homonym", "a-ohne-id"]);
  });
});
