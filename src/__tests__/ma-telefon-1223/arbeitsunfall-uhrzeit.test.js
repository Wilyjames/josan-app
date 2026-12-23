// MA-TELEFON 23.12.2026 — « Arbeitsunfall melden » : Datum und Uhrzeit tragen dieselbe Klasse (mx-c2-dat). Jede Regel, die den
// nativen Text des Datums unter dem Anzeigetext verbirgt, gilt auch für die Uhrzeit : sonst steht die Uhrzeit doppelt im Feld.
import { describe, it, expect } from "vitest";
import fs from "node:fs";

const regeln = fs.readFileSync("src/modules/ma-einreichen/ma-c2-host.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "").split("}").map((r) => r.split("{")[0]).filter((s) => s.includes(".mx-c2-dat"));

describe("Arbeitsunfall melden — die Uhrzeit folgt den Regeln des Datums", () => {
  it("jede Regel für das Datum nennt auch die Uhrzeit", () => {
    const datum = regeln.filter((s) => /type=date|datum-anzeige/.test(s));
    expect(datum.length).toBe(5);
    for (const s of datum) expect(s).toMatch(/type=time|zeit-anzeige/);
  });
  it("das Feld « Wann ist es passiert? » trägt diese Klasse", () => {
    expect(fs.readFileSync("src/modules/arbeitsunfall/components/ArbeitsunfallMelden.jsx", "utf8")).toMatch(/<DatumZeitFeld feldKlasse="mx-c2-dat" id="au-am"/);
  });
});
