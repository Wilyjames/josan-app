// Groupe 3 · 5 (navigation H2) — la feuille « ? » ouverte, puis « G L » : l'app naviguait SOUS la
// feuille restée ouverte. Attendu : la feuille se ferme, puis on navigue.
import { describe, it, expect } from "vitest";
import { block, ausfuehren } from "./_app.js";

const code = block("const an=(e)=>{const r=tasteDeuten(e,tastenStand.current);", "else if(r.aktion===\"gehe\")");

function taste(aktion) {
  const spur = [];
  const an = ausfuehren(`${code}\n};\nreturn an;`, { tasteDeuten: () => ({ stand: {}, aktion, view: "lohn" }), tastenStand: { current: {} },
    window: { history: { back: () => spur.push("zurueck"), forward: () => spur.push("vor") } },
    setTastenBlatt: (v) => spur.push(["blatt", v]), tastenGo: { current: (v) => spur.push(["gehe", v]) } });
  an({ preventDefault: () => spur.push("prevent") });
  return spur;
}

describe("LOT C · groupe 3 n°5 — « G puis lettre » ferme la feuille des raccourcis", () => {
  it("gehe : la feuille se ferme AVANT la navigation", () => { expect(taste("gehe")).toEqual(["prevent", ["blatt", false], ["gehe", "lohn"]]); });
  it("blatt : ouvre la feuille ; zurueck / vor : inchangés", () => {
    expect(taste("blatt")).toEqual(["prevent", ["blatt", true]]);
    expect(taste("zurueck")).toEqual(["prevent", "zurueck"]);
    expect(taste("vor")).toEqual(["prevent", "vor"]);
  });
  it("lupe : rien (reste à l'effet d'origine de la loupe)", () => { expect(taste("lupe")).toEqual([]); });
});
