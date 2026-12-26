// MA-3, 26.12.2026 — vierte fremde Liste : sechs Karten sagten das Gegenteil. Andere Sätze als in der Liste. Namen erfunden.
import { describe, expect, it } from "vitest"; import { ganzeSache, nebensache } from "../../modules/assistent/voll1224/ganzeSache1226.js";
const namen = ["Bruno Muster", "Alba Test", "Enno Probe"], jetzt = new Date("2026-12-24T08:00:00Z"), ma = (s) => ganzeSache(s, { namen, jetzt }), tl = (s) => ganzeSache(s, { drole: "teamleiter", namen, jetzt });
describe("das Gegenteil", () => {
  it.each([
    ["Urlaub vom 3. bis 7. März, nein doch bis zum 10. bitte", "Ich möchte Urlaub vom 03.03. bis 10.03."],
    ["ich will urlaub vom ersten bis achten april ach moment bis zum zehnten", "Ich möchte Urlaub vom 01.04. bis 10.04."],
    ["gestern bis fünf ach nee bis sechs gearbeitet, trag ein", "Ich habe gestern bis 18:00 Uhr gearbeitet"],
    ["heute war ich bis vier quatsch bis halb fünf da", "Ich habe heute bis 16:30 Uhr gearbeitet"],
    ["ich bin umgezogen und brauch eine neue adresse drin, das konto bleibt gleich", "Mein Anliegen: Ich bin umgezogen und brauch eine neue adresse drin, das konto bleibt gleich"],
    ["seit gestern krank und der schein vom arzt geht bis montag, wo muss ich den hin schicken", "Mein Krankenschein gilt vom 23.12.2026 bis 28.12.2026"],
  ])("Mitarbeiter : %s", (s, soll) => expect(ma(s)).toBe(soll));
  it("Teamleiter : wer fehlt, wird nicht eingeplant ; « ohne Enno » plant Enno nicht ein", () => { expect(tl("Bruno ist heute einfach nicht erschienen, trag das ein")).toBe("Bruno Muster ist heute nicht gekommen"); expect(tl("plan mir für montag zwei leute ein aber ohne enno")).toBe("Weise der Einsatzleitung eine Aufgabe zu: Plan mir für montag zwei leute ein aber ohne enno, bis 28.12.2026"); });
  it.each(["heute 7 bis 15, ne, 16 uhr gearbeitet", "Ist mein Krankenschein da, und wenn nicht, sag mir, wohin ich ihn schicken soll", "ich möchte urlaub vom 3. bis 7. märz"])("bleibt den anderen : %s", (s) => expect(String(ma(s))).not.toMatch(/16:00|Hier ist|bis 10/u));
  it("die Wache sucht das Zurückgenommene nicht", () => { expect(nebensache("gestern bis sechs quatsch bis halb sieben draußen", "Ist-Zeiten melden")).toBe("gestern bis halb sieben draußen"); expect(nebensache("urlaub vom 3. bis 7. märz ne warte bis zum 10.", "Urlaub beantragen")).toBe("urlaub vom 3. bis 10. märz"); });
});
