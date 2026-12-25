// A1 · 25.12.2026 — « Haben alle den Plan gesehen? » : gezählt werden die fehlenden Zusagen, und die Antwort sagt, dass das Öffnen nicht gemessen wird.
import { it, expect } from "vitest"; import { frag, id, text } from "./hilfe-neu-1224.js";
it("den Plan gesehen : Zusagen und die Grenze", () => { const e = frag("einsatzleiter", "Wer hat den Plan für nächste Woche noch nicht gesehen oder bestätigt?"); expect(id(e)).toContain("plan-f4"); expect(text(e)).toContain("Ob jemand den Plan geöffnet hat, sehe ich nicht"); });
it("nur nach der Zusage gefragt : keine Grenze", () => { const e = frag("einsatzleiter", "Wer hat nächste Woche noch nicht bestätigt?"); expect(id(e)).toContain("plan-f4"); expect(text(e)).not.toContain("geöffnet"); });
it("letzte Woche auf einer Baustelle : die Woche genügt, kein « An welchem Tag? »", () => { const e = frag("einsatzleiter", "Wer hat letzte Woche in Bahnhof Muster gearbeitet?"); expect(id(e)).toContain("plan-f1"); expect(text(e)).toContain("KW 50"); });
