// R3.3 · LN-Klärung — « 📎 Datei anhängen » aus dem Datencenter hängte keine
// Datei an : die Zeile trägt dateiId/name, die Klärung las fileId/fname.
import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { anhangAusDatencenter } from "../klaerung.js";

const zeile = (id, name) => ({ id: "dc-" + id, dateiId: id, name, kategorie: "leistungsnachweis" });

it("übernimmt die Datei der Datencenter-Zeile, und eine zweite Wahl kommt dazu", () => {
  let v = anhangAusDatencenter([], zeile("f-1", "LN KW42.pdf"));
  expect(v).toEqual([{ fileId: "f-1", fname: "LN KW42.pdf" }]);
  v = anhangAusDatencenter(v, zeile("f-2", "Stundenzettel.pdf"));
  expect(v.map((x) => x.fileId)).toEqual(["f-1", "f-2"]);
  expect(anhangAusDatencenter(v, zeile("f-1", "LN KW42.pdf"))).toBe(v);
  expect(anhangAusDatencenter(v, { name: "ohne Datei" })).toBe(v);
});

it("die LN-Management-Ansicht nimmt genau diese Übernahme", () => {
  const src = readFileSync(new URL("../components/LnManagementView.jsx", import.meta.url), "utf8");
  expect(src).toMatch(/setKlaerDateien\(\(v\) => anhangAusDatencenter\(v, dok\)\)/);
});
