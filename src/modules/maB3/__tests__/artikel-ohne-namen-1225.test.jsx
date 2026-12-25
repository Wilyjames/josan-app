// Z3 · 25.12.2026 — eine Zeile, deren Artikel fehlt oder keinen Namen hat, sagt « Artikel ohne Namen », nie « undefined » (gefunden von alle-schirme.mjs --tief, App des Mitarbeiters › Material).
import { describe, expect, it } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { artikelNameOder, mengeOder } from "../../material/materialName.js";
import MaterialBlattPr from "../MaterialBlattPr.jsx"; import MaterialBlattBs from "../MaterialBlattBs.jsx";

describe("artikelNameOder", () => {
  it("der Name ; sonst die Kennung ; sonst das Wort", () => {
    expect(artikelNameOder({ name: "Leitkegel" }, "a1")).toBe("Leitkegel");
    expect(artikelNameOder(null, "a1")).toBe("a1"); expect(artikelNameOder({ name: " " }, "a1")).toBe("a1");
    for (const id of [undefined, null, "", "undefined", "null"]) { expect(artikelNameOder(null, id)).toBe("Artikel ohne Namen"); expect(artikelNameOder({}, id)).toBe("Artikel ohne Namen"); }
  });
  it("die Menge : mit Einheit ; ohne Zahl das Wort, nie 0", () => {
    expect(mengeOder(10)).toBe("10 Stück"); expect(mengeOder(2.5, "m")).toBe("2.5 m"); expect(mengeOder(0, "m")).toBe("0 m");
    for (const x of [undefined, null, "", "kaputt", NaN]) expect(mengeOder(x, "m")).toBe("Menge fehlt");
  });
  it("das Blatt der Rückgaben zeigt nie « undefined » für den Artikel", () => {
    const html = renderToStaticMarkup(h(MaterialBlattPr, { offen: [{ id: "r1", menge: 10, baustelle: "Musterstadt", ts: "2026-12-23T05:50:00Z" }], entschieden: [], artikelVon: () => null }));
    expect(html).toContain("Artikel ohne Namen · 10 Stück"); expect(html).not.toContain("undefined");
  });
  it("das Blatt der Baustellen : ohne Kennung « ohne Nummer », mit Kennung dieselbe Zeile wie vorher", () => {
    const html = (x) => renderToStaticMarkup(h(MaterialBlattBs, { mein: [{ name: "Artikel ohne Namen", baustelle: "Musterstadt", menge: 10, seit: "2026-12-23T05:50:00Z", ...x }], artikelVon: () => null }));
    expect(html({ artikelId: "undefined" })).toMatch(/ohne Nummer · seit 23\.12\./); expect(html({ artikelId: "undefined" })).not.toContain(">undefined");
    expect(html({ artikelId: "a1" })).toMatch(/>a1 · seit 23\.12\./);
  });
});
