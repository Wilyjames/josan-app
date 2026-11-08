// R3.3 · Koordination — Ziele hors de la période courante.
// Un Tagesziel posé pour demain, ou une Rückmeldung (`gemeldet`) d'hier,
// disparaissaient des deux écrans : la liste restait vide alors que le Ziel
// existait, et le poseur ne pouvait plus le prüfen.
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import * as logic from "../logic.js";
import { MeineZieleTafel } from "../components/MeineZiele.jsx";

// Mardi 27.10.2026, 10:00 à Berlin.
const ANKER = "2026-10-27T09:00:00.000Z";
const ZIELE = [
  { id: "heute", periode: "tag", datum: "2026-10-27", titel: "Heute", rolle: "lohn", status: "offen" },
  { id: "morgen", periode: "tag", datum: "2026-10-28", titel: "Morgen geplant", rolle: "lohn", status: "offen" },
  { id: "gestern-gemeldet", periode: "tag", datum: "2026-10-26", titel: "Gestern gemeldet", rolle: "lohn", status: "gemeldet" },
  { id: "gestern-zurueck", periode: "tag", datum: "2026-10-26", titel: "Gestern zurueck", rolle: "lohn", status: "unzureichend", nachbesserung: "Belege" },
  { id: "gestern-erreicht", periode: "tag", datum: "2026-10-26", titel: "Gestern erreicht", rolle: "lohn", status: "erreicht" },
  { id: "woche", periode: "woche", datum: "2026-10-26", titel: "Diese Woche", rolle: "lohn", status: "offen" },
  { id: "vorwoche", periode: "woche", datum: "2026-10-19", titel: "Vorwoche gemeldet", rolle: "lohn", status: "gemeldet" },
  { id: "fremd", periode: "tag", datum: "2026-10-28", titel: "Fremde Abteilung", rolle: "material", status: "offen" },
];

describe("R3.3 — offene Ziele ausserhalb der aktuellen Periode bleiben sichtbar", () => {
  it("die Logik liefert genau die offenen Ziele, die die Periodenblöcke nicht zeigen", () => {
    expect(typeof logic.zieleAusserhalbDerPeriode).toBe("function");
    const ids = logic.zieleAusserhalbDerPeriode(ZIELE, ANKER).map((z) => z.id);
    expect(ids.sort()).toEqual(["fremd", "gestern-gemeldet", "gestern-zurueck", "morgen", "vorwoche"].sort());
    // Kein Ziel erscheint doppelt (weder im Tages- noch im Wochenblock).
    const inPerioden = [...logic.zieleDerPeriode(ZIELE, "tag", ANKER),
      ...logic.zieleDerPeriode(ZIELE, "woche", ANKER)].map((z) => z.id);
    for (const id of ids) expect(inPerioden).not.toContain(id);
  });

  it("die Abteilung sieht ihr Ziel für morgen und kann ein zurückgegebenes Ziel von gestern erneut melden", () => {
    const html = renderToStaticMarkup(createElement(MeineZieleTafel,
      { drole: "lohn", ziele: ZIELE, anker: ANKER, melden: () => {} }));
    expect(html).toContain("Morgen geplant");
    expect(html).toContain("Gestern zurueck");
    expect(html).toContain("Vorwoche gemeldet");
    expect(html).not.toContain("Fremde Abteilung");
    expect(html).not.toContain("Gestern erreicht");
  });

  it("der Teamleiter-Tab zeigt den Block mit den weiteren offenen Zielen", () => {
    const src = readFileSync(path.join(process.cwd(),
      "src/modules/koordination/components/TeamleiterBereich.jsx"), "utf8");
    const tab = src.slice(src.indexOf("function ZieleTab("), src.indexOf("function OrganisationRuecknahme("));
    expect(tab).toMatch(/zieleAusserhalbDerPeriode\(ko\.ziele/);
    expect(tab).toMatch(/ziele=\{weitereZiele\}/);
  });
});
