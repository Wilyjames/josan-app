// 25.12.2026 (Ordre du Chef) : die Woche oben ändert jeden Reiter mit Datum ; ein Reiter ohne Datum sagt es in einer Zeile.
import { describe, it, expect } from "vitest"; import { readFileSync } from "node:fs"; import { renderToStaticMarkup } from "react-dom/server";
import KopfWocheMaterial from "../components/KopfWocheMaterial.jsx"; import { kwMontag, kwVon } from "../../gemeinsam/modulNavigation.js"; import { berlinTag, berlinTagPlus } from "../../../lib/dates.js";
const mo = kwMontag(kwVon(berlinTag(new Date()))), lies = (f) => readFileSync(`src/modules/material/components/${f}.jsx`, "utf8"), zeig = (seg, monday) => renderToStaticMarkup(<KopfWocheMaterial seg={seg} week={monday ? { tag: "x", monday } : null} />);
describe("Material · die Woche oben", () => {
  it("Reiter ohne Datum : eine Zeile bei einer anderen Woche, nichts in der laufenden", () => {
    for (const s of ["bestand", "lage", "abgleich", "artikel", "vorschlaege"]) { expect(zeig(s, berlinTagPlus(mo, -7)), s).toContain("material.woche-ohne-datum"); expect(zeig(s, mo), s).toBe(""); expect(zeig(s, null), s).toBe(""); }
    expect(zeig("verlauf", berlinTagPlus(mo, -7))).toBe("");
  });
  it("die Zahl der wartenden Rückgaben am Reiter und in der Leiste bleibt die ganze ; « nichts zu prüfen » nur, wenn wirklich nichts wartet", () => {
    const v = lies("MaterialVerfolgung"); expect(v).toContain('tt("Prüfung") + (alleP.length'); expect(v).toContain('{ seg: "pruefung", n: alleP.length }'); expect(v).toMatch(/alleP\.length \? <div className="hint"[^>]*>\{tt\(LEER_KW\)\}/);
    const m = lies("MaterialMiete"); expect(m).toContain("mieteKennzahlenVoll(liste, heute, leser)"); expect(m).toContain("const alarme = offene.filter");
  });
});
