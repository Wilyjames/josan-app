// R3.3 · Koordinator-Entscheid — ein neuer Aushang mit « Gültig bis » in der
// Vergangenheit wurde veröffentlicht, an alle geglockt und war sofort
// unsichtbar. Beim ANLEGEN : Warnung + Bestätigung ; beim Bearbeiten wie bisher.
import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { gueltigBisVorbei } from "../logic.js";

it("vorbei ist nur ein Datum vor heute, heute selbst gilt noch", () => {
  const heute = new Date(2026, 9, 27, 10, 0);
  expect(gueltigBisVorbei("2026-10-26", heute)).toBe(true);
  expect(gueltigBisVorbei("26.10.2026", heute)).toBe(true);
  expect(gueltigBisVorbei("2026-10-27", heute)).toBe(false);
  expect(gueltigBisVorbei("", heute)).toBe(false);
  expect(gueltigBisVorbei(null, heute)).toBe(false);
});

it("Anlegen fragt vor dem Schreiben, Bearbeiten nicht", () => {
  const src = readFileSync(new URL("../components/SchwarzesBrett.jsx", import.meta.url), "utf8");
  const anlegen = src.slice(src.indexOf("const erstellen = async () => {"), src.indexOf("await an.erstellen("));
  expect(anlegen).toMatch(/if \(gueltigBisVorbei\(gueltigBis\) && !await frage\(/);
  const aendern = src.slice(src.indexOf("an.aendern("));
  expect(src.match(/gueltigBisVorbei\(/g) || []).toHaveLength(1);
  expect(aendern).not.toMatch(/gueltigBisVorbei/);
});
