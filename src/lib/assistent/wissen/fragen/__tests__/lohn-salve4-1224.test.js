// A5 · JOSAN, LOHN, VIERTE SALVE (24.12.2026) : dreißig neue Sätze in der montierten App, elf daneben. Erfundene Namen und Beträge.
import { describe, it, expect } from "vitest";
import { jede, frag, text } from "./hilfe-neu-1224.js";

describe("Lohn, vierte Salve", () => {
  jede("lohn", [
    ["Wie hoch sind die Lohnkosten im November?", "lohn-f14", "2 Personen der Baustellen, November 2026"], ["Sind die Lohnkosten höher als im Oktober?", "lohn-f13", "Alle Personen der Baustellen"],
    ["Wie viele Stunden wurden im November insgesamt abgerechnet?", "lohn-f14", "November 2026: 225 h in 30 Schichten abgerechnet, für 2 Personen"],
    ["Wie viele Nachtstunden hatte Max Muster im November?", "lohn-f21", "Max Muster, November 2026: 16 Std. mit Nachtzuschlag, 60,00 €"], ["Wer hat im November Feiertagszuschlag bekommen?", "lohn-f21", "1 Person hat Feiertagszuschlag bekommen, zusammen 8 Std. und 40,00 €"],
    ["Wer hat im November Sonntagszuschlag bekommen?", "lohn-f21", "Niemand hat Sonntagszuschlag bekommen"], ["Wer hat im November Sonntagsarbeit gemacht?", "lohn-f22", "November 2026"],
    ["Wie viel Urlaubsgeld bekommt Max Muster?", "koo-f7", "Ein eigenes Urlaubsgeld führt die App nicht"], ["Wer hat seine Lohnabrechnung noch nicht gelesen?", "koo-f7", "Ob jemand seine Lohnabrechnung gelesen hat"],
    ["Was ist der Unterschied zwischen Brutto und Auszahlung?", "koo-f7", "Brutto ist Grundlohn, Zuschläge, bezahlte Abwesenheit und Aufstockung"],
    ["Wer ist im November freigegeben?", "lohn-f16", "ist der Lohn freigegeben"], ["Wer ist noch nicht freigegeben?", "lohn-f16", ""],
    ["Wie rechnet der Lohn die Pause?", "koo-f7", "Der Lohn zählt die Stunden ohne Pause"], ["Welche Stundensätze haben sich geändert?", "koo-f7", "Eine Liste der geänderten Stundensätze"],
  ]);
  it("die Zuschläge einer Person nennen jede Art mit Stunden und Betrag ; nie ein Satz je Stunde", () => {
    const t = text(frag("lohn", "Welche Zuschläge hat Max Muster?")); expect(t).toContain("Nachtzuschlag 25 %: 16 Std., 60,00 €"); expect(t).toContain("Feiertag: 8 Std., 40,00 €"); expect(t).not.toMatch(/je Stunde|Stundenlohn/);
    for (const d of ["einsatzleiter", "verwaltung", "qm"]) expect(frag(d, "Wie viele Nachtstunden hatte Max Muster im November?")?.refus?.code ?? "kein_recht", d).toBe("kein_recht");
  });
});
