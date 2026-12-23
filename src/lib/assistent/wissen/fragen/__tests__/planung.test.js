// S1-FRAGEN · Planung : une vraie réponse par question, le jour et la semaine dits respectés, « nicht gelesen » sans source. Noms inventés.
import { describe, it, expect, afterEach } from "vitest";
import { fragenStellen } from "../index.js";
import { setBestaetigungsTor } from "../../../../woche.js";
import { welt } from "./welt.js";

const chefin = { drole: "chefin", person: { name: "Muster Chefin" } };
const frag = (t, w = welt(), k = chefin) => fragenStellen(t, k, w);
const text = (e) => [e.antwort.kopf, ...e.antwort.zeilen.map((z) => z.text)].join("\n");
afterEach(() => setBestaetigungsTor(null));

describe("S1-FRAGEN · Planung", () => {
  it("plan-f4: wer nicht bestätigt hat", () => {
    setBestaetigungsTor({ ab: "2026-01-01", conf: {}, conf2: {} });
    const e = frag("Wer hat seine Schicht am Donnerstag noch nicht bestätigt?");
    expect(e.antwort.kopf).toBe("Donnerstag, 17.12.2026: 2 Personen haben noch nicht bestätigt (3 von 3 Schichten).");
    expect(text(e)).toContain("Beispiel Ben: Donnerstag, 17.12.2026, 22:00–06:00, Gleis Beispiel");
  });
  it("plan-f5: zu wenig Ruhe, mit beiden Schichten", () => {
    expect(text(frag("Wer hat in dieser Woche zu wenig Ruhezeit?"))).toContain("Max Muster: nur 8 Stunden Ruhe, 17.12.2026 06:00–14:00, dann 17.12.2026 22:00–06:00");
    expect(frag("Wer hat nächste Woche zu wenig Ruhe?").antwort.kopf).toContain("Niemand hat weniger als 11 Stunden Ruhe");
  });
  it("plan-f6: offene Posten der genannten Woche", () => {
    const e = frag("Welche Posten sind in KW 51 offen?");
    expect(e.antwort.kopf).toBe("KW 51 (14.12.2026 bis 20.12.2026): 1 Posten ist ohne Person.");
    expect(frag("Welche Posten sind in KW 52 offen?").antwort.kopf).toContain("Alle geplanten Posten sind besetzt");
    expect(frag("Welche Posten sind in KW 40 offen?").antwort.kopf).toContain("noch keinen Wochenplan");
  });
  it("plan-f7: unvollständige Schichten, mit dem, was fehlt", () => {
    expect(text(frag("Welche Schichten sind am Donnerstag auf Bahnhof Muster unvollständig?"))).toContain("SIPO · Name fehlt");
  });
  it("plan-f8: nächste Woche abwesend, nie der Grund", () => {
    const e = frag("Wer ist in der nächsten Woche abwesend?");
    expect(e.antwort.kopf).toBe("KW 52 (21.12.2026 bis 27.12.2026): 2 Personen sind abwesend.");
    expect(JSON.stringify(e)).not.toMatch(/GEHEIM|krank|Urlaub/i);
  });
  it("plan-f9: Nächte einer Person im Monat", () => {
    expect(frag("Wie viele Nächte hat Beispiel Ben in diesem Monat?").antwort.kopf).toBe("Beispiel Ben hat im Zeitraum Dezember 2026 5 Nächte im Plan.");
    expect(frag("Wie viele Nächte hat Beispiel Ben im November?").antwort.kopf).toContain("keine Nacht");
  });
  it("plan-f10: Änderungen seit gestern, mit Uhrzeit und Person", () => {
    const e = frag("Was hat sich seit gestern im Plan geändert?");
    expect(e.antwort.kopf).toBe("Seit 15.12.2026: 1 Änderung am Plan.");
    expect(e.antwort.zeilen[0].text).toContain("15.12.2026, 14:05 Uhr, Schicht gelöscht, KW51, Muster Planerin");
  });
});
