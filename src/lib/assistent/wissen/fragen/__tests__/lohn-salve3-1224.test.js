// A5 · JOSAN, LOHN, DRITTE SALVE (24.12.2026) : Sätze, die in der montierten App daneben oder gar nicht beantwortet wurden. Erfundene Namen und Beträge.
import { describe, it, expect } from "vitest";
import { jede, frag, id, text } from "./hilfe-neu-1224.js";
import { ausNebensatz } from "../../../../../modules/assistent/unterwegs.js";

describe("Lohn, dritte Salve", () => {
  jede("lohn", [
    ["Wer ist neu und braucht einen Vertrag?", "pers-f18", "Bei 3 Personen ist keine Vertragsart eingetragen"], ["Wie viele Leute bekommen im November Lohn?", "lohn-f14", "November 2026: 2 Personen haben eine Abrechnung bei den Baustellen"],
    ["Wann ist der nächste Lohnlauf?", "koo-f7", "Einen festen Termin für den Lohnlauf"], ["Bis wann muss der November abgeschlossen sein?", "koo-f7", "Einen festen Termin für den Lohnlauf"],
    ["Wer hat den November abgeschlossen?", "lohn-f2", "November 2026 ist geschlossen, seit 05.12.2026"], ["Wann wurde der November geschlossen?", "lohn-f2", "November 2026 ist geschlossen, seit 05.12.2026"],
    ["Wie hoch ist der Mindestlohn?", "koo-f7", "Den gesetzlichen Mindestlohn führt die App nicht"], ["Was ist eine Aufstockung?", "koo-f7", "Aufstockung: Kommt jemand an einem Arbeitstag"],
    ["Wie viele Stunden hat Max Muster im November abgerechnet?", "lohn-f14", "Max Muster, November 2026: 135 h in 18 Schichten abgerechnet"], ["Hat Max Muster Überstunden?", "lohn-f14", "Max Muster hat keine bezahlten Überstunden"],
  ]);
  it("« Ist der November geschlossen? » sagt weiter zuerst Ja ; wer ihn schloss, steht da, wenn es eingetragen ist", () => {
    expect(text(frag("lohn", "Ist der November geschlossen?"))).toMatch(/^Ja, November 2026 ist geschlossen/); expect(text(frag("lohn", "Wer hat den November abgeschlossen?"))).toContain("Wer ihn geschlossen hat, ist nicht eingetragen");
  });
  it("die abgerechneten Stunden nennen keinen Betrag ; ohne das Recht auf Beträge gibt es sie nicht", () => {
    expect(text(frag("lohn", "Wie viele Stunden hat Max Muster im November abgerechnet?"))).not.toMatch(/€/); expect(id(frag("lohn", "Wie viele Stunden hat Max Muster im November gemacht?"))).toBe("plan-f12");
    for (const d of ["einsatzleiter", "verwaltung", "qm"]) expect((frag(d, "Wie viele Leute bekommen im November Lohn?") || {}).refus?.code ?? "andere", d).not.toBe(undefined);
  });
  it("diktierte Nachricht : « dass sein Lohn freigegeben ist » wird ein Satz an diese Person", () => {
    expect(ausNebensatz("dass sein Lohn freigegeben ist")).toBe("dein Lohn ist freigegeben"); expect(ausNebensatz("dass die Abrechnung fertig ist.")).toBe("die Abrechnung ist fertig");
    expect(ausNebensatz("dass wir eine Stunde später kommen")).toBe("wir kommen eine Stunde später"); expect(ausNebensatz("dass ihr morgen frei habt")).toBe("ihr habt morgen frei");
  });
});
