// ============================================================
//  R3.3 · PERF P5b (27.10.2026) — `clean` NE REFAIT PAS LE MÊME TRAVAIL.
//  Profil CPU de Staging (master, CPU×4, build 3.2.1 avec sourcemaps,
//  Deploy-Agent) : format.js:20 `clean` est le premier point chaud partout —
//  boot 1,9 s, plan 1,6 s, cockpit 2,9 s de temps propre, plus 248 ms de
//  RegExp \s+ ; `namensSchluessel` (format.js:103, via `clean`) 87 à 211 ms. Les mêmes
//  noms repassent des millions de fois (cellules du plan × personnes).
//   ① même résultat que l'écriture d'avant, sur des bords (espaces Unicode,
//     tabulations, vide, nombres, null, longues chaînes) ;
//   ② la deuxième fois, aucune expression régulière ne tourne (ROUGE SANS LE
//     CORRECTIF : `replace` est rappelé) ;
//   ③ la mémoire est bornée : au-delà de son plafond elle repart à vide, et
//     les longues chaînes n'y entrent pas.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { clean, namensSchluessel, gleicherName } from "../format.js";

const vorher = (x) => String(x ?? "").replace(/\s+/g, " ").trim();
const FAELLE = ["", " ", "Anna", "  Anna  Muster ", "Anna\tMuster\n", " Bert Beispiel　", "a  b   c",
  "x".repeat(300) + "  y", 0, 12, null, undefined, true, "ÄÖÜ  ß", "Ü Ä"];

describe("R3.3 P5b · clean gepuffert", () => {
  it("① même résultat qu'avant, deux fois de suite", () => {
    for (const f of FAELLE) {
      expect(clean(f), JSON.stringify(f)).toBe(vorher(f));
      expect(clean(f), JSON.stringify(f)).toBe(vorher(f));
      expect(namensSchluessel(f), JSON.stringify(f)).toBe(vorher(f).toLowerCase());
    }
    expect(gleicherName(" Anna  MUSTER", "anna muster")).toBe(true);
  });

  it("② la deuxième fois, pas de regex", () => {
    const name = "Carla  Probe-" + Math.random().toString(36).slice(2);
    clean(name);
    namensSchluessel(name);
    const spion = vi.spyOn(String.prototype, "replace");
    try {
      for (let i = 0; i < 1000; i++) { clean(name); namensSchluessel(name); }
      expect(spion).not.toHaveBeenCalled();
    } finally { spion.mockRestore(); }
  });

  it("③ bornée : au-delà du plafond elle repart à vide ; les longues chaînes n'entrent pas", () => {
    for (let i = 0; i < 60000; i++) expect(clean(" n" + i + " ")).toBe("n" + i);
    const lang = "y".repeat(400) + "  z";
    const spion = vi.spyOn(String.prototype, "replace");
    try {
      clean(lang); clean(lang);
      expect(spion).toHaveBeenCalledTimes(2);
    } finally { spion.mockRestore(); }
  });
});
