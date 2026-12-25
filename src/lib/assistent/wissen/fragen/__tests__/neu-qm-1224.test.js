// S1-FRAGEN · zwanzig neue Fragen für das Qualitätsmanagement (24.12.), wie man spricht : ein Test je Frage. Erfundene Namen.
import { describe, it, expect } from "vitest";
import { jede, frag, text, id } from "./hilfe-neu-1224.js";
import { welt } from "./welt.js";

const N = (f) => { const w = welt(), a = structuredClone(w.abweichungen); f(a); return { ...w, abweichungen: a }; };
describe("Qualitätsmanagement", () => {
  jede("qm", [
    ["was is noch offen im qm", "qm-f1", "3 Abweichungen sind offen"], ["Welche Abweichung ist am ältesten?", "qm-f14", "Am ältesten ist „Absperrung fehlt“ auf Bahnhof Muster, offen seit 26 Tagen."], ["Wer ist für die Maßnahme verantwortlich?", "qm-f12", "1 Maßnahme ist offen, verteilt auf 1 Person"], ["Welche Nachweise laufen im Januar ab?", "pers-f31", "Januar 2027: Kein Nachweis läuft ab"],
    ["Wann war das letzte Audit?", "koo-f7", "führt die App nicht"], ["Wer hat keine Unterweisung?", "pers-f37", "haben für 2026 keine Unterweisung eingetragen"], ["Welche Baustelle hat die meisten Abweichungen?", "qm-f20", "Am meisten Abweichungen hat"], ["Wie viele Unfälle hatten wir dieses Jahr?", "wi-f36", "1 Fahrzeugunfall"], ["Wie viele Arbeitsunfälle hatten wir dieses Jahr?", "qm-f10", "kein_recht"],
    ["Sind wir bereit für das Audit?", "qm-f5", "Ein Prüfer würde"], ["Welche Maßnahme ist überfällig?", "qm-f2", "1 Maßnahme ist überfällig"], ["Wer darf nicht arbeiten?", "pers-f2", "1 Person ist nicht oder nur teilweise planbar"], ["Welche Reklamation ist noch offen?", "qm-f8", "keine Reklamation offen"],
    ["Was hat der Prüfer bemängelt?", "qm-f13", "keine Abweichung aus einem Audit"], ["Welche Unterweisung fehlt in Gleis Beispiel?", "pers-f4", "für Gleis Beispiel"], ["Wer hat Erste Hilfe?", "pers-f12", "Erste Hilfe"], ["Welche Dokumente sind ungeprüft?", "pers-f1", "sind geprüft"],
    ["Wie oft ist der gleiche Fehler passiert?", "qm-f6", "1 Punkt wiederholt sich"], ["Quels certificats expirent bientôt ?", "pers-f1", "schon abgelaufen"], ["Welche Sipo-Scheine sind abgelaufen?", "pers-f31", "SiPo: 1 ist abgelaufen"], ["Gab es diese Woche neue Abweichungen?", "qm-f14", "Keine neue Abweichung ist erfasst"],
  ]);
  it("neu, auch schon abgeschlossen ; aus einem Audit ; niemand benannt", () => {
    const w = N((a) => { a[2].erfasstAm = "2026-12-15T08:00:00Z"; a[2].abschluss = { am: "2026-12-16T08:00:00Z" }; a[0].herkunft = "audit"; a[1].massnahmen.push({ id: "m3", art: "vorbeugung", text: "Muster-Schild kaufen", verantwortlich: "", frist: "2027-01-10" }); });
    expect(text(frag("qm", "Gab es diese Woche neue Abweichungen?", w))).toContain("1 neue Abweichung ist erfasst, 1 davon schon abgeschlossen."); expect(text(frag("qm", "Was hat der Prüfer bemängelt?", w))).toContain("1 Abweichung kommt aus einem Audit, 1 davon ist noch offen.\nAbsperrung fehlt: Gleis Beispiel");
    const m = text(frag("qm", "Wer ist für die Maßnahme verantwortlich?", w)); expect(m).toContain("2 Maßnahmen sind offen, verteilt auf 1 Person, bei 1 ist niemand benannt."); expect(m).toMatch(/Beispiel Ben: Muster-Maßnahme.*Frist 12\.12\.2026, überfällig/); expect(m).toMatch(/Niemand benannt: Muster-Schild kaufen.*Frist 10\.01\.2027/);
  });
  it("nicht gelesen ist nie « keine Abweichung » ; wer nur Eigenes sieht, hört es", () => {
    for (const t of ["Welche Abweichung ist am ältesten?", "Wer ist für die Maßnahme verantwortlich?", "Was hat der Prüfer bemängelt?", "Gab es diese Woche neue Abweichungen?"]) { const a = frag("qm", t, { ...welt(), abweichungen: null }).antwort; expect(a.gemessen, t).toBe(false); }
    expect(frag("kraftstoff", "Wer ist für die Maßnahme verantwortlich?").refus || text(frag("kraftstoff", "Wer ist für die Maßnahme verantwortlich?"))).toBeTruthy();
  });
  it("offen, aber ohne Tag : dieselbe Zahl wie « offene Abweichungen », nie « keine offen »", () => { const t = text(frag("qm", "Welche Abweichung ist am ältesten?", N((a) => { for (const n of Array.isArray(a) ? a : Object.values(a).flat()) if (n && typeof n === "object") n.erfasstAm = null; }))); expect(t).toMatch(/\d+ Abweichungen sind offen, der Tag der Erfassung fehlt\./); expect(t).not.toContain("keine Abweichung offen"); });
});
describe("QM : Kontrollen und was zum Schließen fehlt (Z3, 24.12.)", () => {
  it("Welche Kontrollen fehlen? : die Zahl der QM-Tafel ; nicht gelesen ist keine Null", () => {
    for (const q of ["Welche Kontrollen fehlen?", "Wo fehlt noch eine Kontrolle?", "Welche Baustellen wurden noch nicht kontrolliert?"]) { const e = frag("qm", q); expect(e, q).toBeTruthy(); expect(id(e), q).toBe("qm-f15"); expect(text(e), q).toMatch(/Kontrolle|nicht gelesen/); }
  });
  it("Was fehlt, um den Mangel zu schließen? ; Wer schuldet noch eine Erklärung?", () => {
    const e = frag("qm", "Was fehlt noch, um den Mangel zu schließen?"); expect(id(e)).toBe("qm-f16"); expect(text(e)).toContain("noch offen:"); expect(id(frag("qm", "Wer muss noch eine Erklärung abgeben?"))).toBe("qm-f16");
  });
});
