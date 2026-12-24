// 24.12.2026 (ABNAHME-2) : nach einem Nachtrag sagen « Brutto » und « Auszahlung » dasselbe, solange es dieselbe Summe ist. Beträge erfunden.
import { expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { nachtragGleichtAus } from "../../lohn/lohnAusgleich.js";

const zu = { status: "geschlossen", schnappschuss: { nachtragZaehlt: true, lohn: {} } };
it("dieselbe Summe : der Folgemonat gleicht beide aus", () => {
  expect(nachtragGleichtAus(zu, { differenz: -36, auszahlungDifferenz: -36 })).toBe(true);
  expect(nachtragGleichtAus(zu, { differenz: 64.88, auszahlungDifferenz: 64.88 })).toBe(true);
});
it("auch ein Abzug geändert, oder kein Nachtrag : bitte erklären", () => {
  expect(nachtragGleichtAus(zu, { differenz: -36, auszahlungDifferenz: -86 })).toBe(false);
  expect(nachtragGleichtAus(zu, { differenz: null, auszahlungDifferenz: -50 })).toBe(false);
  expect(nachtragGleichtAus({ ...zu, schnappschuss: { lohn: {} } }, { differenz: -36, auszahlungDifferenz: -36 })).toBe(false);
  expect(nachtragGleichtAus({ ...zu, wiedergeoeffnetAm: "2026-12-20T10:00:00Z" }, { differenz: -36, auszahlungDifferenz: -36 })).toBe(false);
});
it("der Schirm fragt für beide Zeilen", () => {
  const jsx = readFileSync(new URL("../components/MonatsAbschluss.jsx", import.meta.url), "utf8");
  expect(jsx).toContain('tt(nurNachtrag(ab) ? "Der Folgemonat gleicht den Unterschied aus."');
  expect(jsx).toContain('nachtragGleichtAus(ab, abweichung) ? tt("Der Folgemonat gleicht den Unterschied aus.")');
});
