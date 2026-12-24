// JUMEAU-2 (24.12.2026) — Lage › Kennzahlen d'un rôle sans le détail des équipes (Administrator, Lohn, Fuhrpark, …) : « Posten im Plan: nicht gelesen » et
// « Bedarfsdeckung: nicht gemessen » alors que le plan est lu. Le rôle reçoit le compte (deux nombres), jamais une équipe ni une personne.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { verdiktRolle } from "../../modules/v2/anschluss/verdiktRolle1220.js";
import { planPosten, planZusatz, planZugeteilt } from "../../modules/v2/ansicht/lage/planPosten1219.js";

const V = (fest) => ({ id: "v1", zustand: "bereit", gruende: ["Team unvollständig: zwei Posten"], fehlend: ["sipo"], domaenen: { personal: {} }, v1: {}, planTeams: [{ posten: fest.map((f) => ({ fest: f })) }], planZahl: { offen: fest.filter((f) => !f).length, voll: fest.every(Boolean) } });   // la forme d'écran (anschluss/echt.js)
describe("le compte du plan reste quand le détail est retiré", () => {
  it("un rôle sans détail : ni équipes, ni manque détaillé, mais le compte", () => {
    const r = verdiktRolle(V([true, false, false]), { profil: "master" });
    expect(r.planTeams).toBeUndefined(); expect(r.domaenen).toBeUndefined(); expect(r.fehlend).toEqual([]);
    expect(r.planZahl).toEqual({ offen: 2, voll: false });
    expect(planPosten(r)).toEqual({ offen: 2, voll: false });
  });
  it("la forme d'écran porte le compte à côté des équipes (anschluss/echt.js), et la règle de rôle ne l'enlève pas", () => {
    expect(fs.readFileSync("src/modules/v2/anschluss/echt.js", "utf8")).toContain("planZahl: { offen: v.detail.teams.flatMap((t) => t.posten).filter((x) => !(x && x.fest === true)).length");
    expect(fs.readFileSync("src/modules/v2/anschluss/verdiktRolle1220.js", "utf8")).toContain('const DETAIL_FELDER = Object.freeze(["domaenen", "v1", "planTeams"]);');
  });
  it("un rôle avec détail : le même objet, rien d'ajouté", () => {
    const v = V([true, true]); expect(verdiktRolle(v, { profil: "einsatzleiter" })).toBe(v);
  });
  it("la Lage dit le nombre, plus « nicht gelesen » / « nicht gemessen »", () => {
    const l = [verdiktRolle(V([true, true]), { profil: "lohn" }), verdiktRolle(V([true, false]), { profil: "lohn" })];
    expect(planZusatz(l)).toBe("Posten offen: 1 · Teams vollständig: 1 von 2");
    expect(planZugeteilt(l, () => 8)).toBe(8);
  });
  it("détail vraiment absent (verdict d'un autre moteur) : toujours « nicht gelesen », jamais un zéro", () => {
    const r = verdiktRolle({ id: "x", gruende: [], fehlend: [] }, { profil: "master" });
    expect(r.planZahl).toBeUndefined(); expect(planPosten(r)).toBeNull();
    expect(planZusatz([r])).toBe("Posten im Plan: nicht gelesen");
  });
});
