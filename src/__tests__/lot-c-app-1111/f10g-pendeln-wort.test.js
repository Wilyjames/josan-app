// F10g (audit bestaetigung H1) — le toast montrait le code interne « pendeln » ; mot retenu : « noch unsicher ».
import { describe, it, expect } from "vitest";
import { zeile, ausfuehren } from "./_app.js";

describe("LOT C · F10g — le toast de l'Abwesenheits-Abgleich", () => {
  it("dit « noch unsicher », jamais « pendeln »", () => {
    const z = zeile("wieder auf „noch unsicher“"), m = /toast\((.*),"warn"\);\}\)/.exec(z), sagen = (n) => ausfuehren(`return ${m[1]};`, { r: { faelle: Array(n).fill(1) } }), t = sagen(2);   // 25.12. : keine Panne, also nicht rot
    expect(t).toBe("2 Schichten stehen wieder auf „noch unsicher“: Jemand ist abwesend. Die Einsatzleitung weiß Bescheid."); expect(sagen(1)).toMatch(/^1 Schicht steht wieder/);
    expect(t).not.toMatch(/pendeln/);
  });
});
