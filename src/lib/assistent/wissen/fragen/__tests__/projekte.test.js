// S1-FRAGEN · Projekte : A-Nummer und Baustelle ; Josan nimmt nichts an. Erfundene Namen und Beträge.
import { describe, it, expect } from "vitest";
import { fragenStellen } from "../index.js";
import { welt } from "./welt.js";

const chefin = { drole: "chefin", person: { name: "Muster Chefin" } };
const frag = (t, w = welt(), k = chefin) => fragenStellen(t, k, w);
const text = (e) => [e.antwort.kopf, ...e.antwort.zeilen.map((z) => z.text), e.antwort.grenze || ""].join("\n");

describe("S1-FRAGEN · Projekte", () => {
  it("pro-f1: machbar oder nicht, mit den offenen Posten", () => {
    expect(frag("Können wir A-9001 annehmen?").antwort.kopf).toBe("Nein, so noch nicht: Für A-9001 fehlen Personen.");
    const e = frag("Können wir A-9003 annehmen?"); expect(e.antwort.kopf).toBe("A-9003 ist machbar, wenn noch Personen zusagen: 2 Tage geprüft."); expect(e.antwort.grenze).toContain("Annehmen entscheidet ein Mensch");
    expect(frag("Können wir einen Auftrag annehmen?").antwort.rueckfrage).toBe(true); expect(frag("Können wir A-9999 annehmen?").antwort.kopf).toContain("keinen Auftrag und keine Schicht");
  });
  it("pro-f1: eine ungelesene Quelle macht kein Ja", () => {
    const w = welt(), alt = w.fragen, M = { ...alt.projekteMachbarkeit.wert, dokumente: { maDokumente: null, dokumentTypen: null, schulungen: null, qualis: null } };
    const e = frag("Können wir A-9003 annehmen?", { ...w, fragen: new Proxy({}, { get: (_, k) => (k === "projekteMachbarkeit" ? { wert: M, stand: "2026-12-16T09:59:50Z" } : alt[k]) }) });
    expect(e.antwort.kopf).toContain("nicht sicher sagen"); expect(e.antwort.grenze).toContain("Nicht gelesen:");
  });
  it("pro-f2: was fehlt, mit Tag und Baustelle, ohne Grund einer Person", () => {
    const e = frag("Was fehlt uns für A-9001?"); expect(text(e)).toMatch(/Gleis Beispiel: 1 × .* fehlt an 16\.12\.2026/); expect(text(e)).toContain("Material Muster-Signal: nicht genug frei"); expect(text(e)).not.toMatch(/krank|Urlaub|abwesend/i);
    expect(text(frag("Was brauchen wir für A-9002 noch?"))).toContain("Funktionen und Anzahl der Personen");
  });
  it("pro-f3: Soll gegen Ist, die Baustelle findet ihr Projekt über den Plan", () => {
    expect(frag("Sind wir auf Bahnhof Muster im Soll?").antwort.kopf).toBe("Muster-Projekt liegt im Soll: 82,5 von 160 h, 77,5 h sind noch frei."); expect(frag("Soll gegen Ist von A-9002?").antwort.kopf).toContain("ein Soll ist nicht eingetragen");
  });
  it("pro-f4: fällige Nachträge, ohne Betrag ; ungelesen ist keine Null", () => {
    const e = frag("Welche Nachträge sind fällig?"); expect(e.antwort.kopf).toBe("2 Nachträge sind fällig, 3 sind insgesamt offen."); expect(text(e)).not.toContain("€"); expect(frag("Welche Nachträge sind bei A-9002 offen?").antwort.kopf).toContain("Kein Nachtrag ist fällig");
  });
  it("pro-f5: laufende Ketten der Baustelle, nie eine erledigte", () => {
    const e = frag("Welche Ketten laufen auf Gleis Beispiel?"); expect(e.antwort.kopf).toBe("Auf Gleis Beispiel läuft 1 Kette, 1 wartet auf jemanden."); expect(text(e)).toContain("wartet auf Teamleiter seit 14.12.2026"); expect(frag("Welche Ketten laufen auf Bahnhof Muster?").antwort.kopf).toContain("läuft keine Kette");
    const a = frag("Welche Ketten laufen auf einer Baustelle?").antwort; expect(new Set(a.zeilen.map((z) => z.text)).size).toBe(a.zeilen.length);   // gleiche Zeilen stehen einmal, mit ihrer Zahl
  });
});
