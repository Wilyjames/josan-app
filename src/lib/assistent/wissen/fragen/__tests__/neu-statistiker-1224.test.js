// S1-FRAGEN · zwanzig neue Fragen für die Statistik (24.12.), wie man spricht : ein Test je Frage. Erfundene Namen und Beträge.
import { describe, it, expect } from "vitest";
import { jede, frag, text, mit, id } from "./hilfe-neu-1224.js";
import { welt } from "./welt.js";

describe("Statistik", () => {
  jede("statistiker", [
    ["was ham wir im november verdient", "wi-f34", "November 2026: 10.000,00 € Umsatz"], ["Wie viele Stunden haben wir im Dezember gearbeitet?", "plan-f11", "Dezember 2026 bis gestern: 67,5 h gearbeitet"], ["Welcher Monat war der beste?", "wi-f12", "Am wenigsten Kosten hatte August 2026 mit 390,00 €, am meisten November 2026 mit 1.200,00 €"], ["Welche Baustelle macht Verlust?", "wi-f2", "Gleis Beispiel macht 1.000,00 € Minus"],
    ["Was kostet uns eine Stunde?", "koo-f7", "sage ich nicht"], ["Wie viele Mitarbeiter hatten wir im November?", "plan-f13", "November 2026"], ["Wie hoch ist die Krankenquote?", "pers-f19", "kein_recht"], ["Welcher Kunde zahlt am besten?", "wi-f13", "Am meisten Umsatz macht Muster AG mit 18.000,00 €"],
    ["Wo sparen wir am meisten?", "wi-f3", "Dezember 2026 kostet 1.000,00 € weniger"], ["Wie viel Prozent der Schichten sind besetzt?", "plan-f26", "83,3 Prozent sind besetzt, 10 von 12 Posten"], ["Was kosten uns die Unterkünfte?", "wi-f12", "nichts für Unterkunft & Miete erfasst"], ["Was sind die größten Kosten?", "wi-f9", "Am meisten kostet Kraftstoff"],
    ["Ist der Dezember besser als der November?", "wi-f3", "Dezember 2026 kostet"], ["Wie viele Schichten hatten wir letzte Woche?", "plan-f13", "5 Schichten von 1 Person"], ["Wie viel Umsatz macht ein Mitarbeiter?", "koo-f7", "rechnet die App nicht"], ["Welche Rechnungen kommen noch rein?", "wi-f10", "noch nicht bezahlt"],
    ["Wie entwickelt sich der Kraftstoff?", "wi-f12", "November 2026 900,00 €, 500,00 € mehr als im Oktober 2026"], ["Quel est le chiffre d'affaires de décembre ?", "wi-f34", "Dezember 2026: 7.000,00 € Umsatz"], ["Wie viele Ausfälle hatten wir?", "plan-f27", "Dezember 2026: Keine Schicht ist ausgefallen"], ["Welche Baustelle braucht die meisten Leute?", "plan-f25", "Die meisten Leute hat Gleis Beispiel"],
  ]);
  it("ausgefallen und storniert, getrennt gezählt", () => {
    const w = welt(); w.data.weeks[1].blocks[1].days[0].status = "Ausfallschicht bezahlt"; w.data.weeks[1].blocks[1].days[1].status = "Storniert"; const t = text(frag("statistiker", "Wie viele Ausfälle hatten wir?", w));
    expect(t).toContain("Dezember 2026: 1 Schicht ist ausgefallen, 1 storniert."); expect(t).toContain("Montag, 14.12.2026, Gleis Beispiel: Ausfall, bezahlt"); expect(t).toContain("Dienstag, 15.12.2026, Gleis Beispiel: storniert");
  });
  it("die Marge eines Kunden : nie « keine Kosten », wenn es welche gibt", () => { const t = text(frag("chefin", "Wie hoch ist die Marge vom Kunden Muster AG?")); expect(t).toContain("Bahnhof Muster macht 4.000,00 € Plus"); expect(t).not.toContain("noch keine Kosten"); });
  it("kein offener Posten : 100 Prozent, sonst nie", () => { expect(text(frag("statistiker", "Wie viel Prozent der Posten sind letzte Woche besetzt?"))).toContain("100 Prozent sind besetzt, 5 von 5 Posten"); });
  it("nie ein Satz je Stunde ; nicht gelesen ist nie 0 € ; fremder Bereich : kein Recht", () => {
    for (const t of ["Was kostet uns eine Stunde?", "Was kostet eine Arbeitsstunde?"]) expect(text(frag("chefin", t))).not.toMatch(/€/);
    for (const [t, q] of [["Welcher Monat war der beste?", "wirtschaftKosten"], ["Wie entwickelt sich der Kraftstoff?", "wirtschaftKosten"], ["Welcher Kunde zahlt am besten?", "wirtschaftBild"]]) { const a = frag("statistiker", t, mit(q, null)).antwort; expect(a.gemessen, t).toBe(false); expect(a.kopf, t).not.toMatch(/0,00/); }
    const v = frag("statistiker", "Welcher Kunde zahlt am besten?", mit("wirtschaftBild", { verborgen: true })); expect(text(v)).toContain("für dein Profil verborgen"); expect(v.refus.nur).toEqual(["master", "chefin"]); expect(text(v)).toContain("Geschäftsführung"); expect(text(v)).not.toMatch(/\d €/);
    const e = frag("lnb", "Welcher Kunde bringt am meisten Umsatz?"); expect(id(e)).toBe("wi-f13"); expect(e.refus.code).toBe("kein_recht");
  });
});
