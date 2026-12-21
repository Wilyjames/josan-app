// ============================================================
//  27.10.2026 · audit FG n°2 — « BEENDET » ET « WIEDER AKTIVIEREN » NE
//  PRÉVENAIENT PERSONNE.
//
//  Scénario : Anton conduit Bruno. L'Einsatzleitung clique ⏹ « beenden »
//  (FgVorschlaege.jsx, `statusSetzen(…, "Beendet")`) avec un motif, puis
//  ↺ « wieder aktivieren ». Sur release/2, ni Anton ni Bruno ne recevaient
//  un mot : Anton attendait encore Bruno au Treffpunkt d'un équipage dissous,
//  et apprenait la résurrection par hasard.
//
//  Attendu : `statusSetzen` appelle `meldeTeilnehmer(neu,
//  "fahrgemeinschaft_geaendert", …, grund)` pour ces deux gestes.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { fahrgemeinschaftenRepository, _fgGlockenRuhe } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";

const FG = () => ({
  datum: "2026-08-10", baustelle: "Frankfurt West", uhrzeit: "07:00", plaetze: 4,
  fahrer: { maId: "ma-a", name: "Anton" },
  mitfahrer: [{ maId: "ma-b", name: "Bruno" }],
});
const anMa = async (id) => (await notificationsRepository.list({ art: "ma", id }))
  .filter((n) => n.an === "ma:" + id && n.typ === "fahrgemeinschaft_geaendert");

beforeEach(() => {
  setDemo(true); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  _resetDemo();
});

describe("27.10.2026 · n°2 — l'équipage apprend la fin et le retour de sa FG", () => {
  it("« Beendet » prévient conducteur et passager, avec le motif", async () => {
    const fg = await fahrgemeinschaftenRepository.bestaetigen(FG(), "EL"); await _fgGlockenRuhe();
    _resetDemo();
    await fahrgemeinschaftenRepository.statusSetzen(fg.id, "Beendet", "EL", "Baustelle früher fertig"); await _fgGlockenRuhe();
    for (const id of ["ma-a", "ma-b"]) {
      const n = await anMa(id);
      expect(n.length, id).toBe(1);
      expect(n[0].text).toContain("Baustelle früher fertig");
    }
  });

  it("« wieder aktivieren » prévient aussi", async () => {
    const fg = await fahrgemeinschaftenRepository.bestaetigen(FG(), "EL");
    await fahrgemeinschaftenRepository.statusSetzen(fg.id, "Beendet", "EL", "Irrtum"); await _fgGlockenRuhe();
    _resetDemo();
    await fahrgemeinschaftenRepository.statusSetzen(fg.id, "Bestätigt", "EL", "doch gefahren"); await _fgGlockenRuhe();
    expect((await anMa("ma-a")).length).toBe(1);
    expect((await anMa("ma-b")).length).toBe(1);
  });
});
