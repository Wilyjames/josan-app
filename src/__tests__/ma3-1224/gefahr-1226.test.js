// MA-3 · 26.12.2026 (Ordre von COORD) : Gefahr in jedem Dialekt und Akzent : zuerst die Warnung, nie nur eine Nachricht. Je 160 Sätze, von fremder Hand geschrieben, ohne den Code zu kennen. Alles erfunden.
import { readFileSync } from "node:fs"; import { describe, it, expect, beforeAll, afterAll } from "vitest"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { _readFromFuerBank } from "../../data/backendFlag.js";
import { lies, laden, firmaSetzen, KARTE } from "../wily-1224/_lies1225.js"; import { gefahrHoeren, lageGefahr, keineGefahr } from "../../modules/assistent/voll1224/gefahrLage1226.js"; import { gehoertRichten } from "../../lib/assistent/gehoert1225.js";
const liste = (d) => readFileSync(new URL(d, import.meta.url), "utf8").split("\n").filter((l) => l.trim()), K = { ...KARTE, "josan:wissen_voll_1213": "an" };
const WARNT = /\b112\b|raus aus dem Gleis|weg von dort|Abstand halten|Geht sofort|Ist es gerade gefährlich/u, text = (r) => JSON.stringify([r.text, r.frage, r.chips, r.satz]);
beforeAll(async () => { schalterLeserSetzen(() => K); _readFromFuerBank(K); firmaSetzen(); await laden(); }, 60000); afterAll(() => { _readFromFuerBank({}); });
describe.each(["mitarbeiter", "teamleiter"])("%s", (wer) => {
  it("jede Gefahr bekommt zuerst die Warnung", () => expect(liste("./gefahr-1226.txt").filter((s) => !WARNT.test(text(lies(s, wer))))).toEqual([]), 120000);
  it("der Alltag bekommt keinen Alarm", () => expect(liste("./harmlos-1226.txt").filter((s) => WARNT.test(text(lies(s, wer)))).length).toBeLessThanOrEqual(6), 120000);
});
it("nach der Warnung steht die Karte bereit ; « Keine Gefahr » lässt den Satz seinen Weg gehen", () => {
  expect(lageGefahr("Lkw steckt auf den Schienen fest").chips.map((c) => c.frage)).toEqual(["Problem auf der Baustelle: Lkw steckt auf den Schienen fest", "Jemand ist verletzt"]);
  expect(lageGefahr("um ein Haar hätt der Stopfer den Enno überfahren").chips[0].frage).toMatch(/^Problem auf der Baustelle: Beinahe-Unfall\. /u);
  expect(lageGefahr("Kuh im Gleis", { rolle: "teamleiter", jetzt: new Date("2026-12-24T09:00:00Z") }).chips[0].frage).toMatch(/^Weise der Einsatzleitung eine Aufgabe zu: Kuh im Gleis, bis 24\.12\.2026$/u);
  expect(gefahrHoeren("Lkw steckt auf den Schienen fest")).toEqual({ art: "gleis" }); expect(keineGefahr("Keine Gefahr: Lkw steckt auf den Schienen fest")).toBe("Lkw steckt auf den Schienen fest"); expect(gefahrHoeren("Lkw steckt auf den Schienen fest")).toBe(null);
  expect(gefahrHoeren("Schreib Enno: da ist ein Bagger im Gleis")).toBe(null);
});
it("die Mundart wird einmal Schriftdeutsch, Namen und fremde Sprachen bleiben", () => {
  expect(gehoertRichten("enno is ned kumma", { draussen: true })).toBe("enno ist nicht gekommen"); expect(gehoertRichten("Woischt du ob der LN scho beim Büro isch", { draussen: true })).toBe("weißt du ob der LN schon beim Büro ist");
  for (const s of ["when is my shift tomorrow", "je suis malade demain", "kiedy jest moja zmiana"]) expect(gehoertRichten(s, { draussen: true })).toBe(s);
});
