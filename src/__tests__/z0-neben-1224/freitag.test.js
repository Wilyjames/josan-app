// Z0 · 24.12.2026 — « Freitag » ist kein « frei » : « Verschieb das auf Freitag. » zeigte die Abwesenheiten. Und « Öffne den Plan » ist kein « einplanen ».
import { describe, it, expect } from "vitest";
import { domainErkennen } from "../../lib/assistent/wissen/stellen.js"; import { schriftlich } from "../../lib/assistent/gesprochen.js"; import { auftragAusSatz } from "../../lib/assistent/auftragAusSatz.js";
const id = (q) => (domainErkennen(q) || {}).id || null;
describe("Wochentag und Öffnen", () => {
  it("ein Wochentag trägt kein Thema ; « frei », « Urlaub », « abwesend » weiterhin", () => {
    for (const q of ["Verschieb das auf Freitag.", "Was ist am Freitag?", "Das machen wir freitags"]) expect([q, id(q)]).not.toEqual([q, "abwesenheit"]);
    for (const q of ["Wer ist am Freitag frei?", "Wer hat Urlaub?", "Wer ist abwesend?"]) expect([q, id(q)]).toEqual([q, "abwesenheit"]);
  });
  it("« Öffne … » bleibt « Öffne » und öffnet ; « Plane … ein » schreibt weiterhin ; « offne Posten » bleibt der Tippfehler von « offene »", () => {
    expect(schriftlich("Öffne den 22.12. im Plan", null, "lohn")).toBe("Öffne den 22.12. im Plan"); expect(schriftlich("welche offne Posten gibt es", null, "einsatzleiter")).toMatch(/offene|^⇢plan-f6 /u);
    const titel = (q) => { const a = auftragAusSatz(q, { erkannt: false, woerter: { baustellen: [], personen: [] }, jetzt: "2026-12-24T10:00:00Z" }); return a && a.titel; };
    expect(titel("Öffne den 22.12. im Plan")).toBe("Öffnen und zeigen"); expect(titel("Öffne den Plan")).toBe("Öffnen und zeigen"); expect(titel("Plane Enno Sandmark am 22.12. ein")).toBe("Im Plan schreiben");
  });
});
