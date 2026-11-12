// ============================================================
//  29.09.2026 — WORTLAUT 224 ① : « Helfer » sans autre précision vaut
//  200 Arbeiter.
//
//  Les 38 fiches réelles de la Checkliste écrivent « Helfer (9) », la Dispo
//  écrit « HELFER/BAE ». Jusqu'ici le mot seul rendait `null` et la ligne
//  disparaissait (Wortlaut 04.08 : une fonction sans code s'efface). le propriétaire a
//  tranché le 29.09 : Helfer = 200. « HELFER FA » reste 375 comme avant, et la
//  paire HELFER/BAE de la Dispo reste 200/250.
// ============================================================
import { describe, it, expect } from "vitest";
import { funktionsCode, normFunktion, funktionenTeilen, DOPPELFUNKTIONEN_STANDARD } from "../lib/funktionen.js";

describe("Wortlaut 224 ① · Helfer = 200 Arbeiter", () => {
  it("le mot seul, dans ses écritures usuelles, rend 200", () => {
    for (const s of ["Helfer", "HELFER", "helfer", " Helfer "]) expect(funktionsCode(s), s).toBe("200");
    // 21.10.2026, Wortlaut 552 : « la fonction 200 Arb tu la remplace par 200 Helfer ».
    expect(normFunktion("Helfer")).toBe("200 HELFER");
  });
  it("« HELFER FA » reste 375, et la paire HELFER/BAE de la Dispo reste 200/250", () => {
    expect(funktionsCode("HELFER FA")).toBe("375");
    const t = funktionenTeilen("HELFER/BAE");
    expect(funktionsCode(t.funktion)).toBe("200");
    expect(DOPPELFUNKTIONEN_STANDARD.some(([a, b]) => a === "200" && b === "250")).toBe(true);
  });
  it("une écriture inconnue rend toujours null : rien n'est absorbé par voisinage", () => {
    expect(funktionsCode("Helferin")).toBeNull();
    expect(funktionsCode("BED")).toBeNull();   // Wortlaut 223 : Bediener à vérifier sur la Schicht, pas deviné
  });
});
