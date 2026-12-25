// A.u-app3 · off-l-03 partie 2 (12.11) — pose du PATCH de M2.fautes-app (AuthGate.jsx l.632/669, StartWache.jsx l.5/17)
// sur le train 34. Ce banc exige : la pose faite ; aucun changement du nombre de lignes ; l'import `schalterAnGemerkt`
// RÉSOLU dans backendFlag.js (sinon le build casse, même en AUS) ; et l'état AUS (start_wache_netz_tot absent ou ≠ an)
// IDENTIQUE à aujourd'hui : l'expression `offline` vaut celle d'avant pour chaque cas.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import * as flag from "../../data/backendFlag.js";

const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const AG = lies("../../AuthGate.jsx");
const SW = lies("../../components/StartWache.jsx");
const ALT = 'typeof navigator !== "undefined" && navigator.onLine === false';
const zeilen = (s) => s.split("\n").length - 1;

describe("off-l-03 p2 : pose sur le train 34", () => {
  it("nombre de lignes inchangé : AuthGate 1247, StartWache 36", () => {
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    expect(zeilen(SW)).toBe(36);
  });
  it("AuthGate marque netzTot aux deux sorties par la mémoire, et nulle part ailleurs", () => {
    expect(AG.split("{ notausgangRef.netzTot = true; return; }").length - 1).toBe(2);
    expect(AG.split("notausgangRef.netzTot").length - 1).toBe(2);
  });
  it("StartWache importe schalterAnGemerkt, et backendFlag.js l'exporte (sinon le build casse, même en AUS)", () => {
    expect(SW).toContain('import { schalterAnGemerkt } from "../data/backendFlag.js";');
    expect(typeof flag.schalterAnGemerkt).toBe("function");
  });
  it("AUS identique à aujourd'hui : `offline` vaut l'ancienne expression dans chaque cas", () => {
    const neu = /const offline = (.+?); const sichtbar = /.exec(SW)[1];
    expect(neu.startsWith("(" + ALT + ")")).toBe(true);
    const f = new Function("navigator", "r", "schalterAnGemerkt", "return " + neu + ";");
    const alt = new Function("navigator", "return " + ALT + ";");
    for (const nav of [undefined, { onLine: true }, { onLine: false }, {}])
      for (const notausgang of [null, { current: true }, { current: true, netzTot: true }, { current: false, netzTot: true }])
        for (const aus of [() => false, (k) => k !== "start_wache_netz_tot", () => { throw new Error("x"); }])
          expect(f(nav, { notausgang }, aus), JSON.stringify({ nav, notausgang })).toBe(alt(nav));
  });
});
