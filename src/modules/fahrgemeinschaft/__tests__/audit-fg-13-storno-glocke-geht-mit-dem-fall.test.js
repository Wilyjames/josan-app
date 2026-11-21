// ============================================================
//  27.10.2026 · audit FG n°13 — LA CLOCHE DU STORNO RESTAIT APRÈS
//  « GEKLÄRT ».
//
//  Scénario : la Schicht d'Anton (conducteur) est stornierte le 10.08, Bruno
//  reste : `stornoKaskade` passe la FG en « Problem », ouvre un cas
//  (`sonstiges`, « Schicht storniert — … ») et sonne `fg-storno:<profil>:<fgId>`
//  aux profils Fahrgemeinschaft et Einsatzleitung. On règle le cas
//  (`geklaert`). Sur release/2, `fgProblemGlockenIds` ne connaissait pas cet
//  id : les deux cloches « neu ordnen » sonnaient encore pour un cas réglé.
//
//  Attendu : clarifier le cas du storno retire `fg-storno:<profil>:<fgId>` ;
//  un AUTRE cas de la même FG ne l'emporte pas.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { fahrgemeinschaftenRepository, fgProblemRepository, FG_STORNO_EMPFAENGER, _fgGlockenRuhe } from "../repository.js";
import { fgProblemGlockenIds } from "../glocken.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";

const TAG = "2026-08-10", BS = "Frankfurt West";
const FG = () => ({ datum: TAG, baustelle: BS, plaetze: 4,
  fahrer: { maId: "ma-a", name: "Anton" }, mitfahrer: [{ maId: "ma-b", name: "Bruno" }] });
const storno = async (drole) => (await notificationsRepository.list({ art: "dispo", drole }))
  .filter((n) => n.typ === "fahrgemeinschaft_storno");

beforeEach(() => {
  setDemo(true); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  _resetDemo();
});

describe("27.10.2026 · n°13 — la cloche du storno part avec son cas", () => {
  it("geklärt → plus de `fg-storno` chez les deux profils", async () => {
    const fg = await fahrgemeinschaftenRepository.bestaetigen(FG(), "EL");
    await fahrgemeinschaftenRepository.stornoKaskade({ datum: TAG, baustelle: BS,
      eintraege: [{ name: "Anton", baustelle: BS, status: "Storniert" }, { name: "Bruno", baustelle: BS }] }, "EL"); await _fgGlockenRuhe();
    for (const r of FG_STORNO_EMPFAENGER) expect((await storno(r)).length, r).toBe(1);
    const [p] = await fgProblemRepository.liste();
    expect(p.fgId).toBe(fg.id);
    await fgProblemRepository.geklaert(p.id, "EL", "neu organisiert"); await _fgGlockenRuhe();
    for (const r of FG_STORNO_EMPFAENGER) expect(await storno(r), r).toEqual([]);
  });

  it("un autre cas de la même FG ne retire pas la cloche du storno", () => {
    const ids = fgProblemGlockenIds({ id: "p2", fgId: "fg9", typ: "fahrzeug_problem", text: "TÜV abgelaufen" });
    expect(ids.some((i) => i.startsWith("fg-storno:"))).toBe(false);
    const sto = fgProblemGlockenIds({ id: "p1", fgId: "fg9", typ: "sonstiges",
      text: "Schicht storniert — Anton fährt nicht mehr mit; Bruno muss neu organisiert werden" });
    expect(sto).toEqual(expect.arrayContaining(["fg-storno:fahrgemeinschaft:fg9", "fg-storno:einsatzleiter:fg9"]));
  });
});
