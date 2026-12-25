// Z0 (24.12.2026) — ein Auftrag, den Wily nicht kann, bekommt nie eine Auskunft, als wäre er getan. Sätze der Prüfung, Namen erfunden.
import { describe, it, expect } from "vitest";
import { istAenderungsauftrag, auftragEhrlich, NICHTS_GETAN } from "../auftragOffen1224.js";
const CH = { drole: "chefin" }, wissen = (kopf, mehr = {}) => ({ erkannt: true, frage: "wissen:frage_x", refus: null, antwort: { art: "wissen", gemessen: true, kopf, zeilen: [{ text: "eine Zeile" }], ...mehr } });

describe("Auftrag oder Frage", () => {
  for (const s of ["Setz Projekt Übung Eins auf abgeschlossen.", "storno die letzte rechnung an infrago da stimmt der betrag nich", "urlaub piet ablehnen da sin schon drei weg", "bitte lösch den Vorschuss von Joris wieder", "3 leuchten geklaut worden, trag das ein", "kannste den sverre krank eintragen für heute", "zahlungsziel fwd auf 14 tage runter", "Exportier mir die Mitarbeiterliste mit Telefonnummern.", "alba kommt heut nacht nich, such mir wen und setz den gleich rein"]) it(`Auftrag : ${s}`, () => expect(istAenderungsauftrag(s)).toBe(true));
  for (const s of ["Wer hat gestern etwas geändert?", "wer muss noch stunden eintragen", "zeig mir den plan von morgen", "Plan von § heute", "wann läuft der tüv ab", "bus 5 was kostet die reparatur", "sag mir wer frei ist", "rechnungen offen", "Wie kann ich eine Schicht löschen?", "mach mir ne liste wer urlaub hat", "überstunden dezember", ""]) it(`keiner : ${s}`, () => expect(istAenderungsauftrag(s)).toBe(false));
});

describe("die Antwort", () => {
  it("zuerst « nichts geändert », dann was gefunden ist ; keine Karte « Was jetzt? »", () => {
    const a = auftragEhrlich("Setz Projekt Übung Eins auf abgeschlossen.", wissen("Projekt Übung Eins: läuft bis 22.02.2027.", { jetzt: [{ tun: "x" }] }), CH).antwort;
    expect(a.kopf).toBe(NICHTS_GETAN); expect(a.zeilen.map((z) => z.text)).toEqual(["Dazu steht in der App: Projekt Übung Eins: läuft bis 22.02.2027."]); expect(a.jetzt).toBeUndefined();
  });
  it("auch eine Frage, die ein Blatt will, bekommt den Knopf ; « Wie speichere ich als PDF? » nicht", () => { const w = (q) => auftragEhrlich(q, { antwort: { kopf: "1 Abweichung.", gemessen: true } }, { drole: "qm" }).alsDatei;
    for (const q of ["Welche Abweichungen gab es im 4. Quartal, als PDF?", "Wie viele Abweichungen gab es, für Excel?", "Wer ist im Januar abwesend, als PDF?"]) expect(w(q), q).toBe(true); for (const q of ["Wie speichere ich das als PDF?", "Welche Abweichungen gab es?"]) expect(w(q), q).toBeUndefined(); });
  it("eine Datei : die Antwort bleibt ganz, und der Knopf kommt dazu", () => { const e = auftragEhrlich("mach mir die stundenliste als pdf fertig und schick das", wissen("144 Std."), CH); expect(e.alsDatei).toBe(true); expect(e.antwort.kopf).toBe("144 Std."); expect(e.antwort.zeilen.map((z) => z.text)).toEqual(["eine Zeile"]); });
  it("Fragen, Rückfragen, Absagen, Laden, « führt die App nicht » und die App des Mitarbeiters bleiben, wie sie sind", () => {
    const e = wissen("Es sind 3."), bleibt = (s, x, k = CH) => expect(auftragEhrlich(s, x, k)).toBe(x), S = "Lösch den Vorschuss von Joris";
    bleibt("Wie viele sind es?", e); bleibt(S, e, null); bleibt(S, { ...e, laedt: [{}] }); bleibt(S, wissen("Wen meinst du?", { rueckfrage: true })); bleibt(S, wissen("Tankkarten führt die App nicht.")); bleibt(S, { erkannt: true, refus: { code: "kein_recht", text: "x" }, antwort: null });
  });
  it("nicht erkannt : der Satz sagt, dass nichts geändert ist ; der Kode bleibt für das Lernen", () => { const e = auftragEhrlich("Lösch den Vorschuss von Joris", { erkannt: false, antwort: null, refus: { code: "nicht_erkannt", text: "Diese Frage kenne ich nicht." } }, CH); expect(e.refus.code).toBe("nicht_erkannt"); expect(e.refus.text).toBe(NICHTS_GETAN); });
});
