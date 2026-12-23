// S1-FRAGEN · Fragen aus der Lohnabteilung, ohne einen Betrag zu lesen. Erfundene Namen. Beträge, Vorschüsse und Abzüge : Josan sagt sie nicht.
import { describe, it, expect } from "vitest";
import { fragenStellen } from "../index.js";
import { schriftlich } from "../../../gesprochen.js";
import { FRAGEN_QUELLEN } from "../../../../../modules/assistent/wissen/fragen-quellen/index.js";
import { welt } from "./welt.js";

const W = { baustellen: ["Bahnhof Muster", "Gleis Beispiel"], personen: ["Max Muster", "Beispiel Ben", "Anna Musterfrau"] };
const frag = (t, w = welt(), drole = "lohn") => fragenStellen(schriftlich(t, W, drole), { drole, person: { name: "Muster Lohn" } }, w);
const text = (e) => [e.antwort.kopf, ...e.antwort.zeilen.map((z) => z.text), e.antwort.grenze || ""].join("\n");
const mit = (name, aendern) => { const w = welt(), e = w.fragen[name]; return { ...w, fragen: new Proxy(w.fragen, { get: (t, k) => (k === name ? { ...e, wert: aendern(e.wert) } : t[k]) }) }; };

const ERWARTET = {
  "lohn-f1": ["Prüfe den Dezember", "Was fällt im Dezember auf?"],
  "lohn-f2": ["Was blockiert den Abschluss?", "Warum können wir nicht abschließen?", "Können wir den Monat abschließen?", "Ist der Monat fertig?", "Wann kann ich den Monat abschließen?", "Ist der November geschlossen?"],
  "lohn-f3": ["Was fehlt noch bei Max Muster für den Lohn?", "Was blockiert die Abrechnung von Max Muster?", "Welcher Vorschuss ist offen?", "Wer hat einen Vorschuss bekommen?", "Welche Abzüge gibt es?", "Warum hat Max Muster weniger bekommen?", "Was verdient Max Muster?"],
  "lohn-f4": ["Welche Stunden sind nicht freigegeben?", "Welche Stunden sind noch offen?", "Wer hat keine Ist-Zeit eingetragen?", "Welche Zeiten muss ich noch prüfen?"],
  "lohn-f6": ["Bei wem weicht die Zeit vom Plan ab?", "Wer hat weniger gearbeitet als geplant?"],
  "lohn-f7": ["Welche Belege fehlen für die Abrechnung?"], "lohn-f8": ["Wer hat Überstunden?"], "plan-f9": ["Wer hat nachts gearbeitet?"],
  "lohn-f10": ["Ist der Export DATEV aktuell?", "Wurde DATEV schon exportiert?", "Wann war der letzte DATEV-Export?"],
  "lohn-f11": ["Wer hat noch keinen Nachweis?", "Für wen fehlt der Stundennachweis?", "Hat Max Muster einen Stundennachweis?"],
  "lohn-f12": ["Welche Klärungen sind offen?", "Hat Max Muster eine offene Klärung?"],
};
describe("Lohn, die Sätze des Alltags", () => {
  for (const [id, saetze] of Object.entries(ERWARTET)) for (const t of saetze) it(`${id}: ${t}`, () => { const e = frag(t); expect(e && e.frageStand.id).toBe(id); expect(text(e)).not.toContain("€"); });
  it("Vorschuss, Abzug, geänderter Betrag: gesagt wird, wo es steht, nie wie viel", () => { for (const t of ["Welcher Vorschuss ist offen?", "Warum hat Max Muster weniger bekommen?"]) { const e = frag(t); expect(e.antwort.gemessen).toBe(false); expect(text(e)).toContain("nenne ich nicht"); expect(text(e)).not.toMatch(/\d/); } });
});

describe("lohn-f10: die DATEV-Datei", () => {
  it("danach geändert: nicht mehr aktuell, mit dem Grund", () => { const e = frag("Ist die DATEV-Datei aktuell?"); expect(text(e)).toContain("Dezember 2026: Die DATEV-Datei ist nicht mehr aktuell.\nBaustelle: abgelegt am 08.12.2026, 13:00 Uhr, 2 Ist-Zeiten haben sich danach geändert, 1 Person war noch ohne Freigabe"); expect(e.antwort.jetzt).toHaveLength(2); });
  it("nichts gefunden: nie „aktuell“ versprochen, die Beträge sind nicht geprüft", () => { const e = frag("Ist die DATEV-Datei aktuell?", mit("lohnExporte", (l) => l.map((d) => ({ ...d, ts: "2026-12-15T12:00:00Z", ohneFreigabe: 0 })))); expect(e.antwort.kopf).toBe("Dezember 2026: Seit der DATEV-Datei habe ich keine Änderung gefunden."); expect(e.antwort.grenze).toContain("prüfe ich nicht"); expect(e.antwort.jetzt).toBeUndefined(); });
  it("keine Datei ; ein geschlossener Monat ; das Büro getrennt", () => {
    expect(frag("Ist die DATEV-Datei aktuell?", mit("lohnExporte", () => [])).antwort.kopf).toBe("Dezember 2026: Es ist keine DATEV-Datei abgelegt.");
    const b = frag("Ist die DATEV-Datei aktuell?", mit("lohnExporte", (l) => [{ ...l[0], kanal: "buero", ohneFreigabe: null }])); expect(text(b)).toContain("Büro: abgelegt am 08.12.2026, 13:00 Uhr, danach keine Änderung gefunden");
  });
  it("Rechte: wer den Lohn-Monat nicht hat, bekommt nichts", () => { for (const t of ["Ist die DATEV-Datei aktuell?", "Für wen fehlt der Stundennachweis?", "Welche Lohn-Klärungen sind offen?"]) expect(frag(t, welt(), "fuhrpark").refus.code, t).toBe("kein_recht"); });
});

describe("lohn-f11 und lohn-f12", () => {
  it("wer noch keinen Stundennachweis hat ; eine Sammeldatei sagt nicht, wer darin steht", () => {
    expect(text(frag("Wer hat noch keinen Nachweis?"))).toContain("Für 2 von 3 Personen ist kein eigener Stundennachweis abgelegt.\nAnna Musterfrau\nBeispiel Ben"); expect(frag("Hat Max Muster einen Stundennachweis?").antwort.kopf).toBe("Dezember 2026: Für Max Muster ist ein Stundennachweis abgelegt.");
    expect(frag("Wer hat noch keinen Nachweis?", mit("lohnExporte", (l) => [...l, { ...l[1], mitarbeiter: "" }])).antwort.grenze).toContain("Sammeldatei");
  });
  it("die Klärungen, ohne ihren Text", () => { const e = frag("Welche Klärungen sind offen?"); expect(text(e)).toContain("2 Lohn-Klärungen sind offen.\nBeispiel Ben, K-2026-11-001, November 2026"); expect(e.antwort.grenze).toBe("Worum es geht, steht nur im Modul Lohn."); });
});

it("die Quelle gibt keinen Inhalt weiter", () => { const q = String(FRAGEN_QUELLEN.lohnExporte); expect(q).not.toMatch(/pruefsumme|inhalt|betrag|datei:/i); });
