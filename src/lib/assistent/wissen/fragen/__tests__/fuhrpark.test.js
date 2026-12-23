// S1-FRAGEN · Fuhrpark : une vraie réponse par question. Noms inventés.
import { describe, it, expect } from "vitest";
import { fragenStellen } from "../index.js";
import { welt } from "./welt.js";

const frag = (t, w = welt(), drole = "chefin") => fragenStellen(t, { drole, person: { name: "Muster Chefin" } }, w);
const kopf = (t, w) => frag(t, w).antwort.kopf;
const text = (e) => [e.antwort.kopf, ...e.antwort.zeilen.map((z) => z.text), e.antwort.grenze || ""].join("\n");

describe("S1-FRAGEN · Fuhrpark", () => {
  it("fz-f1: frei an einem Tag", () => {
    const t = text(frag("Welche Fahrzeuge sind Montag frei?")); expect(t).toContain("Montag, 21.12.2026: 1 Fahrzeug ist frei"); expect(t).toContain("Nicht frei: MU-ST 1 (Sprinter), bei Anna Musterfrau"); expect(t).toContain("MU-ST 3 (Vito), Werkstatt");
    expect(kopf("Ist MU-ST 2 morgen frei?")).toContain("MU-ST 2 (Caddy) ist frei");
  });
  it("fz-f2: fehlende Protokolle", () => { expect(text(frag("Welche Übergabe-Protokolle fehlen?"))).toContain("MU-ST 4 (Combo): bei Beispiel Ben, ohne Protokoll"); });
  it("fz-f3: TÜV mit Frist und je Fahrzeug", () => {
    expect(kopf("Welcher TÜV läuft demnächst ab?")).toContain("in den nächsten 60 Tagen ab, bei 1 ist er schon abgelaufen"); expect(kopf("TÜV-Termine der nächsten 10 Tage")).toContain("Bei keinem Fahrzeug");
    expect(kopf("Wann muss MU-ST 1 zum TÜV?")).toBe("MU-ST 1 (Sprinter): Der TÜV gilt bis 10.01.2027 (noch 25 Tage).");
  });
  it("fz-f4: Führerscheine, fehlend ist nicht gültig", () => {
    const e = frag("Wessen Führerschein läuft demnächst ab?"); expect(text(e)).toContain("Beispiel Ben: abgelaufen am 01.12.2026"); expect(e.antwort.grenze).toContain("kein Führerschein eingetragen");
    expect(kopf("Führerschein von Max Muster, wann läuft er ab?")).toContain("gilt bis 20.01.2027");
  });
  it("fz-f5: Kosten im Monat", () => {
    expect(kopf("Was kostet ein Fahrzeug im Monat?")).toContain("am meisten MU-ST 1 (Sprinter) mit 420,00 €"); expect(kopf("Was kostet MU-ST 1 im November?")).toContain("80,00 €");
    expect(kopf("Was kostet MU-ST 2 im November?")).toContain("sind keine Kosten gebucht");
  });
  it("fz-f6: wer fährt was in der Woche", () => {
    expect(text(frag("Wer fährt in dieser Woche welches Fahrzeug?"))).toContain("Max Muster (14.12.2026 bis 17.12.2026), Anna Musterfrau (18.12.2026 bis 20.12.2026)");
    expect(kopf("Welches Fahrzeug fährt Beispiel Ben diese Woche?")).toContain("Beispiel Ben fährt MU-ST 4 (Combo)");
  });
  it("fz-f7: offene Ereignisse, ohne den Grund der Anfrage", () => { const t = text(frag("Welche Ereignisse sind offen?")); expect(t).toContain("1 Panne und 1 Fahrzeug-Anfrage sind offen"); expect(t).not.toContain("GEHEIM"); });
});
