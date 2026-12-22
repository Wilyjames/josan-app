import { describe, it, expect, vi } from "vitest";
import fs from "node:fs";
import { planAnlegen, planKonzeptAn, PLAN_KONZEPT_SCHALTER } from "../../tor.js";
import { modelleSammeln, standSammeln, teileFuer } from "../../register.js";
import { planMontieren } from "../../stadt.js";

describe("planspiel:plan_konzept_1222 — porte et registre", () => {
  it("AUS : le même objet, rien n'est chargé ; seul « an » allume", () => {
    const laden = vi.fn(), app = { a: 1 };
    expect(planAnlegen(app, { an: () => false, laden })).toBe(app);
    expect(laden).not.toHaveBeenCalled(); expect(Object.keys(app)).toEqual(["a"]);
    expect(planKonzeptAn(() => false)).toBe(false); expect(planKonzeptAn((k) => k === PLAN_KONZEPT_SCHALTER)).toBe(true);
    expect(planKonzeptAn(() => { throw new Error("x"); })).toBe(false);
  });
  it("AN : chaque morceau se branche dans la ville ; une erreur n'éteint ni la ville ni les autres", async () => {
    const stumm = vi.spyOn(console, "error").mockImplementation(() => {}), stadt = vi.fn(), app = {};
    expect(planAnlegen(app, { an: () => true, laden: async () => ({ planMontieren: (a) => planMontieren(a, [{ id: "x", stadt: () => { throw new Error("x"); } }, { id: "ohne" }, { id: "dinge", stadt }], () => {}) }) })).toBe(app);
    await vi.waitFor(() => expect(stadt).toHaveBeenCalledWith(app)); expect(stumm).toHaveBeenCalledTimes(1);
    expect(planAnlegen(app, { an: () => true, laden: async () => { throw new Error("netz"); } })).toBe(app);
    await vi.waitFor(() => expect(stumm).toHaveBeenCalledTimes(2)); stumm.mockRestore();
  });
  it("registre : places, modèles et état ; un morceau en erreur n'éteint pas les autres", () => {
    const stumm = vi.spyOn(console, "error").mockImplementation(() => {});
    const T = () => null, kaputt = { id: "x", modell: () => { throw new Error("x"); }, stand: () => { throw new Error("x"); } };
    const gut = { id: "dinge", modell: () => ({ punkte: [{ id: "1", an: "g2" }] }), stand: () => ({ kw: 52 }), plaetze: { unten: T } };
    expect(modelleSammeln({}, [kaputt, gut])).toEqual({ punkte: [{ id: "1", an: "g2", teil: "dinge" }], linien: [] });
    expect(standSammeln({}, [kaputt, gut])).toEqual({ kw: 52 }); expect(standSammeln({}, [])).toBe(null);
    expect(teileFuer("unten", [kaputt, gut])).toEqual([{ id: "dinge", Teil: T }]); stumm.mockRestore();
  });
  it("un seul branchement dans spaet.js, toujours 7 lignes", () => {
    const s = fs.readFileSync("src/modules/planspiel1215/host/spaet.js", "utf8");
    expect(s.split("\n").length - 1).toBe(7); expect(s.match(/planAnlegen\(/g)).toHaveLength(1);
  });
});
