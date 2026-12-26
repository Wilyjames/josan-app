// 26.12.2026 — FONCTIONS-2 : im Dauerlärm sagt der Text, wann der Satz zu Ende ist. Texte aus einer Messung mit erzeugten Stimmen.
import { describe, expect, it } from "vitest"; import { fastGleich, waechstNicht } from "../../modules/assistent/ohrServer.js";
describe("Ende des Satzes im Lärm", () => {
  it("derselbe Satz, ein wenig anders geschrieben, ist derselbe Satz", () => { for (const [a, b] of [["Van Compt Meinlen.", "Van Compte Meinlen."], ["Ich verspähte mich 20 Minuten.", "Ich verspäte mich 20 Minuten."], ["Wann läuft man führerschein ab?", "Wann läuft mein Führerschein ab?"], ["Wo arbeite ich morgen?", "wo arbeite ich morgen"]]) expect(fastGleich(a, b), a).toBe(true); });
  it("die Person spricht weiter, nennt eine andere Zahl oder sagt nein : nicht derselbe", () => { for (const [a, b] of [["Wie viele Stunden habe ich diese Woche?", "Wie viele Stunden habe ich diese Woche gearbeitet?"], ["Wer holt mich morgen", "Wer holt mich morgen ab"], ["Ich komme 10 Minuten später", "Ich komme 20 Minuten später"], ["Ich habe keine Handschuhe", "Ich habe meine Handschuhe"], ["", ""], [null, "Ja"]]) expect(fastGleich(a, b), a).toBe(false); });
  it("dreimal gehört und nicht länger geworden : zu Ende ; wächst der Text, wird weiter zugehört", () => {
    const T = ["In welchem Hotel schlafen diese Bombe?", "In welchem Hotel schlafen ich diese Woche?", "In welcher Hunde schlafen diese Bogen?"]; expect(waechstNicht(T.slice(0, 2))).toBe(false); expect(waechstNicht(T)).toBe(true);
    expect(waechstNicht(["Ich brauche morgen", "Ich brauche morgen zwei Paar", "Ich brauche morgen zwei Paar Handschuhe"])).toBe(false); expect(waechstNicht(["", "Ich komme", "Ich komme"])).toBe(false);
  });
});
