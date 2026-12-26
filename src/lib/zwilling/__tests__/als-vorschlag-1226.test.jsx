// 26.12.2026 · CSS-BUERO — avant le Ja, une proposition se dit « könnte / würde », jamais comme déjà faite ; l'étiquette est partout la même.
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import VorschlagMarke from "../../../modules/gemeinsam/VorschlagMarke1226.jsx";
import { alsVorschlag } from "../alsVorschlag1226.js";

describe("alsVorschlag", () => {
  it.each([
    ["1 Person springt ein, 2 Fahrzeuge wechseln (in 3 Schichten)", "1 Person könnte einspringen, 2 Fahrzeuge würden wechseln (in 3 Schichten)"],
    ["springt ein als Helfer", "könnte als Helfer einspringen"], ["fährt XX-UE 101", "könnte XX-UE 101 fahren"],
    ["Ida Beispiel springt ein · Halle, 07–15 Uhr", "Ida Beispiel könnte einspringen · Halle, 07–15 Uhr"],
    ["Ida und Bo springen ein, Kombi 3 kommt dazu", "Ida und Bo könnten einspringen, Kombi 3 käme dazu"],
    ["Ida übernimmt Di 29.12., Musterbau, von Falk.", "Ida könnte Di 29.12., Musterbau, von Falk übernehmen."],
    ["fährt bei Falk Muster mit", "könnte bei Falk Muster mitfahren"],
    ["Ida kommt in den Wochenplan und bekommt den Plan. Eine Schicht bleibt noch offen.", "Ida käme in den Wochenplan und bekäme den Plan. Eine Schicht bliebe noch offen."],
    ["Beste Lösung: 1 Person springt ein. Danach ist alles besetzt.", "Beste Lösung: 1 Person könnte einspringen. Danach wäre alles besetzt."],
    ["Übernimmt die Schicht (8 Std.) · keine andere Schicht wird verschoben · Woche danach 16 Std. in 2 Einsätzen", "Würde die Schicht übernehmen (8 Std.) · keine andere Schicht würde verschoben · Woche danach 16 Std. in 2 Einsätzen"], ["2 Personen übernehmen die Schicht", "2 Personen könnten die Schicht übernehmen"],
    ["Bett suchen", "Bett suchen"], [null, ""],
  ])("%s", (von, zu) => { expect(alsVorschlag(von)).toBe(zu); expect(alsVorschlag(zu)).toBe(zu); });
  it("l'étiquette : « Vorschlag », la condition s'il y en a une, et ce qui n'est pas fait", () => {
    const t = (p) => renderToStaticMarkup(<VorschlagMarke {...p} />).replace(/<[^>]+>/g, "|").replace(/\|+/g, "|");
    expect(t({})).toBe("|Vorschlag|Im Plan ist noch nichts geändert.|"); expect(t({ falls: "falls die Zusage ausbleibt" })).toBe("|Vorschlag|Falls die Zusage ausbleibt. Im Plan ist noch nichts geändert.|");
  });
});
