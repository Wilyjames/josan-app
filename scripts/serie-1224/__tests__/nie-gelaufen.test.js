// Le contrôle des séries : un fichier « passed » dont les essais n'ont pas tourné est nommé ; un essai sauté exprès ne l'est pas.
import { describe, it, expect } from "vitest";
import { pruefen } from "../nie-gelaufen.mjs";

const datei = (name, status, ...s) => ({ name, status, assertionResults: s.map((x) => ({ status: x })) });
const LOG = (z, rest = "") => `${rest}\n Test Files  ${z}\n      Tests  3 passed (3)\n`;

describe("nie-gelaufen", () => {
  it("nomme le fichier tombé, noté « passed », et le processus dans le journal", () => {
    const r = pruefen({ testResults: [datei("a", "passed", "pending", "pending"), datei("b", "passed", "passed")] },
      LOG("1 passed (2)", "⎯ Unhandled Errors ⎯\nError: Worker exited unexpectedly"));
    expect(r.nie.map((x) => x.datei)).toEqual(["a"]);
    expect(r.warnung).toHaveLength(2);
    expect(r.gelaufen).toBe(1);
  });
  it("une partie seulement jouée, ou aucun essai, se dit aussi", () => {
    expect(pruefen({ testResults: [datei("a", "passed", "passed", "pending"), datei("b", "passed")] }).nie.map((x) => x.datei)).toEqual(["a", "b"]);
  });
  it("skip et todo sont à part ; un rouge déjà dit n'est pas répété ; un journal entier ne dit rien", () => {
    const r = pruefen({ testResults: [datei("a", "passed", "skipped", "todo"), datei("b", "failed"), datei("c", "failed", "failed")] }, LOG("2 failed | 1 skipped (3)"));
    expect(r).toMatchObject({ nie: [], gesprungen: ["a"], warnung: [] });
  });
  it("un journal sans fin : la course ne s'est pas terminée", () => {
    expect(pruefen({ testResults: [] }, "RUN v4").warnung[0]).toMatch(/pas terminée/);
    expect(pruefen({ testResults: [] }, "JSON report written to t1.json").warnung).toEqual([]);
  });
});
