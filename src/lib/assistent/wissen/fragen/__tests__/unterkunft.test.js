// S1-FRAGEN · Unterkunft : das Haus, die Person und die Baustelle der Frage zählen. Erfundene Namen und Beträge.
import { describe, it, expect } from "vitest";
import { fragenStellen } from "../index.js";
import { welt } from "./welt.js";

const chefin = { drole: "chefin", person: { name: "Muster Chefin" } };
const frag = (t, w = welt(), k = chefin) => fragenStellen(t, k, w);
const text = (e) => [e.antwort.kopf, ...e.antwort.zeilen.map((z) => z.text), e.antwort.grenze || ""].join("\n");

describe("S1-FRAGEN · Unterkunft", () => {
  it("unt-f1: die nächste Woche, eine fehlende Adresse ist kein Nein", () => {
    const e = frag("Wer braucht in der nächsten Woche ein Bett?");
    expect(e.antwort.kopf).toContain("KW 52 (21.12.2026 bis 27.12.2026)"); expect(e.antwort.kopf).toContain("lässt sich nicht sagen"); expect(text(e)).toContain("es fehlt: Baustellen-Adresse"); expect(e.antwort.kopf).not.toContain("Niemand");
  });
  it("unt-f2: freie Betten am Tag, und nur das genannte Haus", () => {
    expect(frag("Welche Unterkünfte sind frei am Freitag?").antwort.kopf).toBe("Freitag, 18.12.2026: 3 Betten sind frei, in 1 Haus.");
    const e = frag("Ist Haus Muster frei?"); expect(text(e)).toContain("Haus Muster (Bahnhof Muster): 3 von 4 frei"); expect(text(e)).not.toContain("Haus Alt");
  });
  it("unt-f2: belegte Betten, mit den Plätzen", () => { expect(frag("Wie viele Betten sind heute belegt?").antwort.kopf).toMatch(/^Mittwoch, 16\.12\.2026: \d+ Bett(en)? (ist|sind) belegt von \d+\.$/); });
  it("unt-f1: ohne Zeit die laufende Woche", () => { expect(frag("Wer braucht ein Bett?").antwort.kopf).toContain("KW 51 (14.12.2026 bis 20.12.2026), ab heute"); });
  it("unt-f3: wo eine Person wohnt ; ohne Person eine Rückfrage", () => {
    expect(frag("Wo schläft Max Muster?").antwort.kopf).toBe("Max Muster wohnt am 16.12.2026 in Haus Muster, Bett B1.");
    expect(frag("Wo wohnt eine Person gerade?").antwort.kopf).toContain("Für welche Person?");
  });
  it("unt-f4: Unterkunft gegen Fahrt, wer ohne Kosten ist, wird genannt", () => {
    const e = frag("Was kostet Gleis Beispiel mit Unterkunft gegen Fahrt?");
    expect(e.antwort.kopf).toBe("Gleis Beispiel: Tägliche Fahrt 540,00 €, mit Unterkunft 358,00 €."); expect(e.antwort.grenze).toContain("nicht mitgezählt: Max Muster");
  });
  it("unt-f7: das nächste Ende aus dem Vertrag, das Fehlende genannt ; Verträge nicht gelesen : kein Datum", () => {
    const e = frag("Welche Unterkunft endet bald?"); expect(e.frageStand.id).toBe("unt-f7"); expect(e.antwort.kopf).toBe("Als Nächstes endet Haus Muster, am 22.12.2026.");
    expect(text(e)).toContain("Haus Muster (Bahnhof Muster): bis 22.12.2026, noch 6 Tage"); expect(e.antwort.grenze).toBe("Bei 1 Unterkunft ist kein Enddatum eingetragen."); expect(text(e)).not.toContain("Haus Alt");
    const w = welt(), f = w.fragen.unterkunft, leer = { ...w, fragen: { unterkunft: { ...f, wert: { ...f.wert, vertraege: null } } } };
    expect(text(frag("Welche Unterkunft endet bald?", leer))).toContain("nicht gelesen");
  });
  it("unt-f5 und unt-f6: vorbereitete Entscheidung, letzter Aufenthalt", () => {
    const e = frag("Welche Entscheidungen hat die Prüfung vorbereitet?"); expect(e.antwort.kopf).toBe("Die Prüfung hat 1 Entscheidung vorbereitet."); expect(text(e)).toContain("16.12.2026 bis 18.12.2026"); expect(text(e)).not.toContain("Anna");
    expect(text(frag("Was war beim letzten Aufenthalt zu beachten?"))).toContain("Schlüssel bis 18 Uhr abholen");
  });
  it("ohne das Recht auf Unterkunft keine Antwort", () => {
    const e = frag("Welche Unterkünfte sind frei?", welt(), { drole: "statistiker" }); expect(e.refus && e.refus.code).toBe("kein_recht");
  });
});
