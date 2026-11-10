// ============================================================
//  REVUE smart · 11.11.2026 — D1 et D2, TRANCHÉS au plus prudent (délégation de Wilfrid du 10.11) :
//  `lage.naechste` (lageMitarbeiter.js) ne change pas. Monde INVENTÉ.
// ============================================================
import { describe, it, expect } from "vitest";
import { lageMitarbeiter } from "../../lib/smart/lageMitarbeiter.js";
import { maCountdown } from "../../lib/smart/startTag.js";

const tage = (fn) => Array.from({ length: 7 }, (_, d) => fn(d));
const woche = (tag, monday, plan) => ({ tag, monday, blocks: [{
  titles: tage((d) => (plan[d] ? plan[d].ort : "")),
  days: tage((d) => (plan[d] ? { uhrzeit: plan[d].uhrzeit } : {})),
  pers: [{ perDay: tage((d) => (plan[d] ? { gemeldet: plan[d].wer } : {})) }],
}] });
const KW45 = woche("02.11-08.11.26", new Date("2026-11-02T00:00:00"), { 6: { ort: "Nacht Bf (erfunden)", uhrzeit: "20:00-04:30", wer: "Erika Muster" } });

describe("②/③ MA · D1 et D2 tranchés au plus prudent : `lage.naechste` ne change pas", () => {
  // Dans l'app, le héros du MA est HeuteHeld (maHeute : heuteSchichten + heuteHauptSchicht) ; `naechste`
  // ne sert qu'à « Heute frei · nächste Schicht ». La nuit d'hier y entrerait comme « prochaine »
  // datée d'hier : on ne l'y met pas (D1 porté par maHeute H1 + la phase X1 ci-dessous).
  const ERIKA = { name: "Erika Muster", maId: "" };
  const KW46E = woche("09.11-15.11.26", new Date("2026-11-09T00:00:00"), {
    0: { ort: "Tag Hbf (erfunden)", uhrzeit: "07:00-15:00", wer: "Erika Muster" },
    2: { ort: "Mittwoch Bf (erfunden)", uhrzeit: "07:00-15:00", wer: "Erika Muster" } });
  it("D1 : lundi 01:30, `naechste` reste la Schicht d'aujourd'hui (jamais une date d'hier)", () => {
    const l = lageMitarbeiter({ data: { weeks: [KW45, KW46E] }, person: ERIKA, jetzt: new Date("2026-11-09T01:30:00"), dossiers: [] });
    expect(l.naechste).toMatchObject({ baustelle: "Tag Hbf (erfunden)", tag: "2026-11-09" });
  });
  it("D2 : lundi 18:00, la Schicht du jour finie : `naechste` passe à la suivante, sans « läuft seit »", () => {
    const jetzt = new Date("2026-11-09T18:00:00");
    const l = lageMitarbeiter({ data: { weeks: [KW45, KW46E] }, person: ERIKA, jetzt, dossiers: [] });
    expect(l.naechste).toMatchObject({ baustelle: "Mittwoch Bf (erfunden)", tag: "2026-11-11" });
    expect(maCountdown(l.naechste.start, l.naechste.ende, jetzt)).toMatchObject({ art: "tage" });
  });
});
