// MA-3, 26.12.2026 : was gesagt ist, steht ganz auf der Karte (voll1224/ganzeSache1226.js). Nach Ursache ; die Sätze sind frei erfunden.
import { describe, it, expect } from "vitest"; import { ganzeSache } from "../../modules/assistent/voll1224/ganzeSache1226.js"; import { teileOrdre } from "../../modules/assistent/korrektur1224.js";
const namen = ["Bruno Probst-Probe", "Enno Sandmark", "Cleo Musterfeld", "Linus Tannreich"], jetzt = new Date("2026-12-24T08:00:00Z"), ma = (s) => ganzeSache(s, { namen, jetzt }), tl = (s) => ganzeSache(s, { drole: "teamleiter", namen, jetzt });
describe("die ganze Sache", () => {
  it.each([
    ["sag dem Bruno bitte mal dass ich seinen Schlüssel eingesteckt habe", "Schreib Bruno: Ich habe deinen Schlüssel eingesteckt"], ["sag bruno dass ich gleich komme", "Schreib Bruno: Ich komme gleich"], ["Sag Enno Bescheid, dass die Gitter da sind", "Schreib Enno: Die Gitter sind da"],
    ["trag ins tagebuch ein dass wir wegen sturm um vierzehn uhr aufgehört haben", "Schreib ins Bautagebuch: Wir haben wegen sturm um vierzehn uhr aufgehört"], ["notier im Tagebuch dass wir ab zehn Uhr nicht arbeiten konnten bis halb zwei", "Schreib ins Bautagebuch: Wir konnten ab zehn Uhr nicht arbeiten bis halb zwei"], ["dreißig Meter Kabel verlegt ins Bautagebuch bitte", "Schreib ins Bautagebuch: Dreißig Meter Kabel verlegt"],
    ["Akkus leer, Schrauben alle, was machen", "Mein Anliegen: Akkus leer, Schrauben alle"], ["schick allen in meiner Gruppe dass das Tor kaputt ist", "Schreib meinem Team: Das Tor ist kaputt"],
  ])("Mitarbeiter : %s", (s, soll) => expect(ma(s)).toBe(soll));
  it.each([
    ["Cleo soll bis Montag das Lager aufräumen, sag ihr das bitte", "Schick Cleo Musterfeld eine Nachricht: Deine Aufgabe bis 28.12.2026: Das Lager aufräumen"], ["ist der Urlaub von Enno durch oder liegt der noch bei mir", "Ist der Urlaub von Enno Sandmark genehmigt?"],
    ["Sprinter streikt, wir brauchen für morgen einen Leihwagen", "Weise dem Fuhrpark eine Aufgabe zu: Sprinter streikt, wir brauchen für morgen einen Leihwagen, bis 24.12.2026"], ["zwei von meinen Leuten schlafen im Bus, die brauchen ein Bett", "Weise der Unterkunft eine Aufgabe zu: Zwei von meinen Leuten schlafen im Bus, die brauchen ein Bett, bis 24.12.2026"],
    ["Sag meinen Leuten: Morgen eine Stunde früher", "Schreib meinem Team: Morgen eine Stunde früher"], ["Schreib dem Linus mal bitte dass seine Bescheinigung bei mir liegt", "Schreib dem Linus, dass seine Bescheinigung bei mir liegt"],
  ])("Teamleiter : %s", (s, soll) => expect(tl(s)).toBe(soll));
  it("jedem seine Aufgabe : zwei Nachrichten, der Schirm teilt sie", () => {
    const s = tl("Linus kümmert sich um den Müll, Bruno nimmt die Werkzeuge, beides bis morgen"); expect(teileOrdre(s, () => true, { stamm: [], ma: {}, data: {} })).toEqual(["Schick Linus Tannreich eine Nachricht: Deine Aufgabe bis 25.12.2026: Um den Müll kümmern", "schick Bruno Probst-Probe eine Nachricht: Deine Aufgabe bis 25.12.2026: Die Werkzeuge"]);
  });
  it("die Zeit der anderen meldet Wily nicht ; ein Eintrag im Bautagebuch wird nicht geändert", () => {
    const z = ma("trag für mich und Bruno von acht bis siebzehn uhr ein, pause eine stunde"); expect(z.chips.map((c) => c.frage)).toEqual(["Melde meine Ist-Zeiten heute von 8 bis 17 Uhr mit 60 Minuten Pause", "Schreib meinem Team: Bitte meldet eure Ist-Zeiten für heute"]);
    expect(ma("lösch den letzten eintrag im bautagebuch").kopf).toBe("Einen Eintrag im Bautagebuch ändere ich nicht.");
  });
  it.each(["Schreib der Dispo, dass der Zaun fehlt, und trag es ins Bautagebuch ein", "Schreib Bruno, dass der Hof geräumt wird, und dass niemand davor parkt", "Mach einen Eintrag zu vorhin ins Tagebuch", "schick meinem Team eine Nachricht", "Sag Bescheid, dass die Lohnabrechnung da ist", "Ich habe Hunger und gehe heim"])("bleibt, wie es ist : %s", (s) => expect(ma(s)).toBeNull());
  it.each(["Wegen der Fahrt muss keiner mehr was tun, Ersatzwagen steht da", "Genehmige den Urlaub von Enno", "Wo schläft Bruno, im Auto oder im Zimmer?"])("Teamleiter, bleibt : %s", (s) => expect(tl(s)).toBeNull());
});
