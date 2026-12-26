// MA-1 26.12.2026 : App des Mitarbeiters, der Leser vor dem Geratenen (voll1224/maLeser1226.js, Schlüssel josan:wily_leser_vorn_1226). Alles erfunden.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { _readFromFuerBank } from "../../data/backendFlag.js"; import { lies, laden, firmaSetzen, KARTE } from "./_lies1225.js";
import { maVorn, maDarunter, maGanz } from "../../modules/assistent/voll1224/maLeser1226.js";
import { keinMaterialSatz, nichtNichts } from "../../modules/assistent/voll1224/maNichtMaterial1226.js";
const K = { ...KARTE, "josan:wissen_voll_1213": "an", "josan:wily_trainiert_1225": "an" }, vorn = (v) => { K["josan:wily_leser_vorn_1226"] = v; }, ma = (s) => lies(s, "mitarbeiter"), alles = (r) => [r.text, ...(r.knoepfe || [])].join(" ");
beforeAll(async () => { schalterLeserSetzen(() => K); _readFromFuerBank(K); firmaSetzen(); await laden(); }, 60000); afterAll(() => { schalterLeserSetzen(null); _readFromFuerBank({}); });

describe("App des Mitarbeiters : der Leser vor dem Geratenen", () => {
  it("eine sicher gelesene Frage bekommt ihre Antwort statt eines fremden Vorschlags", () => {
    vorn("an"); for (const [s, id] of [["Bin i im Plus odr han i Schulda bei dr Zeit?", "ma-f5"], ["Fehlzeiten bei mir?", "ma-f42"], ["wurde der nachweis von freitag schon angenommen", "ma-f25"]]) { const r = ma(s); expect(`${s} ${r.ziel}`).toBe(`${s} ${id}`); }
  });
  it("der Tag geht nicht verloren", () => { vorn("an"); const r = ma("Welcher Sakra ist morgen bei uns?"); expect(r.ziel).toBe("ma-f17"); expect(r.voll).toMatch(/^(?:Morgen|Am Freitag)/u); });
  it("« Meinst du » bietet nur an, was zur Frage passt", () => { vorn("an"); for (const s of ["Mit wäm fahr isch dann morje?", "hab ich montag frei oder muss ich da ran", "Schicht verlegt?"]) expect(alles(ma(s)), s).not.toMatch(/Das Gerät ist kaputt|Hier fehlt Material/u); });
  it("die Karte der Regel bleibt, die Frage steht als Knopf darunter", () => { vorn("an"); const r = ma("Vergleich mal, war ich dieses Jahr mehr krank als letztes"); expect(r.ziel).toBe("g:ma_krank"); expect(r.unter).toBe(true); });
  it("eine einzige Frage wird nicht in zwei geteilt", () => { vorn("an"); expect(ma("Wo is'n die Baustelle, und wer hat da den Hut uff?").ziel).toBe("ma-f20"); });
  it("eine klare Bitte öffnet ihre Karte wie vorher", () => { for (const [s, id] of [["Ick bün krank un kann nich kamen.", "g:ma_krank"], ["Ich möchte mich krank melden", "g:ma_krank"], ["Bus Reifen keine Luft", "g:ma_panne"], ["Urlaubstag nächsten Montag", "g:ma_urlaub"], ["Disponent soll zurückrufen", "g:ma_nachricht"]]) for (const v of ["", "an"]) { vorn(v); expect(`${s} ${v} ${ma(s).ziel}`).toBe(`${s} ${v} ${id}`); } });
  it("Gefahr und Unfall bleiben vorn", () => { vorn("an"); for (const s of ["mann liegt am boden bewegt sich nicht", "ähm oberleitung schutzabstand was heißt das genau"]) expect(alles(ma(s)), s).toMatch(/112|Gefahr/u); });
  it("« verloren », « fehlt », « nicht » allein sind keine Meldung ; ein Ding bleibt beim Material", () => {
    for (const v of ["", "an"]) { vorn(v); for (const s of ["also ich hab den faden verloren äh was war das thema", "hallo ich find den sammelplatz nich wo ist der", "Antwort von mir fehlt?", "Rechnung vom Hotel fehlt?", "Knopf nicht gefunden", "Morgen arbeiten sie da mit der Flex, brauch ich dann etwas für die Augen, oder reicht das Übliche"]) expect(alles(ma(s)), s).not.toMatch(/Materialwirtschaft|Dann melde ich nichts/u); }
    vorn(""); expect(ma("kann den urlaub im juni nicht nehmen").ziel).toMatch(/^g:/u); expect(keinMaterialSatz("Der Hammer fehlt")).toBe(false); expect(keinMaterialSatz("Unser Funkgerät ist weg")).toBe(false); expect(nichtNichts("nix zu melden heute")).toBe(false); expect(alles(ma("Beim Aufräumen vom Auto hab ich ein Warnhorn gefunden, ist das eins, das ich mal geholt hab"))).not.toMatch(/verloren/u); expect(nichtNichts("alles gut hier, nichts passiert")).toBe(false);
  });
  it("ohne den Schlüssel sagt der Baustein nichts", () => { vorn(""); const L = [{ id: "ma-f7", sicher: 0.99, vor: 0.9, wort: 0.99, erste: true, passt: "ja", art: "frage", satz: "Wo wohne ich?" }]; expect([maVorn("wo schlaf ich", { h: "offen", L }), maDarunter({ h: "ma-f1", L }), maGanz(L)]).toEqual([null, null, false]); vorn("an"); expect(maVorn("wo schlaf ich", { h: "offen", L })).toEqual({ satz: "Wo wohne ich?" }); expect(maVorn("wo schlaf ich", { h: "unterwegs", L, uw: { f: { saetze: [{ text: "Sofort 112 anrufen." }] } } })).toBe(null); });
});
