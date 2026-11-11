// u-app3 · audit M2.audit-flotte (anciens-A41bis-H3.rouge.test.js, m2/audit-flotte-1111), part App.jsx : A#41-bis —
// le champ « Verbrauch Bus l/100 km » ne se vidait pas (repli `||12` dans le onChange), à la différence de ses deux voisins.
// Repris mot pour mot de la 1re partie du banc M2 (la 2e, H3, est dans le catalogue des droits : son porteur).
// Rouge sur la prod ba579f7185, vert sur a/u-app3-d-1111.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
const APP = fs.readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");

describe("A#41-bis — Verbrauch Bus se vide comme ses deux voisins", () => {
  it("pas de repli `||12` dans le onChange", () => {
    expect(APP).not.toContain("verbrauchBus:+e.target.value||12");
  });
  it("vider le champ écrit une valeur vide, comme « Verbrauch »", () => {
    expect(APP).toContain('verbrauchBus:e.target.value===""?"":+e.target.value');
  });
});
