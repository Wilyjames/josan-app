// HOTFIX 11.11 (ordre du propriétaire) : au téléphone, l'écran Heute montre « Alles zur Schicht »
// puis « Diese Woche » en 2e et 3e place, AVANT « noch offen » (aufgaben) et la suite.
// « unterwegs » (en route) et « weitere » (autres Schichten du jour) ne paraissent que s il y a lieu.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
const src = fs.readFileSync("src/modules/ma-design/MaHeute.jsx", "utf8");
const telefon = (src.match(/\) : \(<>(\{[a-zA-Z]+\}(?:\{[a-zA-Z]+\})*)<\/>\)\}/) || [])[1] || "";
const ordre = telefon.match(/\{([a-zA-Z]+)\}/g).map((x) => x.slice(1, -1));
describe("HOTFIX Heute — ordre au téléphone", () => {
  it("held, (unterwegs), alles, woche viennent avant aufgaben (noch offen)", () => {
    const sans = ordre.filter((k) => k !== "unterwegs");
    expect(sans.filter((k) => k !== "weitere").slice(0, 3)).toEqual(["held", "alles", "woche"]);
    expect(ordre.indexOf("woche")).toBeLessThan(ordre.indexOf("aufgaben"));
    expect(ordre.indexOf("alles")).toBeLessThan(ordre.indexOf("aushaenge"));
  });
  it("aucune carte perdue", () => {
    expect([...ordre].sort()).toEqual(["aufgaben", "aushaenge", "alles", "held", "josan", "lageKarte", "leise", "unterwegs", "weitere", "woche", "zu"].sort());
  });
});
