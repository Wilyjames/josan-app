// VT2609 #26 (M1.ba-02, part App.jsx). Règle (2) de Wilfrid, 04.09.2026 (audit C-17) : « ligne par Mitarbeiter … → le profil
// complet du Mitarbeiter ». Le module appelle oeffne("stamm", { maId, name }), mais la coque jetait le 2ᵉ argument
// (goto={go}) : les Stammdaten s'ouvraient sur la liste entière. Ce banc LIT et EXÉCUTE les vraies lignes d'App.jsx.
// Monde inventé. Affichage seul, aucun droit ne change.
import { describe, it, expect } from "vitest";
import { APP, ausfuehren } from "../u-app1-1111/_app.js";

const cockpit = APP.findIndex((l) => l.includes("<GfCockpit view={view}"));
const gotoZeile = APP.slice(cockpit, cockpit + 8).find((l) => l.includes("goto={"));
const gotoAusdruck = (() => {
  const s = gotoZeile.slice(gotoZeile.indexOf("goto={") + 6);
  let t = 0;
  for (let k = 0; k < s.length; k++) { if (s[k] === "{") t++; if (s[k] === "}") { if (t === 0) return s.slice(0, k); t--; } }
  throw new Error("goto");
})();

describe("VT2609 #26 — la ligne du Cockpit ouvre les Stammdaten sur CETTE personne", () => {
  it("goto('stamm', {name}) mène aux Stammdaten ET porte le nom dans la recherche", () => {
    const vu = [], gesetzt = [];
    const goto = ausfuehren(`return (${gotoAusdruck});`, { go: (v) => vu.push(v), setStammSuche: (x) => gesetzt.push(x) });
    goto("stamm", { maId: "m1", name: "Erfunden Eins" });
    expect(vu).toEqual(["stamm"]);
    expect(gesetzt).toEqual(["Erfunden Eins"]);
  });
  it("une autre vue : go seul, la recherche n'est pas touchée", () => {
    const vu = [], gesetzt = [];
    const goto = ausfuehren(`return (${gotoAusdruck});`, { go: (v) => vu.push(v), setStammSuche: (x) => gesetzt.push(x) });
    goto("monat");
    expect(vu).toEqual(["monat"]);
    expect(gesetzt).toEqual([]);
  });
  it("goto('stamm') sans personne : la recherche est vidée (liste entière, comme avant)", () => {
    const gesetzt = [];
    const goto = ausfuehren(`return (${gotoAusdruck});`, { go: () => {}, setStammSuche: (x) => gesetzt.push(x) });
    goto("stamm");
    expect(gesetzt).toEqual([""]);
  });
  it("les Stammdaten reçoivent startSuche, et se remontent quand le nom change (key)", () => {
    const z = APP.find((l) => l.includes('{view==="stamm"&&<Stammdaten '));
    expect(z).toContain('key={"stamm|"+stammSuche}');
    expect(z).toContain("startSuche={stammSuche}");
  });
  it("la recherche Mitarbeiter démarre sur startSuche", () => {
    const z = APP.find((l) => l.includes("const [maSuche,setMaSuche]=useState("));
    const init = /useState\(([^)]*)\)/.exec(z)[1];
    expect(ausfuehren(`return ${init};`, { startSuche: "Erfunden Eins" })).toBe("Erfunden Eins");
    expect(ausfuehren(`return ${init};`, { startSuche: "" })).toBe("");
  });
});
