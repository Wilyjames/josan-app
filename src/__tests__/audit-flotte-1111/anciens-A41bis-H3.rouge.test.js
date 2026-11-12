// AUDIT-1111 Flotte — anciens constats ENCORE PRÉSENTS sur 32i : A#41-bis (voisin de BUGS-947 L16 A#41, App.jsx:12471, porteur A.chef-uniques) et REVUE-1111 H3 (rechteKatalog.js:105, porteur A.chef-lib).
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { SONDERRECHTE } from "../../lib/rechteKatalog.js";
const APP = fs.readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");

describe("A#41-bis — Verbrauch Bus se vide comme ses deux voisins", () => {
  it("pas de repli `||12` dans le onChange", () => {
    expect(APP).not.toContain("verbrauchBus:+e.target.value||12");
  });
});

describe("REVUE-1111 H3 — le défaut du catalogue suit la migration 20261111308000", () => {
  it("sonder.fuehrerschein_pflegen : la Geschäftsführung (chefin) est dans le standard", () => {
    const e = SONDERRECHTE.find((x) => x.recht === "sonder.fuehrerschein_pflegen");
    expect(e.standard).toContain("chefin");
  });
});
