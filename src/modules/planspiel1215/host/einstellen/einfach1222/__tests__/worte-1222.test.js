// PLAN 1222 · les mots de technique quittent l'écran de la ville (clé AN) ; ce qui dit quelque chose reste.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
const Q = readFileSync("docs/planspiel-1215/plan/p1b-app.js", "utf8");
const bau = () => { const a = Q.indexOf("const SCHALTER_RE"), b = Q.indexOf("const wortSauber"); return new Function(`const NG = "nicht gelesen"; ${Q.slice(a, b)} return ohneSchalter;`)(); };
describe("ohneSchalter", () => {
  const f = bau();
  it.each([
    ["Lage · in der Produktion an", "Lage"],
    ["Mein Tagesbericht · in der Produktion an · nur zum Lesen", "Mein Tagesbericht · nur zum Lesen"],
    ["Menü · in der Produktion aus", "Menü · zurzeit aus"],
    ["Er sendet nie allein. Der Geld-Autopilot ist in der Produktion aus.", "Er sendet nie allein. Der Geld-Autopilot ist zurzeit aus."],
    ["Die Domäne steht in der Liste, ihr Schalter ist in der Produktion aus. Hier handelt der Zwilling nicht allein.", "Die Domäne steht in der Liste, sie ist zurzeit aus. Hier handelt der Zwilling nicht allein."],
    ["Alles andere kommt aus den Regeln. Hinter Schlüssel · mit ein Schalter der App ganz aus.", "Alles andere kommt aus den Regeln."],
    ["Gebaut · hinter 3 Schaltern der App · in der Produktion teils an, teils aus", "Gebaut · in der App teils an, teils aus"],
    ["Stand in der Produktion: nicht gelesen.", ""],
    ["keine Vertretung gesetzt (in der Produktion leer laut Audit)", "keine Vertretung gesetzt"],
    ["hinter einem Schalter der App", "nicht gelesen"],
  ])("%s", (vor, nach) => expect(f(vor)).toBe(nach));
  it("laisse tout autre texte à l'octet", () => { for (const t of [" Bahnhof 3 · 2 offen ", "nicht gelesen", "Der Schalter im Fahrzeug"]) expect(f(t)).toBe(t); });
  it("ne tourne que clé AN", () => expect(Q).toContain("window.PL_APP && window.PL_APP.einfach ? ohneSchalter(t0) : t0"));
});
