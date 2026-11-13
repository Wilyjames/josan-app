// ============================================================
//  M2.audit-lib · 12.11.2026 — SICHT-03 (audit ba-14), moitié App.jsx.
//  Deux Mitarbeiter portent le même nom : « Mes Anträge » (MaAntraege, App.jsx) prenait toute ligne de ce NOM,
//  donc aussi celle de l'homonyme (autre maId). Correction sous ma:antraege_per_id (AUS par défaut) :
//  une ligne qui porte l'id d'un AUTRE sort avant le filtre par le nom ; une ligne sans id reste au nom ;
//  sans meId, rien ne change. La ligne « const meine=… » reste mot pour mot (épinglée par r33).
//  meId vient du compte (mitarbeiter_id), sinon de maByName ; il est passé aux deux montages
//  (MaAntraege et la recherche MA). La moitié MaSearch.jsx est celle de M1.ba-14.
//  Le banc lit les deux lignes d'App.jsx et joue LEUR code. Données FICTIVES. Aucun réseau, aucun navigateur.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { gleicherName } from "../../lib/format.js";
import { vi } from "vitest";
vi.mock("../../modules/material/hooks.js", () => ({ useMaterial: () => ({ inventar: [], bewegungen: [] }) }));
const { maSuchTreffer } = await import("../../components/MaSearch.jsx");

const APP = readFileSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../legacy/App.jsx"), "utf8").split("\n");
const SCHALTER = "ma:antraege_per_id";
const ID = "meId={(konto&&konto.mitarbeiter_id)||null}";
const PER_ID = APP.find((l) => l.trimStart().startsWith("const antraegeAlle=antraege;"));
const MEINE = APP.find((l) => l.trimStart().startsWith("const meine=antraege.filter(a=>gleicherName(a.name,name)).sort("));
const code = (z) => z.slice(0, z.indexOf("   //"));
const AUSDRUCK = PER_ID && MEINE ? `${code(PER_ID)}\n${code(MEINE)}\nreturn {meine,antraegeAlle};` : "return null;";
const spiele = ({ an, antraege, name, meId }) =>
  new Function("stammSchalterAn", "gleicherName", "antraege", "name", "meId", AUSDRUCK)((k) => an && k === SCHALTER, gleicherName, antraege, name, meId);

const NAME = "Testperson Fiktiv";
const ANTRAEGE = [
  { id: "a-eigen", name: NAME, maId: "ma-1", typ: "urlaub", status: "genehmigt", erstellt: "2026-11-03" },
  { id: "a-homonym", name: NAME, maId: "ma-2", typ: "abwesend", status: "genehmigt", erstellt: "2026-11-02" },
  { id: "a-ohne-id", name: NAME, typ: "frei", status: "offen", erstellt: "2026-11-01" },
  { id: "a-andere", name: "Andere Person", maId: "ma-3", typ: "urlaub", status: "offen", erstellt: "2026-11-04" },
];
const ids = (l) => l.map((a) => a.id);

describe("SICHT-03 · « Mes Anträge » sans l'homonyme (ma:antraege_per_id), moitié App.jsx", () => {
  it("les lignes existent une fois ; MaAntraege accepte meId ; les deux montages le passent ; SakraLnBereich garde la liste entière", () => {
    expect(PER_ID).toBeTruthy();
    expect(MEINE).toBeTruthy();
    expect(APP.filter((l) => l.includes("const antraegeAlle=antraege;")).length).toBe(1);
    expect(APP.some((l) => l.startsWith("function MaAntraege({onTeam,antraege,name,") && l.includes(",oeffne,meId=null,zurSchicht,"))).toBe(true);
    expect(APP.filter((l) => l.includes("<MaAntraege onTeam={zuTeam} ") && l.includes("nurLesen={nurLesen} " + ID)).length).toBe(1);
    expect(APP.filter((l) => l.includes("<MaC2SucheTor ersatz={MaSearch} data={data} name={name} antraege={antraege} onClose={()=>setMaSuche(false)} " + ID)).length).toBe(1);
    const i = APP.indexOf(MEINE);
    expect(APP[i + 1].trimStart().startsWith("antraege=antraegeAlle;")).toBe(true);
  });
  it("AN : ma ligne et la ligne sans id ; l'homonyme sort ; antraegeAlle garde tout", () => {
    const r = spiele({ an: true, antraege: ANTRAEGE, name: NAME, meId: "ma-1" });
    expect(ids(r.meine)).toEqual(["a-eigen", "a-ohne-id"]);
    expect(ids(r.antraegeAlle)).toEqual(ids(ANTRAEGE));
  });
  it("AN : l'id se compare en texte (nombre du compte, chaîne de la ligne)", () => {
    expect(ids(spiele({ an: true, antraege: [{ id: "x", name: NAME, maId: "7" }], name: NAME, meId: 7 }).meine)).toEqual(["x"]);
  });
  it("AN sans meId : par le nom, comme avant", () => {
    expect(ids(spiele({ an: true, antraege: ANTRAEGE, name: NAME, meId: null }).meine)).toEqual(["a-eigen", "a-homonym", "a-ohne-id"]);
  });
  it("AUS : par le nom, comme aujourd'hui (l'homonyme reste)", () => {
    expect(ids(spiele({ an: false, antraege: ANTRAEGE, name: NAME, meId: "ma-1" }).meine)).toEqual(["a-eigen", "a-homonym", "a-ohne-id"]);
  });
  it("AN : une ligne sans maId mais avec mitarbeiterId suit cet id (même règle que meinAntrag)", () => {
    const l = [{ id: "m", name: NAME, mitarbeiterId: "ma-2" }, { id: "n", name: NAME, mitarbeiterId: "ma-1" }];
    expect(ids(spiele({ an: true, antraege: l, name: NAME, meId: "ma-1" }).meine)).toEqual(["n"]);
  });
  it("les deux moitiés : le banc d'audit faute-sicht-03 (mêmes données) donne 1 ligne sous AN avec meId, 2 sous AUS", () => {
    const antraege = [
      { id: "a-eigen", name: NAME, maId: "ma-1", typ: "urlaub", status: "genehmigt", detail: "Familienfeier (fiktiv)", von: "2026-12-01", bis: "2026-12-03" },
      { id: "a-homonym", name: NAME, maId: "ma-2", typ: "abwesend", status: "genehmigt", von: "2026-12-08", bis: "2026-12-09" },
    ];
    const antr = (o) => maSuchTreffer({ q: "genehmigt", name: NAME, antraege, ...o }).filter((r) => r.tab === "antr").length;
    expect(antr({ meId: "ma-1", antraegePerId: true })).toBe(1);
    expect(antr({ meId: "ma-1", antraegePerId: false })).toBe(2);
    expect(ids(spiele({ an: true, antraege, name: NAME, meId: "ma-1" }).meine)).toEqual(["a-eigen"]);
    expect(ids(spiele({ an: false, antraege, name: NAME, meId: "ma-1" }).meine)).toEqual(["a-eigen", "a-homonym"]);
  });
});
