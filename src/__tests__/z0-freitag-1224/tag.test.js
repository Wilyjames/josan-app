// Z0 · 24.12.2026 — « Was ist am Freitag? » : der wirkliche Tag aus dem Plan (Schichten, Posten ohne Person, Abwesende), nicht « Diese Frage kenne ich nicht ». Erfundene Welt.
import { describe, it, expect, beforeAll } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { schriftlich } from "../../lib/assistent/gesprochen.js";
import { fragenStellen } from "../../lib/assistent/wissen/fragen/index.js";
import { welt } from "../../lib/assistent/wissen/fragen/__tests__/welt.js";
const K = (drole) => ({ drole, person: { name: "Muster" } });
describe("« Was ist am Freitag? »", () => {
  beforeAll(() => schalterLeserSetzen(() => ({ "josan:zwilling_eins_1223": "an" })));
  it("so gesagt, wird der Tag gefragt ; « heute » und eine Person bleiben, was sie waren", () => {
    for (const q of ["Was ist am Freitag?", "Was ist am Freitag los?", "Was läuft morgen?", "Wie sieht es am Donnerstag aus?", "Was haben wir übermorgen?", "Zeig mir den Tag für Freitag"]) expect([q, schriftlich(q, null, "einsatzleiter")]).toEqual([q, expect.stringMatching(/^⇢plan-f28 tageslage /)]);
    for (const q of ["Was steht morgen an?", "Was steht heute an?"]) expect(schriftlich(q, null, "chefin")).toMatch(/tageslage/);   // COORD 24.12. : eine Frage, eine Antwort, welcher Tag auch immer
    expect(schriftlich("Wer arbeitet morgen?", null, "chefin")).not.toMatch(/tageslage/);
    for (const q of ["Was ist heute wichtig?", "Was ist mit Max Muster am Freitag?", "Was ist offen?"]) expect([q, schriftlich(q, null, "einsatzleiter")]).toEqual([q, expect.not.stringMatching(/tageslage/)]);
    expect(schriftlich("Was ist am Freitag?", null, "kraftstoff")).not.toMatch(/tageslage/);
  });
  it("die Antwort zählt die Schichten des Tages, nennt die Baustellen, die Löcher und die Abwesenden ; kein Grund", () => {
    const w = welt(), a = fragenStellen(schriftlich("Was ist morgen?", null, "einsatzleiter"), K("einsatzleiter"), w).antwort, t = JSON.stringify(a);
    expect(a.gemessen).not.toBe(false); expect(a.kopf).toMatch(/^Donnerstag, 17\.12\.2026: (\d+ Schicht(en)? auf \d+ Baustellen?|Keine Schicht ist geplant)\. (?:.+ Uhr\. )?(\d+|Kein) Posten (ist|sind) ohne Person/); expect(t).not.toMatch(/krank|urlaub/i);
    expect(a.grenze).toMatch(/alles bereit/);
  });
  it("ohne Wochenplan für den Tag : das wird gesagt, keine Null", () => {
    const a = fragenStellen("⇢plan-f28 tageslage am 15.03.2027", K("einsatzleiter"), welt()).antwort;
    expect(a.kopf).toMatch(/noch keinen Wochenplan/);
  });
});
