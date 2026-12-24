// 24.12.2026 (ordre du Chef : remettre les écrans) — « Fehlend » › « Kommen noch » : ouvert, comme avant le 23.12. ; il se replie encore d'un clic.
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { Aufklapp } from "../components/LnStrukturSicht.jsx";

describe("Kommen noch", () => {
  it("l'encart demandé ouvert montre son contenu sans clic ; sans `start`, il reste replié", () => {
    const h = (start) => renderToStaticMarkup(createElement(Aufklapp, { titel: "T", anker: "a", start, n: 2 }, () => createElement("p", null, "Inhalt")));
    expect(h(true)).toMatch(/<details[^>]* open/); expect(h(true)).toContain("Inhalt"); expect(h(false)).not.toContain("Inhalt");
  });
  it("« Kommen noch » est demandé ouvert", () => {
    const t = readFileSync(new URL("../components/LnStrukturSicht.jsx", import.meta.url), "utf8");
    expect(t).toMatch(/titel="Kommen noch: die Schicht ist nicht beendet" anker="ln\.struktur\.kommt" start /);
  });
});
