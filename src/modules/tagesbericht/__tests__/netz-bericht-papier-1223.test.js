// S1 · 23.12.2026 — « Drucken » des Simulationsberichts : keine leeren Seiten, Spaltentitel ganz, Tage ganz. Gesehen in Chromium : 5 Seiten, dann 2.
import { it, expect } from "vitest";
import { DRUCK_STIL } from "../netzBerichtDruck.js";

it("nur der Bericht nimmt Platz, der Rest der App ist weg und lässt keine leere Seite", () => {
  expect(DRUCK_STIL).toMatch(/@supports selector\(:has\(\*\)\)[\s\S]*display: none !important/);
  expect(DRUCK_STIL.startsWith("@media print {")).toBe(true);
  expect((DRUCK_STIL.match(/\{/g) || []).length).toBe((DRUCK_STIL.match(/\}/g) || []).length);
});
it("Spaltentitel stehen aufrecht und ganz, ein Tag bricht nicht um", () => {
  expect(DRUCK_STIL).toMatch(/thead th \{ writing-mode: vertical-rl; white-space: nowrap/);
  expect(DRUCK_STIL).toMatch(/tbody th \{ white-space: nowrap/);
});
