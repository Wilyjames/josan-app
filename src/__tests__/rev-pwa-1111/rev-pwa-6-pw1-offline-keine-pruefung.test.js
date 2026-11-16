// ============================================================
//  11.11.2026 · REV-PWA 6 — PW1 (main.jsx:132). Hors ligne, la vérification
//  de version (toutes les 60 s et à chaque retour à l'écran) lançait
//  `reg.update()`, qui échouait et écrivait un avertissement console chaque
//  minute. On exécute la VRAIE ligne `pruefen` de main.jsx contre un
//  navigateur simulé : hors ligne, aucune requête, aucun avertissement ; en
//  ligne, la vérification part ; un échec en ligne se dit toujours.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import fs from "node:fs";

const zeile = fs.readFileSync("src/main.jsx", "utf8").split("\n").find((l) => /^\s*const pruefen = /.test(l));
const bauen = (onLine, update) => {
  const warn = vi.fn();
  const pruefen = new Function("navigator", "reg", "console", zeile + "\nreturn pruefen;")({ onLine }, { update }, { warn });
  return { pruefen, warn };
};

describe("REV-PWA 6 · PW1 : pas de vérification de version hors ligne", () => {
  it("hors ligne : ni requête ni avertissement", async () => {
    const update = vi.fn(() => Promise.reject(new TypeError("Failed to fetch")));
    const { pruefen, warn } = bauen(false, update);
    await pruefen(); await pruefen();
    expect(update).not.toHaveBeenCalled();
    expect(warn).not.toHaveBeenCalled();
  });
  it("en ligne : la vérification part ; un échec réel se dit", async () => {
    const update = vi.fn(() => Promise.reject(new TypeError("500")));
    const { pruefen, warn } = bauen(true, update);
    await pruefen();
    expect(update).toHaveBeenCalledTimes(1);
    expect(warn).toHaveBeenCalledTimes(1);
  });
  it("navigateur sans onLine (undefined) : la vérification part", async () => {
    const update = vi.fn(() => Promise.resolve());
    await bauen(undefined, update).pruefen();
    expect(update).toHaveBeenCalledTimes(1);
  });
});
