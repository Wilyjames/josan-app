// wortGrenze.js rend ce que rendait le lookbehind négatif : mêmes places, mêmes textes, mêmes groupes (le lookbehind n'est permis qu'ici, dans un banc).
import { describe, it, expect } from "vitest";
import { mitGrenze } from "../../lib/wortGrenze.js";

const FAELLE = [
  ["(?:(?:um|à|a|ora)\\s+)?(\\d{1,2})(?:\\s*(?:[:.]|h|uhr)\\s*([0-5]\\d))?\\s*(uhr|h)?(?![\\p{L}\\d])", "iu", "\\p{L}\\d"],
  ["[A-ZÄÖÜ]{1,3}-[A-Z]{1,2}\\s?\\d{1,4}[EH]?(?!\\d)", "u", "\\p{L}\\d"],
  ["[A-ZÄÖÜ]{1,3}-[A-Z]{1,2}\\s?\\d{1,4}[EH]?(?!\\d)", "iu", "\\p{L}\\d"],
  ["(?:am|le|w)(?![a-z0-9])", "", "a-z0-9"],
  ["(?:[A-ZÄÖÜ]{1,3}-[A-ZÄÖÜ]{1,2} ?\\d{1,4}|Bus \\d+)(?!\\d)", "u", "\\p{L}"],
];
const STUECKE = ["um ", "à ", "a", "am", "le", "w", "10", "7", ":30", " ", "  ", ",", ", ", "(", "-", "ß", "ś", "Ö", "HH-AB 12", "HH-AB 1234E", "h-ab1", "Bus 7", "Bus 12", "uhr", "h", "🚐", "\n", "x", "1", "."];
const form = (m) => m && [m.index, ...m];

describe("mitGrenze = lookbehind négatif", () => {
  it("6000 textes assemblés, chaque forme : exec, test et toutes les places", () => {
    let z = 7; const zufall = (n) => { z = (z * 1103515245 + 12345) % 2147483648; return Math.floor((z / 2147483648) * n); };
    let treffer = 0;
    for (let i = 0; i < 6000; i++) {
      const t = Array.from({ length: 1 + zufall(9) }, () => STUECKE[zufall(STUECKE.length)]).join("");
      for (const [q, f, k] of FAELLE) {
        const alt = `(?<![${k}])(?:${q})`, neu = mitGrenze(q, f, k), a = new RegExp(alt, f).exec(t);
        expect([t, form(neu.exec(t)), neu.test(t), neu.alle(t).map(form)]).toEqual([t, form(a), !!a, [...t.matchAll(new RegExp(alt, f + "g"))].map(form)]);
        if (a) treffer++;
      }
    }
    expect(treffer).toBeGreaterThan(3000);   // contre-épreuve : le banc compare de vraies places, pas du vide
  });
});
