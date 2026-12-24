// Z2 24.12 (Chef : « tu me les remets ») : au téléphone, « Material im Einsatz » de la Wochenbilanz est ouvert, comme le 22.12.
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
it("der Abschnitt 06 der Wochenbilanz ist am Telefon offen", () => {
  expect(readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8")).toContain('<SecZu n="06" t="MATERIAL IM EINSATZ" falte={false}>');
});
