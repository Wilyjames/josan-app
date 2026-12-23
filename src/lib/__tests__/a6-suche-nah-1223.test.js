// A6 · 23.12.2026 — la loupe et la faute de frappe (clé suche:tippfehler_1223). Données inventées.
import { describe, it, expect } from "vitest";
import { sucheAlles } from "../globalSuche.js";
import { sucheNah as nah, abstand, tippfehlerAn } from "../sucheNah.js";
const sucheNah = (q, w) => nah(q, w, (wort) => sucheAlles(wort, w));

const Q = { allow: ["plan"], sd: { mitarbeiter: [{ id: "m1", name: "Anna Mustermann", funktion: "SAS", tel: "0100 200300" }, { id: "m2", name: "Bertil Beispiel" }] },
  weeks: [{ tag: "KW 01", blocks: [{ titles: ["Musterstadt Gleis"], addr: "Weg 1", days: [{ anr: "A-12345" }] }] }], material: { inventar: [], bewegungen: [] } };
const titel = (r) => r && r.treffer.map((t) => t.titel);

describe("Lupe: ein Tippfehler", () => {
  it("die strenge Suche findet nichts, die nahe findet die Person und die Baustelle", () => {
    for (const w of ["Mustermnn", "Mustemrann", "Musstermann", "Mustermahn"]) { expect(sucheAlles(w, Q)).toEqual([]); expect(titel(sucheNah(w, Q))).toEqual(["Anna Mustermann"]); }
    expect(titel(sucheNah("Musterstdt", Q))).toEqual(["Musterstadt Gleis"]);
  });
  it("Name in anderer Reihenfolge", () => { expect(sucheAlles("Mustermann Anna", Q)).toEqual([]); expect(titel(sucheNah("Mustermann Anna", Q))).toEqual(["Anna Mustermann"]); });
  it("nichts Erfundenes: Fremdes, Kurzes und Nummern bleiben ohne Treffer", () => {
    for (const w of ["Quarzuhr", "Ana", "A-12346", "0100200301", ""]) expect(sucheNah(w, Q)).toBe(null);
  });
  it("kein Recht mehr: dieselben Treffer wie mit dem richtigen Wort, ohne Ansicht bleibt es gesperrt", () => {
    const zu = { ...Q, allow: [] }; expect(sucheNah("Mustermnn", zu).treffer).toEqual(sucheAlles("Mustermann", zu)); expect(sucheNah("Mustermnn", zu).treffer[0].view).toBe(null);
  });
  it("ohne Eintrag ist der Schalter aus", () => { expect(tippfehlerAn()).toBe(false); expect(abstand("abcd", "abdc")).toBe(1); });
  it("schnell genug beim Tippen: 300 Personen, 400 Baustellen", () => {
    const B = "bcdfghklmnprst", V = "aeiou", w = (i) => Array.from({ length: 5 }, (_, k) => B[(i * (k + 3) + k * 5) % 14] + V[(i + k * i) % 5]).join("");
    const gross = { ...Q, sd: { mitarbeiter: Array.from({ length: 300 }, (_, i) => ({ id: "x" + i, name: `${w(i)} ${w(i + 999)}` })) }, weeks: [{ tag: "KW 01", blocks: Array.from({ length: 400 }, (_, i) => ({ titles: [w(i * 7 + 13)], days: [] })) }] };
    const t = performance.now(); for (let i = 0; i < 10; i++) sucheNah("zzzzzzzzzz", gross); expect((performance.now() - t) / 10).toBeLessThan(50);
  });
});
