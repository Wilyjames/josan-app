// A4 · 23.12.2026 — « Szenario … übernehmen » ne s'offre plus à qui le serveur refuse (Fahrgemeinschaft, Einsatzleiter) ; le droit ne change pas.
import { describe, it, expect } from "vitest";
import { uebernehmenDarf } from "../q6/fgUebernehmen.js";
import { readFileSync } from "node:fs";
const P = (d) => ({ lesen: async () => d });
describe("Szenario übernehmen, le droit d'abord", () => {
  it("le serveur dit oui, non, ou refuse la lecture", async () => {
    expect(await uebernehmenDarf(P({ darf_regeln: true }))).toBe(true);
    expect(await uebernehmenDarf(P({ darf_regeln: false }))).toBe(false);
    expect(await uebernehmenDarf(P({ fehler: true, code: "42501" }))).toBe(false);
  });
  it("une panne n'est pas un refus : le bouton reste, le serveur juge au clic", async () => {
    expect(await uebernehmenDarf(P({ fehler: true, code: "" }))).toBe(true); expect(await uebernehmenDarf({})).toBe(true);
  });
  it("l'écran : refusé = rien ; pas encore su = grisé", () => {
    const t = readFileSync(new URL("../q6/FgSzenarioUebernehmen.jsx", import.meta.url), "utf8");
    expect(t).toContain("if (darf === false || !q6An()"); expect(t).toContain("disabled={laeuft || darf === null}");
  });
});
