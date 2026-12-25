// Der Reiter « Smart » und « Noch 2, dann ist deine Woche fertig » sagen dieselbe Zahl (im Lohn gesehen : 1 am Reiter, 2 in der Liste).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { wegZahlAus } from "../daten/wegZahl.js";

const lies = (f) => readFileSync(`src/modules/wilyPlattform1224/${f}`, "utf8");
describe("eine Zahl für Smart", () => {
  it("die der Liste ; nichts offen, noch nicht gezählt, andere Person oder « Heute » hat sich geändert : keine Zahl", () => {
    const x = { profil: "lohn", heute: 5, n: 2 }; expect(wegZahlAus(x, "lohn", 5)).toBe(2);
    expect(wegZahlAus(x, "chefin", 5)).toBeNull(); expect(wegZahlAus(x, "lohn", 4)).toBeNull(); expect(wegZahlAus({ ...x, n: 0 }, "lohn", 5)).toBeNull(); expect(wegZahlAus({ ...x, n: null }, "lohn", 5)).toBeNull(); expect(wegZahlAus(null, "lohn", 5)).toBeNull();
  });
  it("die Liste legt genau das `n` ihres Titels ab ; ohne den Schlüssel bleibt der Reiter wie gestern", () => {
    expect(lies("WegZurNull.jsx")).toContain("zahl = woche.zaehlt ? n : null"); expect(lies("daten/index.js")).toContain("smart = dossierAn() ? weg : vorschlaege");
  });
});
