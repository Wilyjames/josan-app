// S1 26.12.2026 — der Satz, der nur mit dem davor einen Sinn hat (gespraech1226.js). Alles erfunden. Jede Zeile : was dasteht, was gesagt wird, was daraus wird.
import { describe, expect, it } from "vitest"; import { gespraech } from "../../modules/assistent/gespraech1226.js";
const P = ["Alba Testmann", "Arvid Brachfeld", "Bruno Probst-Probe", "Cleo Musterfeld", "Dario Beispiel", "Elif Übungsberg", "Enno Sandmark", "Falk Demowski", "Gesa Platzhalter", "Ida Fantasius", "Jaro Erfunden", "Joris Fernbach", "Kira Vorlage", "Oda Skizze", "Piet Entwurf", "Silas Szenario"], O = ["Musterstadt Gbf", "Probeheim Strecke", "Testdorf BÜ", "Übungstal Tunnel", "Modellingen Hbf"], H = ["Haus Übungsblick", "Pension Probe"];
const woerter = { personen: P, baustellen: O, haeuser: H, projekte: ["Übung Eins", "Übung Zwei"] }, welt = { ma: { stamm: P.map((name) => ({ name })), weeks: [] } }, jetzt = new Date("2026-12-26T09:00:00Z");
const A = (text, kopf, zeilen = [], stand = {}) => ({ id: "a", text, e: { frageStand: { id: "x-f1", ...stand } }, f: { art: "antwort", saetze: [{ text: kopf, kopf: true }, ...zeilen.map((t) => ({ text: t }))], gesten: [] } });
const K = (satz, stand = "offen") => ({ id: "k", text: satz, befehl: { auftrag: { id: "x" }, buero: { id: "x", satz } }, stand, ...(stand === "lauf" ? { lauf: { ok: true } } : {}) });
const sag = (faden, q, drole = "einsatzleiter") => gespraech(q, { faden, welt, kontext: { drole }, jetzt, woerter }), satz = (...a) => (sag(...a) || {}).satz || null, kopf = (...a) => { const r = sag(...a); return r && r.f ? r.f.saetze.map((s) => s.text).join(" | ") : null; };
const FREI = A("Wer ist am Montag frei?", "Am Montag, 28. Dezember sind 11 Personen eingeplant und 3 frei.", ["Gesa Platzhalter", "Ida Fantasius", "Joris Fernbach"]), WAGEN = A("Wer fährt Kombi 3?", "KW 52: XX-UE 102 (Kombi 3 (Übung)) fährt mit Arvid Brachfeld.");
const FEHLT = A("Was fehlt im Lager?", "Ab heute 2 Artikel fehlen", ["Absperrbake (Übung), Testdorf BÜ: es fehlen 8 Stück", "Handlampe (Übung), Probeheim Strecke: es fehlen 3 Stück"], { id: "mat-f1" }), GITTER = A("und Absperrgitter?", "Absperrgitter (Übung) 30 Stück im Bestand", ["Ausgegeben: 10 Stück"], { id: "mat-f12", artikel: "absperrgitter" });
const LN = A("und vom Dienstag?", "Musterstadt Gbf, Dienstag, 22.12.2026: Der Leistungsnachweis ist angenommen (1 Tag).", [], { id: "ln-f2", baustelle: "Musterstadt Gbf" }), PENSION = A("Wer schläft in der Pension Probe?", "Pension Probe 2 Personen wohnen dort am 26.12.2026", ["Arvid Brachfeld", "Elif Übungsberg"], { haus: "Pension Probe" });
const RECHNUNG = A("Welche Rechnungen sind offen?", "3 Rechnungen sind noch nicht bezahlt", ["Rechnung UE-2 – Probeheim Strecke, 2,00 €: fällig am 15.01.2027", "Rechnung UE-1 – Musterstadt Gbf, 1,00 €: überfällig seit 4 Tagen", "Rechnung UE-3 – Modellingen Hbf, 5,00 €: fällig am 16.01.2027"]);

describe("die Karte, die noch wartet", () => {
  for (const [vorher, q, neu] of [
    ["Gib Enno 100 Euro Vorschuss", "nein, 150", "Gib Enno 150 Euro Vorschuss"], ["Gib Enno 100 Euro Vorschuss", "ne, nur 80", "Gib Enno 80 Euro Vorschuss"], ["Verschieb die Schicht in Testdorf am Dienstag auf 7 Uhr", "nein, auf 8", "Verschieb die Schicht in Testdorf am Dienstag auf 8 Uhr"],
    ["Bestell 20 Handlampen nach", "nein, 30", "Bestell 30 Handlampen nach"], ["Uns fehlen zwei Absperrgitter", "nein, drei", "Uns fehlen drei Absperrgitter"], ["Kastenwagen 1 hat einen Platten", "nein, der 2er", "Kastenwagen 2 hat einen Platten"],
    ["Schick Enno Sandmark eine Nachricht: Du sollst morgen früher kommen.", "um 6", "Schick Enno Sandmark eine Nachricht: Du sollst morgen früher kommen, um 6 Uhr"],
  ]) it(`${vorher} → ${q}`, () => { const k = K(vorher), r = sag([k], q); expect(r.satz).toBe(neu); expect(r.statt).toBe(k); });
  it("doch nicht : die Karte ist weg", () => expect(sag([K("Bestell 20 Handlampen nach")], "doch nicht").nein).toBeTruthy());
  it("zwei Zahlen : Wily rät nicht", () => expect(sag([K("Gib 5 Absperrgitter und 3 Lampen nach Testdorf BÜ")], "nein, 4").f.saetze[0].text).toMatch(/noch unverändert/));
  it("den anderen, zwei möglich : gefragt", () => { const r = sag([FREI, K("Plane Gesa Platzhalter am 28.12.2026 in Testdorf BÜ ein")], "nein, den anderen"); expect(r.f.vorschlaege.map((v) => v.text)).toEqual(["Ida Fantasius", "Joris Fernbach"]); });
  it("und auch am Mittwoch", () => expect(satz([K("Verschieb die Schicht in Testdorf am Dienstag auf 8 Uhr")], "und auch am Mittwoch")).toBe("Verschieb die Schicht in Testdorf am Mittwoch auf 8 Uhr"));
  it("dasselbe an Alba, nicht die Antwort von Wily", () => expect(satz([K("Schick Enno Sandmark eine Nachricht: Komm um 6.")], "schick das auch an Alba")).toBe("Schick Alba Testmann eine Nachricht: Komm um 6."));
});
describe("schon getan : zurück", () => { for (const q of ["doch wieder rein", "zurück damit", "doch nicht", "nimm das wieder zurück", "das war falsch"]) it(q, () => expect(satz([K("Nimm Gesa Platzhalter am 30.12.2026 aus dem Plan", "lauf")], q)).toBe("Mach das rückgängig")); });
describe("der Auftrag über das, was dasteht", () => {
  for (const [f, q, neu, d] of [
    [[FREI], "Setz die erste in Testdorf ein", "Setz Gesa Platzhalter am 28.12.2026 in Testdorf ein"], [[WAGEN], "gib ihn Silas", "Gib Silas Szenario den Kombi 3", "fuhrpark"], [[WAGEN], "gib das Ida ab Montag", "Gib Ida Fantasius den Kombi 3 ab Montag", "fuhrpark"],
    [[GITTER], "gib 5 davon nach Testdorf", "gib 5 Absperrgitter nach Testdorf", "material"], [[GITTER], "bestell davon 20", "bestell 20 Absperrgitter", "material"], [[PENSION], "verlänger das um eine Woche", "verlänger den Vertrag von Pension Probe um eine Woche", "unterkunft"], [[PENSION], "bring Oda dort unter", "bring Oda in Pension Probe unter", "unterkunft"],
    [[LN], "nimm ihn an", "Nimm den Leistungsnachweis von Musterstadt Gbf vom 22.12.2026 an", "lnb"], [[LN], "mahn die an", "Mahn die fehlenden Leistungsnachweise von Musterstadt Gbf am 22.12.2026 an", "lnb"],
  ]) it(q, () => expect(satz(f, q, d)).toBe(neu));
  it("zwei Artikel : gefragt", () => expect(sag([FEHLT], "bestell davon 20", "material").f.vorschlaege.map((v) => v.frage)).toEqual(["bestell 20 Absperrbake", "bestell 20 Handlampe"]));
  it("bis Freitag gehört zum Auftrag davor", () => expect(satz([{ ...A("Leg eine Aufgabe an für Ida: Angebot prüfen", "Ida Fantasius hat keine Aufgabenliste in der App."), e: {} }], "bis Freitag", "chefin")).toBe("Leg eine Aufgabe an für Ida: Angebot prüfen, bis Freitag"));
});
describe("die kurze Frage", () => {
  const ALBA = A("Wo ist Alba am Montag?", "Montag, 28.12.2026: Alba Testmann, Musterstadt Gbf, 07:00–15:00, als 100 SI."), CLEO = { ...A("und Cleo?", "Montag, 28.12.2026: Cleo Musterfeld, Probeheim Strecke, 07:00–15:00, als 100 SI."), satz: "und Cleo Musterfeld?" };
  it("und Cleo, und am Dienstag", () => expect(satz([ALBA, CLEO], "und am Dienstag?")).toBe("Wo ist Cleo Musterfeld am Dienstag?"));
  it("und Bus 5", () => expect(satz([WAGEN], "und Bus 5?", "fuhrpark")).toBe("Wer fährt Bus 5?"));
  it("und letzten", () => expect(satz([A("Wie viel Umsatz haben wir diesen Monat?", "Dezember 2026 3,00 € Umsatz", [], { zeit: { genannt: "monat", monat: "2026-12" } })], "und letzten?", "chefin")).toBe("Wie viel Umsatz haben wir letzten Monat?"));
  it("und die Verwaltung", () => expect(satz([A("Welche Rechte hat der Fuhrpark?", "Fuhrpark sieht 26 Bereiche und schreibt in 12.")], "und die Verwaltung?", "master")).toBe("Welche Rechte hat die Verwaltung?"));
  it("und wer die wenigsten", () => expect(satz([A("Wer hat die meisten Überstunden?", "November 2026: Alba Testmann 12 Stunden.")], "und wer die wenigsten?", "chefin")).toBe("Wer hat die wenigsten Überstunden?"));
  it("wer genau", () => expect(kopf([PENSION], "wer genau?")).toBe("Arvid Brachfeld und Elif Übungsberg. | Arvid Brachfeld | Elif Übungsberg"));
  it("die älteste, die teuerste", () => { expect(kopf([RECHNUNG], "die älteste?")).toMatch(/^Rechnung UE-1/); expect(kopf([RECHNUNG], "die teuerste?")).toMatch(/^Rechnung UE-3/); });
  it("wie viel zusammen", () => expect(kopf([RECHNUNG], "wie viel zusammen?")).toMatch(/^Zusammen sind es 8,00 €/));
  it("wer von beiden hat mehr", () => expect(kopf([A("a b c", "Dezember 2026: Alba Testmann 172,5 Stunden."), A("und Cleo?", "Dezember 2026: Cleo Musterfeld 160 Stunden.")], "wer von beiden hat mehr?", "lohn")).toMatch(/^Alba Testmann: 172,5 Stunden\. \| Cleo Musterfeld: 160 Stunden\. Der Unterschied ist 12,5 Stunden/));
  it("wer springt für ihn ein : zwei krank, gefragt", () => expect(sag([A("Wer ist krank?", "2 Personen sind krank gemeldet", ["Piet Entwurf: 23.12.2026 bis 27.12.2026", "Dario Beispiel: 25.12.2026 bis 29.12.2026"])], "wer springt für ihn ein?", "chefin").f.vorschlaege[0].frage).toBe("Wer kann für Piet Entwurf heute einspringen?"));
});
describe("kein Bezug : der Satz geht seinen Weg", () => { for (const q of ["Wer ist morgen krank?", "Schreib Enno: Komm um 6", "Trag Bruno für Dienstag krank ein", "Gib Enno 100 Euro Vorschuss", "danke", "ja"]) it(q, () => expect(sag([FREI], q)).toBe(null)); it("ohne Faden", () => expect(sag([], "gib ihn Silas")).toBe(null)); });
