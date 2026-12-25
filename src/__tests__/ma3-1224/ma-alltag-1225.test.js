// MA-3 · 25.12.2026 — neue Sätze der Mitarbeiter, gelesen wie auf dem Schirm (maAlltag1225.js).
import { it, expect, beforeAll, afterAll } from "vitest"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { _readFromFuerBank } from "../../data/backendFlag.js";
import { lies, laden, firmaSetzen, KARTE } from "../wily-1224/_lies1225.js"; import { maAlltag } from "../../modules/assistent/voll1224/maAlltagNeu1225.js";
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
])("%s", (satz, ziel) => { expect(lies(satz, "mitarbeiter").ziel).toBe(ziel); });
it("der Grund steht auf dem Antrag, der Tag bleibt", () => { expect(maAlltag("brauch frei am montag wegen umzug")).toBe("Ich möchte Urlaub am montag: Umzug"); expect(maAlltag("ich schaffs morgen erst auf acht")).toBe("Ich komme morgen später, um 8 Uhr"); });
it("getankt ist kein Anliegen", () => { expect(maAlltag("hab getankt 60 liter 98 euro")).toBe(null); });
