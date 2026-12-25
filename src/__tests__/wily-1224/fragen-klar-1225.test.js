// S5 · 25.12.2026 — was an 3880 freien Fragen gefehlt hat, bleibt repariert : getrennte Wörter, ausgeschriebene Tage, « sag mir schnell, wer … », Häuser, Material und Nachträge, wie der trainierte Leser sie weitergibt. Alles erfunden.
import { describe, it, expect, beforeAll, afterAll } from "vitest"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { _readFromFuerBank } from "../../data/backendFlag.js";
import { lies, laden, fragenFirmaSetzen, weltJetzt, KARTE } from "./_lies1225.js"; import { werteKlar } from "../../modules/assistent/voll1224/werteKlar1225.js"; import { istAenderungsauftrag } from "../../lib/assistent/auftragOffen1224.js"; import { istFrage } from "../../modules/assistent/trainiertWache1225.js";
const K = { ...KARTE, "josan:wissen_voll_1213": "an" }; beforeAll(async () => { schalterLeserSetzen(() => K); _readFromFuerBank(K); fragenFirmaSetzen(); await laden(); }, 60000); afterAll(() => { schalterLeserSetzen(null); _readFromFuerBank({}); });
const klar = (s) => werteKlar(s, { jetzt: new Date("2026-12-16T10:00:00+01:00"), welt: weltJetzt() });
describe("getrennt oder ausgeschrieben", () => {
  it.each([["wer ist don ners tag in muster stadt", "wer ist Donnerstag in Musterstadt"], ["ist der leistungs nachweis hoch geladen", "ist der Leistungsnachweis hochgeladen"], ["wer hat am zwei und zwanzigsten frei", "wer hat am 22.12.2026 frei"], ["⇢plan-f2 Wer schafft am Dienstog", "⇢plan-f2 Wer schafft am Dienstag"], ["für den vierten Januar", "für den 4. Januar"],
    ["zum ersten Mal", "zum ersten Mal"], ["den dritten Mann", "den dritten Mann"], ["am zweiten Tag", "am zweiten Tag"], ["wer hat die ersten schichten", "wer hat die ersten schichten"]])("%s", (a, b) => expect(klar(a)).toBe(b));
});
describe("eine Frage bleibt eine Frage", () => {
  it.each(["du, der Kunde ruft gleich an, sag mir schnell, wen wir morgen draußen haben", "gib mir bitte durch, wie viele Wagen in Reparatur stehen", "nimmt der Enno morgen jemand mit", "Sag mir mal, was heute anliegt"])("%s", (s) => expect(istAenderungsauftrag(s)).toBe(false));
  it.each(["Alba kommt nicht, such mir wen und setz den gleich rein", "sag dem Enno, dass er morgen frei hat", "trag Linus für morgen ein", "sag mir, wer frei ist, und setz den gleich rein"])("Auftrag : %s", (s) => expect(istAenderungsauftrag(s)).toBe(true));
  it.each(["ich sitz am Plan, sag mir schnell, wer morgen fehlt", "wat kost dat Haus", "Weißt du, ob Enno da ist"])("istFrage : %s", (s) => expect(istFrage(s)).toBe(true));
  it.each(["trag Linus für morgen ein", "schick Enno eine Nachricht"])("istFrage nicht : %s", (s) => expect(istFrage(s)).toBe(false));
});
describe("der gesagte Satz hinter seiner Frage", () => {
  const sagt = (s, p) => lies(s, p).voll;
  it("Haus : Preis, Betten, Vertrag, sonst alles", () => { expect(sagt("⇢unt-f20 was kostet haus übungsblick", "unterkunft")).toMatch(/€/u); expect(sagt("⇢unt-f20 Haus Übungsblick, wie viel Bett?", "unterkunft")).toMatch(/Bett/u); expect(sagt("⇢unt-f20 Wohin schicke ich die Post fürs Haus Übungsblick", "unterkunft")).toMatch(/Musterweg/u); const h = sagt("⇢unt-f20 Haus Übungsblick", "unterkunft"); expect(h).toMatch(/Bett/u); expect(h).toMatch(/Vermieter/u); });
  it("Material : das Funkgerät ist das GSM-R, die Warnbake die Absperrbake", () => { expect(sagt("⇢mat-f4 wer hat GSM-R", "material")).toMatch(/Linus Tannreich/u); expect(sagt("⇢mat-f12 Wo steckt dat Funkgerät denn nu?", "material")).toMatch(/GSM-R/u); expect(sagt("⇢mat-f9 wie viele warnbaken haben wir noch im lager", "material")).toMatch(/Absperrbake/u); });
  it("ein Nachtrag, ein Projekt beim kurzen Namen", () => { expect(sagt("⇢pro-f4 Nachtrag NT-1 wie viel Geld?", "projektmanager")).toMatch(/500,00/u); expect(sagt("⇢pro-f10 welche Baustellen gehören denn zu Übung Drei?", "projektmanager")).toMatch(/^Zu Projekt Übung Drei/u); });
});
// MA-3, 25.12. : drei Karten, die stimmten und trotzdem angehalten wurden
import { deckung } from "../../modules/assistent/voll1224/kartenDeckung1225.js";
describe("die Wache hält keine Karte auf, die stimmt", () => {
  const karte = (titel, felder) => ({ titel, buero: { id: "x" }, auftrag: { id: "g:x", titel }, entwurf: { zeilen: felder } }), halt = (s, b) => deckung([s], b, { welt: weltJetzt(), jetzt: new Date("2026-12-16T10:00:00+01:00"), kontext: { drole: "teamleiter" } });
  it("« Viertel vor sechs » steht als 05:45 da", () => expect(halt("wir fangen um Viertel vor sechs an", karte("Beginn ändern", [["Beginn", "05:45"]]))).toBeFalsy());
  it("eine andere Zahl bleibt aufgehalten", () => expect(halt("melde 7 Helme als fehlend", karte("Material melden", [["Menge", "5 Helme"]]))).toBeTruthy());
  it("« 1 man » steht als « einen Mann » da", () => expect(halt("brauch noch 1 man für morgen", karte("Person anfordern", [["Bedarf", "einen Mann, morgen"]]))).toBeFalsy());
});
describe("was die App für den Mitarbeiter nicht führt, sagt sie zur gefragten Sache", () => {
  const sagt = (s) => lies(`⇢ma-f90 ${s}`, "mitarbeiter").voll;
  it.each([["mit welcher Frist kann ich eigentlich kündigen", /Kündigungsfrist/u], ["was zahlt die Firma an Verpflegungspauschale", /Verpflegung/u], ["wie lange muss ich zwischen zwei schichten ruhen", /11 Stunden/u], ["bis wann muss das Attest bei euch sein", /Krankheitstag|Bescheinigung/u], ["brettma", /Schwarze Brett/u]])("%s", (s, re) => expect(sagt(s)).toMatch(re));
});
