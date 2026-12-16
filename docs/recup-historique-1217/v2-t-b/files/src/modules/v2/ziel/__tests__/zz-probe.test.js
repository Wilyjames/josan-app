import { it } from "vitest";
import { welt4Wochen } from "./_welt4wochen.js";
import { realZustand } from "../lesen/realZustand.js";
import { zielSuche } from "../varianten.js";
import { komponenten, typIndex } from "../suche.js";
it("probe", () => {
  const w = welt4Wochen();
  const { mandat, zustand } = realZustand(w);
  let t = performance.now(); zielSuche(mandat, zustand, { analyse: false }); console.log("ohne analyse", (performance.now()-t).toFixed(0));
  t = performance.now(); zielSuche(mandat, zustand, { analyse: false }); console.log("ohne analyse 2", (performance.now()-t).toFixed(0));
  t = performance.now(); zielSuche(mandat, { ...zustand }, { analyse: true }); console.log("mit analyse", (performance.now()-t).toFixed(0));
});
