// MA-1 25.12.2026 : keine Angabe geht verloren (voll1224/angaben1225.js). Der Tag samt Woche, der Grund, der Monat, mehrere Tage in einem Auto. Alle Namen erfunden.
import { describe, it, expect } from "vitest"; import { tageAusschreiben, angabenTreu, grundKommtMit, jederTag } from "../../modules/assistent/voll1224/angaben1225.js"; import { werteKlar, wagenStatt } from "../../modules/assistent/voll1224/werteKlar1225.js"; import { tageIm } from "../../modules/assistent/voll1224/planFrei.js"; import { maReichB } from "../../modules/assistent/voll1224/maReichB1225.js"; import { genannteBaustelle } from "../../modules/assistent/voll1224/ma6.js"; import { zweiBitten } from "../../modules/assistent/voll1224/zweiAuftraege1225.js"; import { oderNeu } from "../../modules/assistent/trainiert1225.js"; import { angabeFehlt, angabeText, vonAufWeit } from "../../modules/assistent/voll1224/fehltAngabe1225.js";
const jetzt = new Date("2026-12-24T09:00:00+01:00"), f = (s) => tageAusschreiben(s, jetzt);
describe("Tag und Woche zusammen sind ein Datum", () => {
  it.each([
    ["gib elif den kleinwagen 7, aber bloß freitag nächste woche", "gib elif den kleinwagen 7, aber bloß am 01.01.2027"], ["freitag nächschte woch", "am 01.01.2027"], ["plane alba freitag in einer woche ein", "plane alba am 01.01.2027 ein"],
    ["von montag bis mittwoch nächster woche", "von 28.12.2026 bis 30.12.2026"], ["nächste woche mo bis mi in testdorf", "vom 28.12.2026 bis 30.12.2026 in testdorf"], ["am Montag, Mittwoch und Freitag nächste Woche", "am 28.12.2026, 30.12.2026 und 01.01.2027"],
    ["übernächste woche dienstag", "am 05.01.2027"], ["letzte woche montag war ich da", "am 14.12.2026 war ich da"], ["in der kw 2 montag bis freitag", "vom 11.01.2027 bis 15.01.2027"], ["verschieb alba von montag auf nächste woche mittwoch", "verschieb alba von montag auf 30.12.2026"], ["krank bis einschließlich dienstag", "krank bis dienstag"],
  ])("%s", (a, b) => expect(f(a)).toBe(b));
  it("was keinen Tag samt Woche nennt, bleibt", () => { for (const s of ["kira hat nächste woche frei", "kopiere montag auf nächste woche", "so nächste woche", "nächsten freitag", "Schreib Piet: komm nächste woche montag", "do nächste woche", "am Montag"]) expect(f(s)).toBe(s); });
  it("die Tür vor allen Karten kennt es ; eine Nachricht behält ihren Wortlaut", () => { expect(werteKlar("piet krank von heute bis freitag nächste woche", { jetzt })).toContain("bis 01.01.2027"); expect(werteKlar("schreib alba dass sie nächste woche montag kommt", { jetzt })).toContain("nächste woche montag"); expect(werteKlar("Schreib Urlaub für Piet ein von montag bis mittwoch übernächste woche", { jetzt })).toContain("von 04.01.2027 bis 06.01.2027"); });
});
it("der gesagte Grund und der gesagte Monat kommen mit ; nichts wird erfunden", () => {
  const ab = "Sag die Schicht in Testdorf BÜ am 29.12.2026 ab", alle = "Bereite alle Leistungsnachweise vor"; expect(grundKommtMit("testdorf fällt dienstag aus wegen regen", ab)).toBe(`${ab}, Regen`); expect(grundKommtMit("testdorf dienstag wegen glatteis absagen", ab)).toMatch(/Glatteis/u); expect(grundKommtMit("testdorf fällt dienstag aus", ab)).toBe(ab); expect(grundKommtMit("wegen regen", "Plane Alba ein")).toBe("Plane Alba ein");
  expect(grundKommtMit("mach die nachweise vom monat dezember fertig für alle", alle)).toBe("Bereite alle Leistungsnachweise im Dezember vor"); expect(grundKommtMit("mach die nachweise fertig", alle)).toBe(alle);
});
describe("mehrere Tage, eine Karte", () => {
  const lesen = async (o) => { const t = tageIm(o.satz, o.jetzt); return t.length !== 1 ? { halt: `gelesen ${t.length}` } : t[0] === "2026-12-29" ? { halt: "Das Auto ist voll." } : { zeilen: [["Tag", t[0]], ["Auto", "Linus"]], schritt: { porte: "p", args: { t: t[0] }, text: "Cleo in das Auto setzen" } }; }, L = jederTag(lesen, tageIm);
  it("jeder Tag wird für sich geprüft ; der Tag, an dem es nicht geht, steht dabei", async () => { const r = await L({ satz: "Setz Cleo zu Linus ins Auto, Montag bis Mittwoch", jetzt }); expect(r.halt).toBeUndefined(); expect(r.schritte.map((s) => s.args.t)).toEqual(["2026-12-28", "2026-12-30"]); expect(r.offen).toEqual(["Am 29.12.2026: Das Auto ist voll."]); expect(r.zeilen[0]).toEqual(["Tage", "28.12.2026, 30.12.2026"]); });
  it("ein Tag geht den alten Weg ; geht keiner, sagt sie es einmal", async () => { expect((await L({ satz: "Setz Cleo am Montag zu Linus ins Auto", jetzt })).schritt.args.t).toBe("2026-12-28"); expect((await jederTag(async () => ({ halt: "Das geht nicht" }), tageIm)({ satz: "Montag und Dienstag", jetzt })).halt).toBe("Am 28.12.2026: Das geht nicht. An den anderen genannten Tagen geht es auch nicht."); });
});
describe("120 Sätze fremder Hand (MA-1, 25.12.) : was dabei verloren ging", () => {
  it.each([["übernächsten dienstag", "am 05.01.2027"], ["ab übermorgen drei tage bruno in modellingen", "vom 26.12.2026 bis 28.12.2026 bruno in modellingen"], ["joris für zwei tage ab 13.01. in musterstadt", "joris vom 13.01.2027 bis 14.01.2027 in musterstadt"], ["holt sverre um viertel nach fünf ab", "holt sverre um 5:15 Uhr ab"], ["dienstag und mittwoch in kw 2", "am 12.01.2027 und 13.01.2027"], ["krank ab heute drei tage", "krank ab heute drei tage"], ["in drei tagen", "in drei tagen"]])("%s", (a, b) => expect(f(a)).toBe(b));
  it.each([
    ["modellingen fällt morgen aus wegen glatteis, alle absagen", "Sag die Schicht in Modellingen Hbf am 25.12.2026 ab: Alle absagen", "Sag die Schicht in Modellingen Hbf am 25.12.2026 ab, Glatteis"],
    ["heilige drei könige in beispielhausen von 22 bis 6 uhr den dario", "Versetze Dario Beispiel am 06.01.2027 nach Beispielhausen Bf", "Versetze Dario Beispiel am 06.01.2027 nach Beispielhausen Bf von 22:00 bis 06:00 Uhr"],
    ["cleo soll donnerstag erst um halb acht in übungstal anfangen", "Verschieb Cleo Musterfeld am 31.12.2026 nach Übungstal Tunnel", "Cleo Musterfeld arbeitet am 31.12.2026 erst ab 07:30 Uhr"],
    ["cleo donnerstag nach übungstal", "Verschieb Cleo Musterfeld am 31.12.2026 nach Übungstal Tunnel", "Verschieb Cleo Musterfeld am 31.12.2026 nach Übungstal Tunnel"],
    ["joris von pension probe in die wohnung modell umquartieren zum 4.1.", "Buche eine Unterkunft für Joris Fernbach in Pension Probe am 4.1.", "Buche eine Unterkunft für Joris Fernbach in Wohnung Modell am 4.1."],
    ["arvids zimmer um zwei nächte verlängern, geht aktuell bis 30.12.", "Verlängere die Unterkunft von Arvid Brachfeld bis 30.12.2026", "Verlängere die Unterkunft von Arvid Brachfeld bis 01.01.2027"],
    ["bus 5 muss am 7.1. um 9 uhr in die werkstatt, bremsen", "Leg einen Werkstatt-Termin an für XX-UE 104 am 7.1.", "Leg einen Werkstatt-Termin an für XX-UE 104 am 7.1. um 9:00 Uhr: Bremsen"],
    ["enno fährt übermorgen selber, streich ihn beim arvid ausm auto", "Lösch die Fahrt von Enno Sandmark am 26.12.2026", "Nimm Enno Sandmark am 26.12.2026 aus dem Auto von Arvid Brachfeld"],
  ])("%s", (roh, neu, soll) => expect(angabenTreu(roh, neu, { leute: ["Enno Sandmark", "Arvid Brachfeld"] })).toBe(soll));
  it("« 1,20 mehr die Stunde » ist nie der ganze Stundensatz", () => { expect(angabenTreu("cleo bekommt ab februar 1,20 mehr die stunde", "Trag für Cleo Musterfeld den Stundensatz 1,20 € ab 01.02.2027 ein").frage).toMatch(/im Ganzen/u); expect(angabenTreu("cleo bekommt ab februar 16,20 die stunde", "Trag für Cleo Musterfeld den Stundensatz 16,20 € ab 01.02.2027 ein")).toContain("16,20"); });
  it("« … gibt den Kleinwagen 7 heute ab und bekommt dafür Kastenwagen 1 » : der neue Wagen, nie der alte", () => expect(wagenStatt("dario gibt den kleinwagen 7 heute ab und bekommt dafür kastenwagen 1", ["Dario Beispiel"])).toBe("Gib Dario Beispiel statt dem kleinwagen 7 den kastenwagen 1"));
});
describe("das kranke Kind und die genannte Baustelle (25.12)", () => {
  it.each([["kind krank, montag zuhause", "am Montag"], ["mein kind krank, montag kann ich nicht", "am Montag"], ["meine tochter ist krank, ich bleibe morgen daheim", "morgen"], ["tochter hat fieber muss daheim bleiben", "heute"]])("%s : ein Wort an die Disposition, keine eigene Krankmeldung", (s, t) => expect(maReichB(s, { jetzt })).toBe(`Schreib der Disposition: Mein Kind ist krank, ich kann ${t} nicht kommen`));
  it("das Problem gehört zur genannten Baustelle, sonst sagt die Karte es", () => {
    const x = (tag, baustelle) => ({ tag, e: { baustelle } }), alle = [x("2026-12-24", "Musterstadt Gbf"), x("2026-12-26", "Beispielhausen Bf")];
    expect(genannteBaustelle(alle, "Gitter in beispielhausen sind umgefallen").l).toEqual([alle[1]]); expect(genannteBaustelle(alle, "Gitter in testdorf umgefallen")).toEqual({ wort: "Testdorf" }); expect(genannteBaustelle(alle, "Das Tor ist zu")).toBeNull();
  });
});
describe("aus der gebauten App (25.12)", () => {
  it("« er » nach dem Umsatz ist der Monat", () => expect(zweiBitten("umsatz november und was hat er gekostet", { kontext: { drole: "chefin" }, welt: { data: {} }, jetzt }).map((x) => x.satz)).toEqual(["umsatz november", "kosten november"]));
  it("ein Knopf steht nie zweimal da", () => { const f = { vorschlaege: [{ text: "Melde Cleo krank", ersetzen: "Melde Cleo krank" }] }; expect(oderNeu(["Melde Cleo krank", "Such einen Ersatz"], f)).toEqual(["Such einen Ersatz"]); expect(oderNeu(["⇢g:x Melde Cleo krank"], f)).toEqual([]); expect(oderNeu(["A"], null)).toEqual(["A"]); });
});
describe("eine fehlende Angabe ist kein fehlendes Netz (25.12)", () => {
  const wurf = (f) => { try { f(); } catch (e) { return e; } return null; };
  it("Lesefehler im Satz und gefallenes Netz sind zweierlei", () => { expect(angabeFehlt(wurf(() => null.x))).toBe(true); expect(angabeFehlt(new TypeError("null is not an object (evaluating 'a.b')"))).toBe(true); expect(angabeFehlt(new TypeError("Failed to fetch"))).toBe(false); expect(angabeFehlt(new TypeError("Load failed"))).toBe(false); expect(angabeFehlt(new Error("of null"))).toBe(false); expect(angabeText("po_ein")).toMatch(/Mir fehlt noch eine Angabe.*Zum Beispiel: Plane Max Muster/u); });
  it.each([["Piet Schicht Donnerstag jetzt Mittwoch, bitte", ["Donnerstag", "Mittwoch"]], ["joris nicht montag sondern dienstag", ["montag", "dienstag"]], ["von 28.12.2026 auf 30.12.2026 umplanen", ["28.12.2026", "30.12.2026"]], ["piet montag", null], ["montag, dienstag auf mittwoch", null]])("%s", (s, soll) => expect(vonAufWeit(s)).toEqual(soll));
});
