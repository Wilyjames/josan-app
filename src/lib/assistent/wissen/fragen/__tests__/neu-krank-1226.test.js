// A1 · 26.12.2026 · Zwei Fragen der Leitung (Z0, Runde 12) : wer im Plan stand und nicht kam, und wer sich heute neu krank gemeldet hat. Erfundene Namen. Heute ist Mittwoch, 16.12.2026.
import { it, expect } from "vitest"; import { frag, id, text } from "./hilfe-neu-1224.js"; import { welt } from "./welt.js";
const a = (o) => ({ typ: "krank", status: "genehmigt", von: "2026-12-16", bis: "2026-12-18", ...o }), ALT = a({ id: "1", name: "Max Muster", maId: "m1", von: "2026-12-14", erstellt: "2026-12-14T06:00:00Z" }), NEU = a({ id: "2", name: "Beispiel Ben", maId: "m2", status: "eingereicht", erstellt: "2026-12-16T05:00:00Z" });
const sag = (q, l, p = "verwaltung") => text(frag(p, q, { ...welt(), antraege: l }));

it("neue Krankmeldungen : was heute einging, mit der Uhrzeit, nie die alte", () => {
  const t = sag("⇢pers-f6 Neue Krankmeldungen heute", [ALT, NEU]); expect(t).toMatch(/Heute ist eine Krankmeldung eingegangen/); expect(t).toMatch(/Beispiel Ben/); expect(t).not.toMatch(/Max Muster/); expect(sag("⇢pers-f6 Neue Krankmeldungen heute", [ALT])).toMatch(/keine Krankmeldung eingegangen/);
});
it("nicht gekommen : wer Schicht hatte und keine Meldung, nie alle Abwesenden", () => {
  const e = frag("einsatzleiter", "⇢plan-f22 Wer hat sich nicht vor Ort gemeldet heute"); expect(id(e)).toContain("plan-f22"); const t = text(e); expect(t).toMatch(/eingeteilt|haben sich vor Ort gemeldet/); expect(text(frag("einsatzleiter", "⇢plan-f22 Wer hat sich nicht vor Ort gemeldet diese Woche"))).toMatch(/KW 51.*(?:eingeteilt und|haben sich vor Ort gemeldet)/);
});
