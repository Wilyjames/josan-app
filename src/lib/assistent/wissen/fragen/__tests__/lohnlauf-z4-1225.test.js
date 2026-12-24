// JOSAN · Z4 (25.12.2026) : « Wer fehlt noch im Lohnlauf? » und « Warum ist der Lohn von X so hoch? », wie man es sagt. Erfundene Namen und Beträge.
import { it, expect } from "vitest";
import { frag, id, text } from "./hilfe-neu-1224.js";

const FEHLT = ["Wer fehlt noch im Lohnlauf?", "Wer fehlt im Lohn für November?", "Welche Mitarbeiter fehlen noch im Lohnlauf?"];
const WARUM = ["Warum ist der Lohn von Max Muster so hoch?", "Warum verdient Max Muster so viel?", "Wieso hat Max Muster im November so wenig bekommen?"];
it("wer fehlt im Lohnlauf : wessen Lohn noch nicht frei ist, nicht wer heute abwesend ist", () => {
  for (const s of FEHLT) { const e = frag("lohn", s); expect(id(e), s).toBe("lohn-f16"); expect(text(e), s).toContain("noch nicht freigegeben"); }
  expect(id(frag("lohn", "Wer fehlt heute?"))).toBe("plan-f8");
});
it("was fehlt im Lohnlauf, der nächste Schritt : der Stand des Monats", () => {
  for (const s of ["Was fehlt noch im Lohnlauf?", "Was fehlt mir noch im Lohnlauf?", "Was ist der nächste Schritt im Lohn?"]) expect(id(frag("lohn", s)), s).toBe("lohn-f2");
});
it("warum so viel, warum so wenig : der Vergleich mit dem Monat davor, mit dem größten Grund", () => {
  for (const s of WARUM) { const e = frag("lohn", s); expect(id(e), s).toBe("lohn-f13"); expect(text(e), s).toContain("Der größte Grund"); }
});
it("ohne das Recht des Lohns kein Betrag und keine andere Antwort", () => {
  for (const s of [...FEHLT, ...WARUM]) { const e = frag("einsatzleiter", s); expect(e.refus.code, s).toBe("kein_recht"); expect(text(e) || "", s).not.toMatch(/€/); }
});
