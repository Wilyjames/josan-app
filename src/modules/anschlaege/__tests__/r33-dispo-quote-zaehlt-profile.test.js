// R3.3 · Schwarzes Brett — die Quote « x/y Disposition » zählte jede
// Signatur-Clé (Personen) gegen die Zahl der angesprochenen ROLLEN : zwei
// Geschäftsführer auf einem Aushang « an chefin » ergaben « 2/1 ».
import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { dispoGelesenAnzahl, lesungenBilanz, anschlagEmpfaenger } from "../logic.js";

const BUERO = {
  "anna@josan.de": { email: "anna@josan.de", drole: "chefin", name: "Anna Roth" },
  "bert@josan.de": { email: "bert@josan.de", drole: "chefin", name: "Bert Lang" },
};
const Q = { mitarbeiter: [], droles: ["chefin", "lohn"], dispoProfile: BUERO, istSakra: () => false };
const a = { id: "a1", titel: "x", zielgruppe: ["chefin"], gueltigBis: null };
const les = { a1: { "d:anna": "2026-10-01T10:00:00Z", "d:bert": "2026-10-01T11:00:00Z" } };

it("zwei Personen derselben Rolle machen 1/1, nie 2/1", () => {
  const gesamtDispo = anschlagEmpfaenger(a, Q).filter((x) => x.startsWith("dispo:")).length;
  expect(gesamtDispo).toBe(1);
  expect(lesungenBilanz(les, "a1", 0, a).dispo, "der alte Zähler").toBe(2);
  expect(dispoGelesenAnzahl(a, les, Q)).toBe(1);
  expect(dispoGelesenAnzahl(a, {}, Q)).toBe(0);
});

it("das Brett zeigt den neuen Zähler", () => {
  const src = readFileSync(new URL("../components/SchwarzesBrett.jsx", import.meta.url), "utf8");
  expect(src).toMatch(/\$\{an\.dispoGelesen \? an\.dispoGelesen\(a\.id\) : b\.dispo\}\/\$\{gesamtDispo\}/);
  const hook = readFileSync(new URL("../hooks.js", import.meta.url), "utf8");
  expect(hook).toMatch(/dispoGelesen: \(id\) => \{[\s\S]{0,200}dispoGelesenAnzahl\(a, lesungen, Q \|\| \{\}\)/);
});
