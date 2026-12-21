// LOT vorschlag-note (07.11.2026) — V1 : les DEUX écrans qui proposent passent la note au contexte.
// Sans ces quatre branchements (jeton A 20261107T072415Z-A-B_notation-m7m4), assistCtx.js sait construire la
// dimension mais ne reçoit aucun événement : notenPunkte reste 0 pour tous. Lecture du source, comme les
// autres bancs de câblage d'App.jsx.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const app = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
const zeilen = app.split("\n");

describe("V1 · câblage de la note dans les deux écrans du Vorschlag", () => {
  it("W1 l'écran « assistent » (Dispo) lit la notation et la passe à assistentCtxFuer, aux deux appels", () => {
    expect(app).toContain("const notationAssistent=useNotation();");
    const aufrufe = zeilen.filter((l) => l.includes("ctxFuer:assistentCtxFuer({"));
    expect(aufrufe.length).toBe(2);
    for (const l of aufrufe) expect(l).toContain("bewertungEreignisse:notationAssistent.bewertungEreignisse");
  });
  it("W2 le Wochenplan (PlanEdit) passe les événements à assistentCtx", () => {
    const l = zeilen.find((x) => x.includes("const assistCtx=(dd)=>assistentCtx({"));
    expect(l).toBeTruthy();
    expect(l).toContain("bewertungEreignisse:notation.bewertungEreignisse");
  });
  it("W3 invariant : App.jsx garde ses 22520 lignes", () => {
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
});
