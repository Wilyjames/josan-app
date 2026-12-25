// S1 25.12 : ein Auftrag aus einem fremden Bereich sagt, wer es macht (Z0 : « gib Dario mehr Geld » hieß « kann ich noch nicht »).
import { it, expect } from "vitest";
import { auftragGebiet } from "../gebiet1225.js"; import { NICHTS_GETAN } from "../auftragOffen1224.js"; import { werDarf } from "../wissen/fragen/index.js";
const e = () => ({ frage: "wissen:x", auftragOffen: true, refus: { code: "nicht_erkannt", text: NICHTS_GETAN } }), g = (t, drole, x = e()) => auftragGebiet(t, x, { drole }, (id) => werDarf(id, { drole }));
it("fremder Bereich : nichts geändert, wer es macht, und der Code zum Weitergeben", () => {
  for (const [t, drole, wer] of [["gib Dario mehr Geld", "teamleiter", "Lohnbuchhaltung"], ["genehmige den Urlaub von Oda", "fahrgemeinschaft", "Verwaltung"], ["bestell 10 Handlampen", "lnb", "Materialwirtschaft"], ["storniere die Schicht von Enno am Montag", "kraftstoff", "Einsatzleitung"], ["mahne die Rechnung von Kunde Eins an", "unterkunft", "Statistiker"]]) {
    const r = g(t, drole); expect(r.refus.code, t).toBe("kein_recht"); expect(r.refus.text).toMatch(/^Das habe ich nicht gemacht, es ist nichts geändert\./); expect(r.refus.text, t).toContain(wer); expect(r.refus.nur.length).toBeGreaterThan(0);
  }
});
it("der eigene Bereich bleibt, eine Frage auch", () => { const a = e(); expect(g("gib Dario mehr Geld", "lohn", a)).toBe(a); expect(g("wie viele Handlampen haben wir?", "lnb", a)).toBe(a); });
it("ein Nein ohne Namen bekommt ihn", () => { expect(g("schreib eine Rechnung an Kunde Drei", "unterkunft", { refus: { code: "kein_recht", text: "„Rechnungen“ gehört nicht zu deinem Bereich." } }).refus.text).toMatch(/Bereich\. Sehen können es: .+/); });
