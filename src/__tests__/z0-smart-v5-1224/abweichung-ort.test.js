// Z0 · 24.12.2026 — trouvé en comparant les réponses à la base du banc : « Was ist offen zu Musterstadt? » montrait l'écart d'un AUTRE chantier
//  sous l'en-tête « Baustelle : Musterstadt ». Le chantier lu dans la phrase filtre, quelle que soit la préposition.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { FRAGE, frageStellen } from "../../lib/assistent/faktenraum.js";

const QM = { drole: "qm", person: { name: "Gerda Muster" } };
const NK = (id, ort) => ({ id, titel: `Absperrung unvollständig (${ort})`, erfasstVon: "Theo Muster", erfasstAm: "2026-12-22T08:00:00.000Z", ziel: { art: "baustelle", id: ort, bezeichnung: ort } });
const welt = { jetzt: "2026-12-24T08:00:00.000Z", abweichungen: [NK("NK-1", "Probeheim Strecke"), NK("NK-2", "Musterstadt Gbf")],
  data: { weeks: [{ monday: "2026-12-21", blocks: [{ titles: ["Musterstadt Gbf"] }, { titles: ["Probeheim Strecke"] }] }] } };

describe("Abweichungen : le chantier de la phrase filtre", () => {
  beforeAll(() => _readFromFuerBank({ "josan:ort_teilname_1121": "an" }));   // allumée en production : « Musterstadt » trouve « Musterstadt Gbf »
  afterAll(() => _readFromFuerBank(null));
  for (const [satz, id] of [["Welche Abweichungen sind offen in Musterstadt?", "NK-2"], ["Welche Abweichungen sind offen zu Musterstadt?", "NK-2"], ["Welche Abweichungen sind auf Probeheim offen?", "NK-1"], ["Welche Abweichungen sind für Musterstadt Gbf offen?", "NK-2"]]) {
    it(satz, () => {
      const r = frageStellen(satz, QM, welt);
      expect(r.frage).toBe(FRAGE.ABWEICHUNGEN);
      expect(r.antwort.offen.map((x) => x.id)).toEqual([id]);
    });
  }
  it("sans chantier : toute la maison, comme hier", () => {
    expect(frageStellen("Welche Abweichungen sind offen?", QM, welt).antwort.offen.map((x) => x.id).sort()).toEqual(["NK-1", "NK-2"]);
  });
});
