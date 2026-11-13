// ============================================================
//  M1 · fix SICHT-03 (12.11.2026) — homonymes : « Mes Anträge » de la recherche MA, par id quand on le sait.
//  ① sans meId : le nom, comme avant (les deux homonymes sortent) ;
//  ② meId donné mais AUS ma:antraege_per_id (booléen false, ou interrupteur absent) : IDENTIQUE à ① ;
//  ③ meId + AN : ma ligne sort, celle de l'homonyme (autre maId) non, et une vieille ligne SANS id garde le nom.
//  La faute reste ouverte côté App.jsx (meId non passé au montage l.20059) : voir docs/schalter/ma-antraege_per_id.md.
//  Données FICTIVES. Aucun réseau.
// ============================================================
import { describe, it, expect, vi } from "vitest";
vi.mock("../../modules/material/hooks.js", () => ({ useMaterial: () => ({ inventar: [], bewegungen: [] }) }));
const { maSuchTreffer, meinAntrag, MA_ANTRAEGE_PER_ID_SCHALTER } = await import("../../components/MaSearch.jsx");

const NAME = "Testperson Fiktiv";
const ANTRAEGE = [
  { id: "a-eigen", name: NAME, maId: "ma-1", typ: "urlaub", status: "genehmigt", detail: "Familienfeier (fiktiv)", von: "2026-12-01", bis: "2026-12-03" },
  { id: "a-homonym", name: NAME, maId: "ma-2", typ: "abwesend", status: "genehmigt", von: "2026-12-08", bis: "2026-12-09" },
  { id: "a-alt", name: NAME, typ: "urlaub", status: "genehmigt", detail: "Altbestand ohne id (fiktiv)", von: "2026-10-01", bis: "2026-10-02" },
  { id: "a-mid", name: NAME, mitarbeiterId: "ma-2", typ: "urlaub", status: "genehmigt", von: "2026-12-20", bis: "2026-12-21" },
  { id: "a-fremd", name: "Andere Person", maId: "ma-9", typ: "urlaub", status: "genehmigt", von: "2026-12-01", bis: "2026-12-01" },
];
const antr = (o) => maSuchTreffer({ q: "genehmigt", name: NAME, antraege: ANTRAEGE, ...o }).filter((r) => r.tab === "antr");
const NAMENS_REGEL = ANTRAEGE.filter((a) => a.name.toLowerCase() === NAME.toLowerCase()).length;   // la règle d'avant

describe("SICHT-03 · « Mes Anträge » par id (MaSearch.maSuchTreffer)", () => {
  it("l'interrupteur porte le nom de la fiche", () => { expect(MA_ANTRAEGE_PER_ID_SCHALTER).toBe("ma:antraege_per_id"); });
  it("① sans meId : le nom, comme avant (4 lignes à mon nom, l'étranger jamais)", () => {
    expect(antr({}).length).toBe(NAMENS_REGEL);
    expect(antr({ antraegePerId: true }).length).toBe(NAMENS_REGEL);
  });
  it("② meId donné, AUS (false, ou interrupteur absent = AUS) : résultat IDENTIQUE à ①, ligne pour ligne", () => {
    const vorher = antr({});
    expect(antr({ meId: "ma-1", antraegePerId: false })).toEqual(vorher);
    expect(antr({ meId: "ma-1" })).toEqual(vorher);   // pas de booléen : l'interrupteur (absent dans le banc) décide → AUS
  });
  it("③ meId + AN : la mienne et la vieille ligne sans id sortent ; l'homonyme (maId ou mitarbeiterId) non", () => {
    const l = antr({ meId: "ma-1", antraegePerId: true });
    expect(l.length).toBe(2);
    expect(l.map((r) => r.sub).join(" | ")).toMatch(/Familienfeier/);
    expect(l.map((r) => r.sub).join(" | ")).toMatch(/Altbestand ohne id/);
    expect(meinAntrag(ANTRAEGE[1], NAME, "ma-1", true)).toBe(false);
    expect(meinAntrag(ANTRAEGE[3], NAME, "ma-1", true)).toBe(false);
    expect(meinAntrag(ANTRAEGE[3], NAME, "ma-2", true)).toBe(true);
    expect(meinAntrag(ANTRAEGE[4], NAME, "ma-9", true)).toBe(true);   // l'id décide, pas le nom
  });
  it("la faute d'audit (2 lignes au lieu de 1 entre homonymes avec id) est corrigée quand meId arrive sous AN", () => {
    const zwei = ANTRAEGE.slice(0, 2);
    expect(maSuchTreffer({ q: "genehmigt", name: NAME, antraege: zwei }).filter((r) => r.tab === "antr").length).toBe(2);   // aujourd'hui (App ne passe pas meId)
    expect(maSuchTreffer({ q: "genehmigt", name: NAME, antraege: zwei, meId: "ma-1", antraegePerId: true }).filter((r) => r.tab === "antr").length).toBe(1);
  });
});
