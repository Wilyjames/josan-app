// MA-3, 26.12.2026 — « Woher weißt du das? » unter den fehlenden Leistungsnachweisen : die Antwort des Datencenters, in Wilys Worten. Erfundene Namen.
import { describe, it, expect } from "vitest";
import { fragenStellen } from "../../lib/assistent/wissen/fragen/index.js";
import { folgeLesen } from "../../lib/assistent/wissen/fragen/faden1224.js";
import { frageKlar } from "../../modules/assistent/voll1224/klartextMehr1225.js";
import { welt } from "../../lib/assistent/wissen/fragen/__tests__/welt.js";
import { lnFehlenAntwort } from "../../modules/datencenter/antworten.js";

const frag = (t, w = welt(), drole = "lnb") => fragenStellen(t, { drole, person: { name: "Muster Person" } }, w);
const alles = (e) => [e.antwort.kopf, ...e.antwort.zeilen.map((z) => z.text), e.antwort.grenze || ""].join("\n");
const S = (sid, datum, ergebnis, text = "x") => ({ sid, datum, ergebnis, text });
const Q = ["weeks", "state:ln", "state:dokumente", "state:ln_postfach"];
const lesung = (fehlend, gesamt, belege = [], weg = []) => ({ gelesen: Q.filter((q) => !weg.includes(q)), fehlendeQuellen: weg, dossiers: [], deckung: { ergebnis: weg.length ? "nicht_bewertet" : fehlend.length ? "teilweise" : "gedeckt", fehlend, belege, anteil: weg.length ? null : { gedeckt: gesamt - fehlend.length, anwendbar: gesamt }, anforderung: { code: "ln.je_schicht", quelle: "x", autoritaet: "lnb" } } });
const KEY = "lnDeckung|Bahnhof Muster|2026-12-07|2026-12-13";
const setze = (k, wert) => { const w = welt(), alt = w.fragen, stand = alt.lnMagazin.stand; alt.lnMagazin.wert.dokumente.push({ id: "d7", wurzel: "d7", lnNummer: "LN-7" }); w.fragen = new Proxy({}, { get: (_, n) => (n === k ? { wert, stand } : alt[n]), has: () => true }); return w; };
const mit = (l) => setze(KEY, lnFehlenAntwort(l));
const FRAGE = "⇢ln-f1 woher : Woher weißt du, welche Leistungsnachweise für Bahnhof Muster in KW 50 fehlen?";

describe("Woher weißt du das? · fehlende Leistungsnachweise", () => {
  it("der Knopf steht unter der Antwort, wenn eine Baustelle genannt ist, und nur mit dem LN-Schirm", () => {
    const z = frag("Welche Leistungsnachweise fehlen beim Bahnhof Muster in KW 50?").antwort.zeilen.at(-1);
    expect(z.tun).toMatchObject({ text: "Woher weißt du das?", frage: "Woher weißt du, welche Leistungsnachweise für Bahnhof Muster in KW 50 fehlen?" });
    expect(frag("Welche Leistungsnachweise fehlen in KW 50?").antwort.zeilen.some((r) => r.tun)).toBe(false);
    expect(frag("Welche Leistungsnachweise fehlen beim Bahnhof Muster in KW 50?", welt(), "projektmanager").antwort.zeilen.some((r) => r.tun)).toBe(false);
  });
  it("der Satz des Knopfes und freie Worte führen zur selben Rechnung", () => {
    const x = (s) => ({ s, P: [], O: ["Bahnhof Muster"], orte: [], drole: "lnb" });
    for (const s of ["Woher weißt du, welche Leistungsnachweise für Bahnhof Muster in KW 50 fehlen?", "Worauf stützt du dich bei den fehlenden LN am Bahnhof Muster?", "Welche Dokumente hast du geprüft für die fehlenden Nachweise am Bahnhof Muster?"]) expect(frageKlar(x(s))).toBe(`⇢ln-f1 woher : ${s}`);
    expect(frageKlar(x("Welche Leistungsnachweise fehlen am Bahnhof Muster?")) || "").not.toContain("woher");
  });
  it("sie liest eine eigene Quelle, nur für diese Frage", () => {
    expect(frag(FRAGE).laedt.map((l) => l.schluessel)).toEqual([KEY]);
    expect(frag("Welche Leistungsnachweise fehlen beim Bahnhof Muster in KW 50?").laedt).toBeUndefined();
  });
  it("was fehlt : Regel, Schichten, Belege, Quellen", () => {
    const t = alles(frag(FRAGE, mit(lesung([S("a", "2026-12-08", "abgelehnt"), S("b", "2026-12-09", "fehlt"), S("c", "2026-12-09", "fehlt")], 5, ["d7", "k1"]))));
    expect(t).toContain("3 Schichten haben noch keinen angenommenen Nachweis, von 5."); expect(t).toContain("Mittwoch, 09.12.2026: 2 Schichten, kein Nachweis da"); expect(t).toContain("Nachweis abgelehnt");
    expect(t).toContain("Regel: Jede bestätigte Schicht"); expect(t).toContain("Gefunden für diese Schichten: LN-7 und 1 Nachweis ohne Nummer."); expect(t).toMatch(/Gelesen: Wochenplan, Leistungsnachweise/); expect(t).not.toMatch(/state:|Nicht gelesen/);
  });
  it("eine Quelle fehlt : nichts wird behauptet, und sie steht beim Namen", () => {
    const e = frag(FRAGE, mit(lesung([], 0, [], ["state:dokumente"]))), t = alles(e);
    expect(e.antwort.kopf).toContain("Das kann ich nicht sicher sagen, es ist nicht alles gelesen."); expect(t).toContain("Nicht gelesen: Dokumente."); expect(t).not.toContain("kein Nachweis zugeordnet");
  });
  it("alles da ; nur unbestätigt ; nichts im Plan", () => {
    expect(frag(FRAGE, mit(lesung([], 5, ["d7"]))).antwort.kopf).toContain("Alle 5 Schichten haben einen angenommenen Nachweis.");
    expect(frag(FRAGE, mit(lesung([S("a", "2026-12-08", "nicht_bewertet")], 5))).antwort.kopf).toContain("Es fehlt kein Nachweis, aber 1 Schicht ist noch nicht bestätigt, von 5.");
    expect(frag(FRAGE, mit(lesung([], 0))).antwort.kopf).toContain("keine Schicht im Plan");
  });
  it("eine Woche, die noch kommt, fehlt nicht ; ohne Baustelle fragt Wily nach ihr", () => {
    expect(frag("⇢ln-f1 woher : Woher weißt du, welche Leistungsnachweise für Bahnhof Muster in KW 52 fehlen?", setze("lnDeckung|Bahnhof Muster|2026-12-21|2026-12-16", null)).antwort.kopf).toContain("kommen noch");
    expect(frag("⇢ln-f1 woher : Woher weißt du, welche Leistungsnachweise fehlen?").antwort.kopf).toContain("Nenn mir die Baustelle");
  });
  it("« Woher weißt du das? » gleich danach : dieselbe Rechnung ; nach einer anderen Frage wie bisher", () => {
    const G = (id) => ({ satz: "x", stand: { ...frag("Welche Leistungsnachweise fehlen beim Bahnhof Muster in KW 50?").frageStand, id }, kopf: "x", zeilen: [], quelle: "Wochenplan", personen: [], orte: [] }), o = { woerter: {}, jetzt: new Date("2026-12-16T10:00:00"), drole: "lnb" };
    for (const q of ["Woher weißt du das?", "wie hast du das geprüft", "Welche Dokumente hast du dafür geprüft?"]) expect((folgeLesen(q, G("ln-f1"), o) || {}).satz, q).toBe("Woher weißt du, welche Leistungsnachweise für Bahnhof Muster in KW 50 fehlen?");
    expect((folgeLesen("Woher weißt du das?", G("ln-f2"), o) || {}).satz).toBeUndefined();
  });
  it("ohne den LN-Schirm bleibt die Antwort von gestern", () => {
    const w = mit(lesung([], 5)); expect(frag(FRAGE, w, "projektmanager").antwort.kopf).not.toContain("Alle 5"); expect(frag(FRAGE, w, "fuhrpark").refus.code).toBe("kein_recht");
  });
});
