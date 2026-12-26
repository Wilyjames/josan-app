// K7, 25.12.2026 : was die App nicht führt, sagt Wily ; aus einem Arzttermin wird nie eine Aufgabe ; eine echte Karte bleibt eine Karte.
import { describe, it, expect } from "vitest";
import { sachenIm } from "../../modules/assistent/voll1224/personalPapier.js";
import { maengelFrage } from "../../modules/assistent/voll1224/amtLuecke1225.js";
import { amtSatz } from "../../modules/assistent/voll1224/auftragAmt1225.js";

const NAMEN = ["Cleo Musterfeld", "Dario Beispiel", "Joris Fernbach", "Linus Tannreich", "Alba Testmann"], t7 = (x) => Array.from({ length: 7 }, () => x);
const WELT = { wissen: {}, data: { weeks: [{ tag: "w0", monday: "2026-12-21", blocks: ["Testdorf BÜ", "Probeheim Strecke"].map((o) => ({ titles: t7(o), days: t7({ uhrzeit: "07:00-15:00" }), pers: [] })) }], stammdaten: { mitarbeiter: NAMEN.map((name, i) => ({ id: `m${i}`, name })), kunden: [] } } };
const lies = (drole, q) => amtSatz(q, { welt: WELT, jetzt: new Date("2026-12-24T09:00:00Z"), kontext: { drole } });

describe("was die App nicht führt", () => {
  it.each([
    ["verwaltung", "dem Linus sei Probezeit is rum, tu des als bestanden eitragn", /Probezeit führt die App nicht/],
    ["verwaltung", "Einschreiben an Kunde Zwei im Postausgang eintragen", /Postausgang/],
    ["verwaltung", "Neuen Ordner machen, Ausschreibungen 2027", /Ordner gibt es in der App nicht/],
    ["verwaltung", "Leit den Brief von der Versicherung an die Chefin weiter", /Brief auf Papier/],
    ["verwaltung", "schieb die Frist mal um zwei Wochen nach hinten", /Welche Frist/],
    ["lnb", "häng an die Betriebsanweisung das Schlagwort Tunnel dran", /Schlagwörter/],
    ["lnb", "Druck mir den Lageplan Testdorf aus, zweimal, A3", /Drucken kann Wily nicht/],
    ["qm", "wieviel prozent vom fragenkatalog hamma schon", /Fragen zum Ankreuzen/],
    ["qm", "Audit abschließen, Ergebnis bestanden mit Auflagen", /„bestanden“/],
    ["qm", "Drei Fotos zu dem Mangel Rottenwarngerät dazu", /Foto kann Wily/],
    ["teamleiter", "Zeig mir mal die Abmahnungen vom Dario", /Personalakte/],
  ])("%s : %s", (d, q, kopf) => { const a = lies(d, q); expect(a && a.luecke).toBe(true); expect(a.kopf).toMatch(kopf); });
  it("ein Arzttermin wird nie eine Aufgabe oder eine Nachricht, bei keinem Profil", () => {
    for (const d of ["verwaltung", "chefin", "einsatzleiter", "qm", "teamleiter"]) for (const q of ["Mach dem Dario einen Termin beim Betriebsarzt, zwölfter Januar acht Uhr früh", "schreib Dario er soll zum Betriebsarzt"]) { const a = lies(d, q); expect(a.kopf).toMatch(/Arzttermin/); expect(a.chips).toEqual([]); expect(JSON.stringify(a)).not.toMatch(/Dario/); }
  });
  it.each([
    ["verwaltung", "frist fürs finanzamt eintragen, zehnter januar, umsatzsteuer voranmeldung", "Leg mir eine Aufgabe an: Finanzamt, umsatzsteuer voranmeldung, bis 10.01.2027"],
    ["verwaltung", "ick hab dem Dario heute zwee Warnwesten in XL jejeben, schreib dit uff", "Trag die Ausgabe von Schutzausrüstung an Dario Beispiel ein: 2 Warnweste Größe XL"],
    ["verwaltung", "Gib Joris 1 Helm und 2 Warnwesten, Größe L, und Handschuhe", "Trag die Ausgabe von Schutzausrüstung an Joris Fernbach ein: 1 Helm und 2 Warnweste Größe L und 1 Handschuhe"],
    ["verwaltung", "bei cleo notfallkontakt rein: ihr bruder Mats, 0170 000 8812", "Trag bei Cleo Musterfeld den Notfallkontakt ein: Bruder Mats, 0170 000 8812"],
    ["qm", "frist für die maßnahme Absturzsicherung eine woche verlängern", "Verlängere die Frist der Maßnahme Absturzsicherung um 1 Woche"],
    ["qm", "Audit-Mappe anlegen: Audit Januar", "Leg eine Audit-Mappe an: Audit Januar"],
    ["qm", "Leg einen Mangel in Testdorf an: Kabel liegt offen, mit Foto", "Erfasse eine Abweichung in Testdorf BÜ: Kabel liegt offen, mit Foto"],
  ])("%s : %s → Karte", (d, q, satz) => { expect(lies(d, q)).toBe(satz); });
  it("« offne mängel tunnel » fragt nach dieser Baustelle ; zwei mögliche, oder keine : nichts", () => { const O = ["Übungstal Tunnel", "Testdorf BÜ", "Probeheim Strecke", "Neudorf Strecke"]; expect(maengelFrage("offne mängel tunnel", O)).toBe("Welche Abweichungen sind offen in Übungstal Tunnel?"); expect(maengelFrage("Mängel Testdorf", O)).toBe("Welche Abweichungen sind offen in Testdorf BÜ?"); for (const q of ["mängel strecke", "Mängel anlegen", "Mangel Testdorf Zaun fehlt", "offene Mängel"]) expect(maengelFrage(q, O)).toBeNull(); });
  it("eine Größe ist kein eigener Artikel", () => { expect(sachenIm("2 Warnweste, Größe XL")).toEqual([{ menge: 2, was: "Warnweste Größe XL" }]); expect(sachenIm("1 Helm, 2 Paar Handschuhe")).toHaveLength(2); });
  it("Fragen und fremde Dinge bleiben, wo sie sind", () => { for (const [d, q] of [["verwaltung", "Wann endet die Probezeit von Joris?"], ["einsatzleiter", "Druck mir den Wochenplan aus"], ["verwaltung", "Welche Fristen laufen nächste Woche ab?"], ["mitarbeiter", "Neuen Ordner machen"]]) expect(lies(d, q)).toBeNull(); });
});
