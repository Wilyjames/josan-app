// ============================================================
//  27.10.2026 · audit FG n°3 — LE CONDUCTEUR ANNULÉ, LES PASSAGERS
//  N'EN SAVAIENT RIEN.
//
//  Scénario : Anton conduit Bruno et Carlo le 10.08. La Schicht d'Anton SEUL
//  est stornierte (`stornoKaskade`) : la FG passe en « Problem » et la
//  planification est prévenue. Bruno et Carlo, eux, n'avaient aucune cloche
//  — et le contrôle d'actualité (`aktualitaetPruefen`), qui prévient les
//  passagers d'un conducteur tombé, ne regarde que les FG « Bestätigt » :
//  il ne passait donc plus jamais. Symétrique : un passager annulé n'était
//  pas signalé au conducteur, qui l'attendait au Treffpunkt.
//
//  Attendu : dans la branche `pruefen`, chaque passager restant reçoit
//  `fg-ausfall:<fgId>:<maId>` si le conducteur est parti ; sinon le
//  conducteur est prévenu. Celui dont la Schicht est annulée n'a rien de plus
//  (il a déjà « Baustelle storniert »).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { fahrgemeinschaftenRepository, _fgGlockenRuhe } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";

const TAG = "2026-08-10", BS = "Frankfurt West";
const FG = () => ({
  datum: TAG, baustelle: BS, uhrzeit: "07:00", plaetze: 4,
  fahrer: { maId: "ma-a", name: "Anton" },
  mitfahrer: [{ maId: "ma-b", name: "Bruno" }, { maId: "ma-c", name: "Carlo" }],
});
const anMa = async (id) => (await notificationsRepository.list({ art: "ma", id }))
  .filter((n) => n.an === "ma:" + id);
const plan = (storniert) => ["Anton", "Bruno", "Carlo"].map((name) => ({ name, baustelle: BS,
  status: storniert.includes(name) ? "Storniert" : "Geplant" }));

beforeEach(() => {
  setDemo(true); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  _resetDemo();
});

describe("27.10.2026 · n°3 — la cascade d'annulation prévient ceux qui restent", () => {
  it("conducteur annulé → chaque passager restant reçoit sa cloche `fg-ausfall`", async () => {
    const fg = await fahrgemeinschaftenRepository.bestaetigen(FG(), "EL"); await _fgGlockenRuhe();
    _resetDemo();
    const w = await fahrgemeinschaftenRepository.stornoKaskade({ datum: TAG, baustelle: BS,
      eintraege: plan(["Anton"]) }, "EL"); await _fgGlockenRuhe();
    expect(w).toEqual([{ id: fg.id, wirkung: "pruefen" }]);
    for (const id of ["ma-b", "ma-c"]) {
      const n = await anMa(id);
      expect(n.map((x) => x.id), id).toEqual([`fg-ausfall:${fg.id}:${id}`]);
    }
    expect(await anMa("ma-a"), "le conducteur annulé a déjà « Baustelle storniert »").toEqual([]);
  });

  it("passager annulé → le conducteur l'apprend", async () => {
    const fg = await fahrgemeinschaftenRepository.bestaetigen(FG(), "EL"); await _fgGlockenRuhe();
    _resetDemo();
    await fahrgemeinschaftenRepository.stornoKaskade({ datum: TAG, baustelle: BS,
      eintraege: plan(["Carlo"]) }, "EL"); await _fgGlockenRuhe();
    const n = await anMa("ma-a");
    expect(n.length).toBe(1);
    expect(n[0].id).toBe(`fg-ausfall:${fg.id}:ma-a`);
    expect(n[0].text).toContain("Carlo");
    expect(await anMa("ma-c")).toEqual([]);
  });
});
