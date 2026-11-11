// Repris du parcours 081 (P081-2), vert depuis rev-lib 11.11. Avant : ROUGE : « Frage an Josan » (Wochenplan) lit « Wer arbeitet am 31.02.? »
// comme une date valable et répond « Welches Jahr? » — aucune année ne rend le
// 31 février possible ; avec l'année (« 31.02.2026 ») la même question est
// rejetée (« An welchem Tag? »). Deux réponses pour la même faute de saisie.
// À verdir par la correction dans src/lib/assistent/lesehilfe.js:117-119
// (`gueltigerTag` accepte tout jour 1..31 quand l'année manque).
//
// Parcours 081 (Material / Lager · Plan), 11.11.2026 — vu dans l'app construite
// (bureau 1366×768, monde de banc local). Banc de comportement sur la vraie
// fonction `datumAus`, que l'assistant appelle pour chaque question.
import { describe, it, expect } from "vitest";
import { datumAus } from "../../lib/assistent/lesehilfe.js";

describe("Parcours 081 · une date qui n'existe dans aucune année n'est pas une date", () => {
  it("① 31.02 / 30.02 / 31.04 / 31.11 sans année → null (comme avec l'année)", () => {
    for (const q of ["Wer arbeitet am 31.02.?", "Wer arbeitet am 30.02.?", "Wer ist am 31.04. frei?", "Wer arbeitet am 31.11.?"])
      expect(datumAus(q), q).toBe(null);
    expect(datumAus("Wer arbeitet am 31.02.2026?")).toBe(null);
  });
  it("② témoin : les dates possibles restent lues, année absente = null", () => {
    expect(datumAus("Wer arbeitet am 29.02.?")).toMatchObject({ tag: 29, monat: 2, jahr: null });
    expect(datumAus("Wer arbeitet am 30.11.?")).toMatchObject({ tag: 30, monat: 11, jahr: null });
    expect(datumAus("Wer arbeitet am 31.12.?")).toMatchObject({ tag: 31, monat: 12, jahr: null });
  });
});
