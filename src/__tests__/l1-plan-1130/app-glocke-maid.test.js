// ============================================================
//  L1 · 30.11.2026 — constat M9 B6bis (b), côté App.jsx (couche L1PLAN, docs/tagesbericht/L1PLAN-APP-PATCH.md) :
//  les deux portes de la Disposition (`melde` l.8882, « Zwilling fertig » l.8908) jugeaient l'envoi au NOM
//  de la fiche seul. Elles passent la maId au juge ET relisent « <tag>#<maId> » (wocheAnMaIdGesendet).
//  Rouge sur eab71a3d38 (les deux lignes au nom seul, aucun lecteur) ; vert.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import * as logic from "../../modules/bestaetigung/logic.js";

const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8").split("\n");

describe("B6bis (b) · la règle : la semaine envoyée à CETTE maId", () => {
  it("clé « <tag>#<maId> » { am, s } → vrai ; autre maId, autre semaine, forme vide → faux", () => {
    const f = logic.wocheAnMaIdGesendet;
    expect(typeof f).toBe("function");
    const wa = { "23.11-29.11.26#M1": { am: "2026-11-20T10:00:00Z", s: ["s1"] }, "23.11-29.11.26#M3": { am: "x", s: [] } };
    expect(f(wa, "23.11-29.11.26", "M1")).toBe(true);
    expect(f(wa, "23.11-29.11.26", "M2")).toBe(false);
    expect(f(wa, "30.11-06.12.26", "M1")).toBe(false);
    expect(f(wa, "23.11-29.11.26", "M3"), "aucune case envoyée").toBe(false);
    expect(f(wa, "23.11-29.11.26", ""), "sans maId").toBe(false);
  });
});

describe("B6bis (b) · App.jsx : les deux portes lisent aussi la maId", () => {
  it("l.8882 (melde) : maId de la fiche passée au juge, et la clé par maId relue", () => {
    expect(APP[8881]).toContain("schichtFreigegeben({tag:w2.tag,monday:w2.monday,name:m2.name,maId:m2.id,waState})&&!wocheAnMaIdGesendet(waState,w2.tag,m2.id)");
  });
  it("l.8908 (Zwilling fertig) : idem, avec la maId de la case changée", () => {
    expect(APP[8907]).toContain("(!schichtFreigegeben({tag:week.tag,monday:week.monday,name:nm9,maId:id,waState})&&!wocheAnMaIdGesendet(waState,week.tag,id))");
  });
  it("l.413 : le lecteur est importé de bestaetigung/logic.js", () => {
    expect(APP[412]).toContain('import { selbstAntwortErlaubtAusSnap, wocheAnMaIdGesendet } from "../modules/bestaetigung/logic.js";');
  });
});
