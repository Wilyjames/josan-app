// S2 26.12.2026 — aus den 335 Fragen der Leitung (Z0), noch einmal in der App gespielt : was danach noch daneben ging. Alle Namen erfunden.
import { beforeAll, describe, expect, it } from "vitest"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { KARTE, laden, lauf } from "../ma2-sprache-1224/_lauf.js"; import { unterwegs } from "../../modules/assistent/unterwegs.js";
import { zweiBitten } from "../../modules/assistent/voll1224/zweiAuftraege1225.js"; import { antwortLuecke } from "../../modules/assistent/voll1224/antwortTraegt1225.js"; import { zweiterOrt } from "../../lib/assistent/zweiterOrt1226.js"; import { zweiFragen } from "../../lib/assistent/zweiFragen1225.js"; import { kalenderFrage } from "../../lib/assistent/kalenderTag1226.js"; import { fremdesWort } from "../../modules/assistent/voll1224/fremdWort1225.js";
import { fragenTuerLaden } from "../../lib/assistent/wissen/fragen/tuer.js";
await fragenTuerLaden();   // A5 26.12 : der Wortschatz kommt mit dem Katalog, wie in der App kurz nach dem Feld
const blk = (t) => ({ titles: Array(7).fill(t) }), jetzt = new Date("2026-12-26T10:00:00+01:00"), W = { fragen: {}, wissen: { r_fuhrpark: { fahrzeuge: [["Kombi 3", "XX-UE 103"], ["Kombi 4", "XX-UE 104"]].map(([name, kennzeichen], i) => ({ id: `f${i}`, name, kennzeichen })) }, r_material: { inventar: [], bewegungen: [] } }, file: {},
  data: { stammdaten: { mitarbeiter: ["Alba Testmann", "Bruno Probst-Probe", "Enno Sandmark"].map((name, i) => ({ id: `m${i}`, name })), kunden: [{ id: "k1", name: "Kunde Zwei" }, { id: "k2", name: "Kunde Drei" }] }, weeks: ["2026-12-28", "2026-12-21"].map((monday, i) => ({ monday, tag: `W${1 - i}`, blocks: [blk("Musterstadt Gbf"), blk("Testdorf BÜ")] })) } };
beforeAll(async () => { schalterLeserSetzen(() => KARTE); await laden(); });
const satz = (q, drole = "chefin") => { const u = unterwegs(q, { welt: W, kontext: { drole, person: { name: "Muster" } }, faden: [], jetzt }); return (u && u.satz) || q; };
describe("die Frage kommt an", () => {
  it.each([["chefin", "wer sammelt denn die meisten plusstunden an bei uns", "koo-f7", "Stundenkonto"], ["einsatzleiter", "zweitschlüsel kombi 3 wo is der", "koo-f7", "Zweitschlüssel"], ["einsatzleiter", "wer hat di den weitestn weg zur baustelle", "koo-f7", "weitesten Weg"], ["chefin", "Will der Kunde in Musterstadt ab Januar mehr Leute haben als jetzt?", "plan-f45", "Baustelle"], ["einsatzleiter", "muster stadt güterbahnhof war da gestern jemand vom kunden da hat einer was aufgeschrieben", "koo-f7", "Kunden"], ["einsatzleiter", "wer war zuletzt am lager u was hat er mitgnommen", "mat-f23", ""], ["chefin", "Wie viel Prozent vom Umsatz gehen dieses Jahr für Löhne drauf?", "wi-f35", ""]])("%s : %s", (d, q, id, wort) => { const e = lauf(q, d, W); expect(e.ziel[0]).toBe(id); expect(e.text).toContain(wort); });
  it("« Kunde Zwei, äh nein, Kunde Drei » : nur der zweite", () => { const s = satz("mit kunde zwei äh nein kunde drei was haben wir mit dem dieses jahr umgesetzt"); expect(s).toContain("kunde drei"); expect(s).not.toContain("kunde zwei"); });
  it("« miteinander » und « überstd » sind keine Sachen", () => { for (const q of ["und gestern wie viel stunden ham mer da gmacht alle miteinander", "sverre überstd stand jetzt?"]) expect(fremdesWort(q, []), q).toBe(""); });
});
describe("ein Tag mit Namen", () => {
  it.each([["auf welchen wochentag fällt denn eigentlich der dreikönigstag", "Dreikönigstag 2027-01-06"], ["der karfreitag nächstes jahr wann ist denn der", "Karfreitag 2027-03-26"], ["Wann ist Rosenmontag 2027?", "Rosenmontag 2027-02-08"], ["Wann ist Pfingstmontag?", "Pfingstmontag 2027-05-17"], ["wann ist christi himmelfahrt", "Christi_Himmelfahrt 2027-05-06"]])("%s", (q, soll) => expect(kalenderFrage(q, jetzt)).toBe(`⇢koo-f7 #kalendertag ${soll}`));
  it("wer an dem Tag arbeitet oder frei hat, ist eine andere Frage", () => { for (const q of ["Wer arbeitet an Karfreitag?", "der rosen montag nächstes jahr hat da schon einer frei haben wollen", "Trag Karfreitag als frei ein", "Wann ist die nächste Schicht nach Silvester?"]) expect(kalenderFrage(q, jetzt), q).toBe(""); });
  it("die Antwort nennt Tag, Feiertag und Plan", () => { const e = lauf("der karfreitag nächstes jahr wann ist denn der", "chefin", W); expect(e.text).toMatch(/Karfreitag ist am Freitag, 26\.03\.2027/u); expect(e.text).toContain("Feiertag"); });
});
describe("der Tagesbericht der Baustelle", () => {
  it.each([["einsatzleiter", "Musterstadt tagesbericht von gestern da oder fehlt der"], ["einsatzleiter", "welche tages berichte fehlen mir denn noch von dieser woche"], ["einsatzleiter", "wo fehlen mir denn noch tages berichte von dieser woche"]])("%s : %s", (d, q) => expect(satz(q, d)).toContain("dok-f9"));
  it.each([["chefin", "Welche Tagesberichte fehlen diese Woche?"], ["qm", "Welche Tagesberichte fehlen diese Woche?"]])("%s : %s bleibt der Bericht des Büros", (d, q) => expect(satz(q, d)).toContain("koo-f22"));
});

describe("der zweite Name gilt, der Tag geht mit", () => {
  const N = ["Musterstadt Gbf", "Testdorf BÜ", "Alba Testmann", "Bruno Probst-Probe"];
  it.each([["bei test dorf nein quatsch muster stadt güterbahnhof wie viel schichten kommen da noch", "bei muster stadt güterbahnhof wie viel schichten kommen da noch"], ["wo ist die alba äh nein der bruno heute", "wo ist die bruno heute"], ["nein, nicht in Testdorf", "nein, nicht in Testdorf"], ["hat Alba nein gesagt", "hat Alba nein gesagt"], ["Alba, nein danke", "Alba, nein danke"]])("%s", (a, b) => expect(zweiterOrt(a, N)).toBe(b));
  it("« am Montag … und wie viele Plätze sind da noch »", () => { expect(zweiFragen("wer nimmt denn am montag den piet mit nach probeheim und wie viel plätz sin da noch im auto")[1]).toBe("Wie viel plätz sin da noch im auto am Montag?"); expect(zweiFragen("Wer arbeitet am Montag und wie viele Leute fehlen nächste Woche?")[1]).toBe("Wie viele Leute fehlen nächste Woche?"); });
});

describe("zwei Fragen, und eine Berichtigung in der Antwort", () => {
  const o = { welt: W, kontext: { drole: "einsatzleiter", person: { name: "Muster" } }, jetzt };
  it("der Tag der ersten Frage geht in die zweite mit", () => { const z = zweiBitten("wer nimmt denn am montag die alba mit nach testdorf und wie viel plätz sin da noch im auto", o); expect(JSON.stringify(z)).toMatch(/im auto[^"]*28\.12\.2026|im auto[^"]*montag/i); });
  it("« und ist das bei uns ein Feiertag » bleibt bei der ersten", () => expect(zweiBitten("sag mir mal auf welchen wochentag fällt der dreikönigstag und ist das bei uns ein feiertag", o)).toBeNull());
  it("der falsche Name und der falsche Tag fehlen der Antwort nicht", () => { const l = (q, a) => (antwortLuecke(q, a, { welt: W, jetzt }) || {}).text || ""; expect(l("am siebten äh am achten januar brauchen wir da mehr leute", "Freitag, 08.01.2027: Es fehlt niemand.")).toBe(""); expect(l("bei test dorf nein quatsch muster stadt wie viel schichten kommen da noch", "Ab morgen auf Musterstadt Gbf 11 Schichten")).toBe(""); expect(l("hat sich der kunde von testdorf dieses jahr beschwert", "Es ist keine Reklamation offen.")).toBe(""); expect(l("wie viele leute sind in testdorf", "Heute arbeiten 11 Personen.")).toContain("Testdorf"); });
});

describe("dieselbe Frage, dieselbe Rechnung in jedem Profil", () => {
  const ALLE = ["chefin", "teamleiter", "einsatzleiter", "projektmanager", "qm", "lohn", "verwaltung", "fuhrpark", "material", "statistiker", "lnb", "unterkunft", "kraftstoff"];
  it.each(["wie viele nächte hat Alba gearbeitet", "was hat Enno letzte woche gemacht", "wer hat zwei schichten hintereinander", "wie viele schichten hatte Alba im november", "welche schicht ist die längste", "welche Schichten sind die längste"])("%s", (q) => { for (const d of ALLE) expect(satz(q, d), d).toContain("plan-f50"); });
  it.each([["fuhrpark", "Wer fährt am Montag den Kombi 3?"], ["material", "Was hat Enno an Material?"], ["unterkunft", "Wer wohnt am Montag in der Pension?"]])("%s : %s bleibt im eigenen Fach", (d, q) => expect(satz(q, d)).not.toContain("plan-f50"));
});
