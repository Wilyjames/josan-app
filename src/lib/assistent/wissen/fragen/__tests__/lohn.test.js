// S1-FRAGEN · Lohn : les points de la clôture, jamais une paie. Noms inventés.
import { describe, it, expect } from "vitest";
import { fragenStellen } from "../index.js";
import { welt } from "./welt.js";

const frag = (t, w = welt(), drole = "chefin") => fragenStellen(t, { drole, person: { name: "Muster Chefin" } }, w);
const kopf = (t, w) => frag(t, w).antwort.kopf;
const text = (e) => [e.antwort.kopf, ...e.antwort.zeilen.map((z) => z.text), e.antwort.grenze || ""].join("\n");
const mitGeld = /€|\bEuro\b|\d ?%/;

describe("S1-FRAGEN · Lohn", () => {
  it("lohn-f1: was im Monat auffällt", () => {
    const e = frag("Prüfe den Dezember."); expect(e.antwort.kopf).toContain("Dezember 2026: 4 Punkte fallen auf");
    expect(text(e)).toContain("1 Ist-Zeit ist nicht entschieden"); expect(e.antwort.grenze).toContain("Prüfassistent");
    expect(kopf("Prüfe den Oktober.")).toContain("steht keine Schicht");
  });
  it("lohn-f2: was den Abschluss aufhält", () => {
    expect(text(frag("Was blockiert den Abschluss des Monats?"))).toContain("der Abschluss geht ab 01.01.2027");
    expect(kopf("Warum können wir November nicht abschließen?")).toBe("November 2026 ist schon geschlossen, seit 05.12.2026.");
  });
  it("lohn-f3: eine Person, ohne Gesundheit", () => {
    const t = text(frag("Was blockiert die Abrechnung von Beispiel Ben?")); expect(t).toContain("Sipo-Schein (abgelaufen 01.12.2026)"); expect(t).toContain("Es fehlt: ein weiterer Nachweis"); expect(t).not.toMatch(/GEHEIM/);
    expect(text(frag("Was blockiert die Abrechnung von Max Muster?"))).toContain("K-2026-12-001");
    expect(frag("Was blockiert die Abrechnung einer Person?").antwort.rueckfrage).toBe(true);
    expect(frag("Was blockiert die Abrechnung von Beispiel Ben?", welt({ tot: ["verwaltung"] })).antwort.grenze).toContain("konnte ich nicht lesen");
  });
  it("lohn-f4: fehlende Ist-Zeiten der Woche", () => { expect(kopf("Ist-Zeiten KW 50 komplett?")).toContain("2 Ist-Zeiten fehlen von 1 Person, 1 ist noch nicht entschieden"); });
  it("lohn-f5: Zuschläge nur als Regel", () => {
    const e = frag("Erkläre mir die Zuschläge von Beispiel Ben."); expect(e.antwort.kopf).toContain("gehen 5 über Nacht"); expect(text(e)).not.toMatch(mitGeld); expect(e.antwort.grenze).toContain("Modul Lohn");
  });
  it("lohn-f6: Ist unter Plan ohne Entscheidung", () => {
    expect(text(frag("Wer hat Ist unter Plan ohne genannten Grund?"))).toContain("Max Muster: Dienstag, 08.12.2026, Bahnhof Muster, 60 Minuten weniger");
  });
  it("lohn-f7: Belege, Abwesenheiten nur als Zahl", () => {
    const w = welt(); w.antraege.push({ id: "x1", typ: "krank", name: "Anna Musterfrau", maId: "m3", von: "2026-12-14", bis: "2026-12-15", status: "genehmigt", createdAt: "2026-12-14T06:00:00Z" });
    const t = text(frag("Welche Belege fehlen für die Abrechnung?", w)); expect(t).toContain("Tankbeleg: Beispiel Ben, 14.12.2026"); expect(t).toContain("1 Bescheinigung zu einer Abwesenheit"); expect(t).not.toMatch(/Anna|krank/i);
    expect(text(frag("Welche Belege fehlen für den Lohn von Anna Musterfrau?", w))).not.toContain("Bescheinigung");
  });
  it("lohn-f8: Überstunden eines Teams aus dem Plan, keine Person", () => {
    const w = welt(); for (const d of w.data.weeks[1].blocks[1].days) if (d.uhrzeit) d.uhrzeit = "20:00-06:00";
    expect(kopf("Wie viele Überstunden hat das Team Gleis Beispiel?", w)).toMatch(/Team Gleis Beispiel, Dezember 2026: \d+(,\d)? h über 8 Stunden/);
    expect(kopf("Wie viele Überstunden hat Max Muster?")).toContain("Arbeitszeitkonto von Max Muster");   // A5 24.12 : das Konto wird gelesen (Quelle lohnAzk), wenn das Profil den Lohn-Monat hat
  });
  it("lohn-f9: Büro und Baustelle", () => { expect(kopf("Was unterscheidet die Büro-Abrechnung von der Baustelle?")).toBe("Die Baustelle rechnet nach Schichten, das Büro nach dem Vertrag."); });
  it("kein Betrag und kein Satz in einer Lohn-Antwort", () => {
    for (const t of ["Prüfe den Dezember.", "Was blockiert den Abschluss des Monats?", "Was blockiert die Abrechnung von Max Muster?", "Welche Belege fehlen für die Abrechnung?", "Überstunden im Dezember"]) expect(text(frag(t)), t).not.toMatch(mitGeld);
  });
});
