// MA-3, 25.12.2026 (Ordre von COORD) : die Gesten des Tages in fr, en, tr, pl, ro gehen bis zur Karte. Erfundene Sätze und Namen.
import { describe, it, expect } from "vitest"; import { readFileSync } from "node:fs"; import { gesteAufDeutsch } from "../../lib/assistent/gestenSprachen1225.js"; import { teamleiterSatz } from "../../modules/assistent/voll1224/teamleiter1225.js";
const L = JSON.parse(readFileSync("scripts/wily-lernsaetze-1225/gesten-ma3.json", "utf8")), sag = (s, o) => { const r = gesteAufDeutsch(s, o); return r ? r.satz || r.frage : null; };
/** Reihenfolge der 22 Gesten in jeder Sprache ; null : andere Leser kennen den Satz schon. */
const ZIEL = ["Ich bin morgen krank", null, "stunden", "Trag gestern 8 Stunden ein", "Ich komme später", "Ich komme 30 Minuten später", null, "Ich möchte Urlaub morgen", null, "Lade meinen Tankbeleg hoch", "Ich möchte meine Schicht tauschen", "Ich kann morgen nicht arbeiten", "Das Auto ist kaputt", "Ich brauche neue Handschuhe", null, "Schreib meinem Teamleiter: Ich bin im Stau", "In der Unterkunft gibt es ein Problem: Heizung kaputt", null, null, "Ich mache Feierabend", null, "Ich habe meine Tankkarte verloren"];
const BEN = { buero: true, namen: ["Beispiel Ben", "Eva Probe"] };
describe("Gesten in fünf Sprachen", () => {
  for (const [l, S] of Object.entries(L.gesten)) it(`${l} : 22 Gesten`, () => expect(S.map((s) => sag(s))).toEqual(ZIEL));
  it(`${L.neu.length} freie Sätze : die richtige Geste, und keine, wenn keine gemeint ist`, () => expect(L.neu.filter(([w, s]) => { const t = sag(s); return w === "-" ? t !== null : !new RegExp(w, "u").test(t || ""); })).toEqual([]));
  it("der Teamleiter über seine Leute", () => {
    for (const s of ["Beispiel Ben est malade demain", "Beispiel Ben is sick tomorrow", "Beispiel Ben yarin hasta", "Beispiel Ben jest jutro chory", "Beispiel Ben este bolnav maine", "ben is sick tomorrow"]) expect(sag(s, BEN), s).toBe("Beispiel Ben ist morgen krank");
    for (const s of ["Beispiel Ben n'est pas venu", "Beispiel Ben did not come", "Beispiel Ben gelmedi", "Beispiel Ben nie przyszedl", "Beispiel Ben nu a venit"]) expect(sag(s, BEN), s).toBe("Beispiel Ben ist nicht gekommen");
    for (const s of ["il me manque un homme demain", "i am one man short tomorrow", "yarin bir adam eksik", "jutro brakuje mi jednego czlowieka", "maine imi lipseste un om"]) expect(sag(s, BEN), s).toBe("Mir fehlt morgen ein Mann");
    for (const s of ["je veux des conges du 4 au 8 janvier", "4 ile 8 ocak arasi izin istiyorum", "chce urlop od 4 do 8 stycznia"]) expect(sag(s, BEN), s).toBe("Ich möchte Urlaub vom 4.1. bis 8.1.");
for (const s of ["ecris a Beispiel Ben qu'il doit etre la demain a 6 heures", "tell Beispiel Ben to be there tomorrow at 6", "Beispiel Ben'e yaz yarin 6'da orada olsun", "napisz do Beispiel Ben zeby byl jutro o 6", "scrie-i lui Beispiel Ben sa fie maine la 6 acolo"]) expect(sag(s, BEN), s).toBe("Schick Beispiel Ben eine Nachricht: Sei morgen um 6 Uhr da");
    expect(sag("tell Beispiel Ben that the gate code is 4711", BEN)).toBe("Schick Beispiel Ben eine Nachricht: The gate code is 4711");
  });
  it("auf Deutsch hatte der Teamleiter dafür keine Karte", () => {
    const J = new Date("2026-12-16T10:00:00Z"), t = (s) => teamleiterSatz(s, J, BEN.namen);
    expect(t("schreib Ben dass er morgen um 6 da sein soll")).toBe("Schick Beispiel Ben eine Nachricht: Du sollst morgen um 6 da sein"); expect(t("Beispiel Ben kommt 30 Minuten später")).toMatch(/^Weise der Einsatzleitung eine Aufgabe zu: Beispiel Ben kommt 30 Minuten später, bis/u); expect(t("wir brauchen neue Handschuhe")).toMatch(/^Weise der Materialwirtschaft/u); expect(t("wer kommt morgen")).toBe(null);
  });
});
