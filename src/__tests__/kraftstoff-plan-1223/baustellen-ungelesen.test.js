// Z3 · 23.12.2026 — Kraftstoff › Adressen : ist der Plan nicht gelesen, heißt es nicht « Noch keine Baustellen — zuerst einen Einsatzplan importieren. ». Die VRAIE Zeile aus App.jsx.
import { afterEach, expect, it } from "vitest";
import fs from "node:fs";
import { keineWocheText, planWochenFehlen, wocheUngelesenMelden, _planUngelesenVergessen } from "../../lib/planUngelesen.js";

const APP = fs.readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8"), ZEILE = /tt\((planWochenFehlen\(data\.weeks\)\?keineWocheText\(\):"Noch keine Baustellen[^"]*")\)/.exec(APP)[1];
const satz = (weeks) => new Function("planWochenFehlen", "keineWocheText", "data", `return ${ZEILE};`)(planWochenFehlen, keineWocheText, { weeks });
afterEach(() => _planUngelesenVergessen());
it("gelesen und leer : der Satz von gestern ; nicht gelesen : das steht da", () => {
  expect(satz([])).toBe("Noch keine Baustellen — zuerst einen Einsatzplan importieren.");
  wocheUngelesenMelden("21.12-27.12.26"); expect(satz([])).toBe("Der Wochenplan ist gerade nicht geladen.");
});
