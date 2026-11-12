// F10g (audit bestaetigung H1) — le toast montrait le code interne « pendeln » ; mot retenu : « noch unsicher ».
import { describe, it, expect } from "vitest";
import { zeile, ausfuehren } from "./_app.js";

describe("LOT C · F10g — le toast de l'Abwesenheits-Abgleich", () => {
  it("dit « noch unsicher », jamais « pendeln »", () => {
    const m = /toast\((`[^`]*bestätigte Zuweisung\(en\)[^`]*`),"err"\)/.exec(zeile("bestätigte Zuweisung(en) wegen Abwesenheit"));
    const t = ausfuehren(`return ${m[1]};`, { r: { faelle: [1, 2] } });
    expect(t).toBe("2 bestätigte Zuweisung(en) wegen Abwesenheit auf „noch unsicher\" gesetzt — Einsatzleitung benachrichtigt.");
    expect(t).not.toMatch(/pendeln/);
  });
});
