// A4 24.12 (Chef : « tu me les remets ») : au téléphone, « Auto · Kraftstoff » de la Wochen-Tabelle est ouvert, comme le 22.12. ; son tableau a déjà sa boîte.
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
it("der Abschnitt 04 ist am Telefon offen", () => {
  expect(readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8")).toMatch(/<SecZu n="04" t="AUTO · KRAFTSTOFF" falte=\{false\}\n/);
});
