// MA-3 · 25.12.2026 — neue Sätze der Mitarbeiter, gelesen wie auf dem Schirm (maBitten1225.js).
import { it, expect, beforeAll, afterAll } from "vitest"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { _readFromFuerBank } from "../../data/backendFlag.js";
import { pfaelzisch } from "../../lib/assistent/pfaelzisch1225.js"; import { lies, laden, firmaSetzen, KARTE } from "../wily-1224/_lies1225.js"; import { maBitten } from "../../modules/assistent/voll1224/maBitten1225.js";
const K = { ...KARTE, "josan:wissen_voll_1213": "an" };
beforeAll(async () => { schalterLeserSetzen(() => K); _readFromFuerBank(K); firmaSetzen(); await laden(); }, 60000); afterAll(() => { _readFromFuerBank({}); });
it.each([
  ["kann ich morgen ne stunde später anfangen", "g:ma_nachricht"],
  ["ich schaffs morgen erst auf acht", "g:ma_spaeter"],
  ["fang jetzt an", "g:ma_vorort"],
  ["brauch frei am montag wegen umzug", "g:ma_urlaub"],
  ["wann krieg ich bescheid wegen urlaub", "ma-f6"],
  ["kann ich 200 euro haben vor weihnachten", "g:ma_vorschuss"],
  ["habe parkticket bezahlt 12 euro", "g:ma_anliegen"],
  ["es fehlt ein sicherungsposten", "g:ma_problem"],
  ["hab den sipo kurs bestanden", "g:ma_anliegen"],
  ["moin, komm heut net, bin krank", "g:ma_krank"],
  ["servus, komm heute nicht, bin krank", "g:ma_krank"],
  ["bin beim doc, meld mich später", "g:ma_nachricht"],
  ["au schick ich morgen", "g:ma_nachricht"],
  ["Schreib der Disposition: Die Krankmeldung vom Arzt schicke ich morgen", "g:ma_nachricht"],
  ["ich will meinen urlaub verschieben auf den 11.1.", "g:ma_anliegen"],
  ["sonderurlaub wegen hochzeit am 8.1.", "g:ma_anliegen"],
  ["unbezahlt frei am 5.1.", "g:ma_anliegen"],
  ["zu wenig geld bekommen", "g:ma_anliegen"],
  ["kann ich mehr stunden kriegen", "g:ma_anliegen"],
  ["muss ich morgen auschecken", "ma-f7"],
  ["hab fieber", "g:ma_krank"],
  ["steh im stau, 20 min", "g:ma_spaeter"],
  ["samstag kann ich nicht", "g:ma_verf_nein"],
  ["reifen platt auf der a5", "g:ma_panne"],
  ["bettwäsche fehlt", "g:ma_unterkunft"],
  ["krankschreibung verlängert bis 10.1.", "g:ma_schein"],
  ["Also gestern hab ich um acht angefangen und um fünf aufgehört", "g:ma_ist"],
  ["Von meinen Resttagen möchte ich den 30. nehmen", "g:ma_urlaub"],
  ["Anderer Ort als geplant", "g:ma_abweichung"],
  ["Wer die Schichten einteilt, muss erfahren, dass der Kunde hier bis 18 Uhr verlängern will", "g:ma_nachricht"],
  ["sag jorris tor is offen", "g:ma_kollege"],
  ["sag bruno ich warte am tor", "g:ma_kollege"],
  ["meine stiefel sind durch", "g:ma_anliegen"],
  ["fang jetz an", "g:ma_vorort"],
  ["brauch vorschuss 300", "g:ma_vorschuss"],
  ["wieder gesund komme morgen", "g:ma_nachricht"],
  ["will mehr schichten", "g:ma_anliegen"],
  ["sag dem chef danke", "g:ma_nachricht"],
  ["ausweis verloren", "g:ma_anliegen"],
  ["schicht dauert länger bis 18 uhr", "g:ma_nachricht"],
  ["heute nur bis 12 gearbeitet", "g:ma_ist"],
  ["schicht ausgefallen heute", "g:ma_nachricht"],
  ["wegen regen abgebrochen", "g:ma_nachricht"],
  ["spesen 24 euro parkticket", "g:ma_anliegen"],
  ["kann ich das auto übers wochenende behalten", "g:ma_nachricht"],
  ["ich gebe den bus an enno", "g:ma_nachricht"],
  ["bleibe eine nacht länger", "g:ma_nachricht"],
  ["ab wann urlaub möglich", "g:ma_anliegen"],
  ["mir geht es nicht gut gehe heim", "unterwegs"],
  ["vertrag kopie bitte", "g:ma_anliegen"],
  ["kündigung", "unterwegs"],
  ["Angefangen hab ich um sechs, trag meine Zeiten ein", "g:ma_ist"],
  ["möchte am 29 tasuchen", "g:ma_tausch"],
  ["will kündigungsfrist wissen", "g:ma_anliegen"],
  ["fahr heute mit eigenem auto", "g:ma_nachricht"],
  ["zimmer mit wem", "ma-f7"],
])("%s", (satz, ziel) => { expect(lies(pfaelzisch(satz, []), "mitarbeiter").ziel).toBe(ziel); });
it("der Grund steht auf dem Antrag, der Tag bleibt", () => { expect(maBitten("brauch frei am montag wegen umzug")).toBe("Ich möchte Urlaub am montag: Umzug"); expect(maBitten("ich schaffs morgen erst auf acht")).toBe("Ich komme morgen später, um 8 Uhr"); });
it("getankt ist kein Anliegen", () => { expect(maBitten("hab getankt 60 liter 98 euro")).toBe(null); });
it("ein Buchstabe daneben : nur, wenn genau eine Person passt ; ein Datum ohne Monat wird voll", () => {
  const D = new Date("2026-12-24T09:00:00+01:00"); expect(maBitten("sag jorris tor is offen", D, ["Joris Fernbach", "Enno Sandmark"])).toBe("Schreib Joris Fernbach: Tor ist offen"); expect(maBitten("sag jorris tor is offen", D, ["Joris Fernbach", "Jorrit Beispiel"])).toBe(null);
  expect(maBitten("sag denen tor is offen", D, ["Dennen Muster"])).toBe(null); expect(maBitten("von meinen resttagen möchte ich den 3. nehmen", D)).toBe("Ich möchte Urlaub am 03.01.2027");
});
it("der Kran ist nicht krank, und wer « kran » sagt und sich meint, schon", async () => { const { gehoertRichten } = await import("../../lib/assistent/gehoert1225.js"), g = (s) => gehoertRichten(s, { namen: [] }); expect(["kran kommt donnerstag um 9", "kran kaputt"].map(g)).toEqual(["kran kommt donnerstag um 9", "kran kaputt"]); expect(["ich bin kran", "wer ist kran", "kran bis freitag"].map(g)).toEqual(["ich bin krank", "wer ist krank", "krank bis freitag"]); });
