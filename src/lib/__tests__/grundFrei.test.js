// K7 24.12.2026 : le motif d'un réglage est facultatif ; le journal garde une phrase que le serveur accepte (3 à 300 signes).
import { it, expect } from "vitest";
import { grundFrei, grundSatz } from "../grundFrei.js";
it("vide : permis, et le journal dit « Ohne Grund » ; un mot court est gardé ; au-delà de 300 signes : refusé", () => {
  for (const g of ["", "  ", null, undefined]) { expect(grundFrei(g)).toBe(true); expect(grundSatz(g)).toBe("Ohne Grund"); }
  expect(grundSatz("ok")).toBe("Grund: ok"); expect(grundSatz("  Weniger Glocken ")).toBe("Weniger Glocken");
  expect(grundFrei("x".repeat(300))).toBe(true); expect(grundFrei("x".repeat(301))).toBe(false);
  for (const g of ["", "a", "ab", "abc"]) expect(grundSatz(g).length).toBeGreaterThanOrEqual(3);
});
