// AUDIT2-1113 · A2-ma-04 (MAJEUR) — Heute du Mitarbeiter, « 📍 Ich bin vor Ort ».
// Pour une Schicht dont l'Uhrzeit n'est pas une plage (« ab 09:00 » — forme que la maison connaît, lib/woche.js:1328 abZeit),
// heuteSchichten (maHeute/logic.js:61) passe startIso = schichtStartIso(dd, e.von) avec e.von vide → 07:00 Berlin par défaut
// (antraege/logic.js:565). Le check-in de 08:55 s'écrit alors « spät », 115 min de retard, avec une proposition de Notenpunkt
// (antraege/repository.js checkinBuchen, puenktlichkeit). Sans aucune heure, la règle H1 dit « unbekannt » : rien n'est mesuré —
// ici, 07:00 est inventé. Et schichtPhase reste « vor » toute la journée (jamais « Schicht beendet »).
// Le même geste depuis Team prend l'Uhrzeit (MaTeamHeld.jsx:77, schichtStartIso(s.datum, s.uhrzeit)).
// ROUGE sur ee18deeb2c ; VERT quand le début vient de l'Uhrzeit (« ab 09:00 » → 09:00) et qu'une Uhrzeit vide ne mesure rien. Cas inventé.
import { describe, it, expect } from "vitest";
import { heuteSchichten, schichtPhase } from "../../../modules/maHeute/logic.js";

const MO = "2026-11-09";
const zelle = (name) => ({ perDay: [{ gemeldet: name, funktion: "100" }, {}, {}, {}, {}, {}, {}] });
const welt = (uhrzeit) => ({ stammdaten: { mitarbeiter: [] }, weeks: [{ tag: "KW46", monday: MO, blocks: [{
  titles: ["BS-014", "", "", "", "", "", ""], days: [{ uhrzeit }, {}, {}, {}, {}, {}, {}], pers: [zelle("Max Probe")] }] }] });
// 09.11.2026 = heure d'hiver : 09:00 Berlin = 08:00Z
const START_9 = "2026-11-09T08:00:00.000Z";

describe("A2-ma-04 · Heute : le début du check-in vient de l'Uhrzeit planifiée", () => {
  it("témoin : « 09:00-17:00 » → début 09:00", () => {
    const [s] = heuteSchichten(welt("09:00-17:00"), "Max Probe", "m1", new Date("2026-11-09T08:30:00"));
    expect(s && s.startIso).toBe(START_9);
  });
  it("« ab 09:00 » : la Schicht est là, et son début est 09:00 (pas 07:00)", () => {
    const r = heuteSchichten(welt("ab 09:00"), "Max Probe", "m1", new Date("2026-11-09T08:30:00"));
    expect(r.length).toBe(1);
    expect(r[0].startIso).toBe(START_9);
  });
  it("« ab 09:00 » : à 20:00 la Schicht n'est plus « vor »", () => {
    const [s] = heuteSchichten(welt("ab 09:00"), "Max Probe", "m1", new Date("2026-11-09T08:30:00"));
    expect(schichtPhase(s, new Date("2026-11-09T20:00:00")).phase).not.toBe("vor");
  });
});
