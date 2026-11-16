// ============================================================
//  fix31 · 11.11.2026 (décision A) — le repli client du renommage recopie
//  conf2 (la paie) MÊME SI l'écriture du retour ouvert (state:warueck) est
//  refusée. Avant : offeneRueckUmhaengen passait d'abord, son refus (42501,
//  la garde des parts refuse warueck à la Verwaltung) jetait, et conf2
//  restait sous l'ancien nom. Le refus est simulé sur sSet(state:warueck).
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const REFUS = { an: false };
vi.mock("../../lib/storage.js", async (orig) => {
  const echt = await orig();
  return { ...echt, sSet: async (k, v, ...rest) => {
    if (REFUS.an && k === "state:warueck") { const e = new Error("kein Schreibbereich für state:warueck"); e.code = "42501"; throw e; }
    return echt.sSet(k, v, ...rest);
  } };
});

const { MEM, setDemo } = await import("../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { RUECK_KEY, CONF2_KEY } = await import("../../modules/bestaetigung/repository.js");
const { bestaetigungNamenRepository } = await import("../../modules/bestaetigung/namenUmhaengen.js");

const TAG = "12.10-18.10.26";
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setVerlaufAkteur(null); REFUS.an = false; vi.spyOn(console, "warn").mockImplementation(() => {}); });

describe("fix31 · conf2 d'abord, un refus sur warueck ne la défait pas", () => {
  it("warueck refusé → conf2 recopiée sous le nom neuf, l'ancienne clef reste, le renommage aboutit", async () => {
    MEM[CONF2_KEY] = { [`${TAG}_ana alt`]: { b0: true } };
    const rueck = [{ id: "w1", tag: TAG, name: "Ana Alt", st: "offen" }];
    MEM[RUECK_KEY] = rueck;
    REFUS.an = true;
    const n = await bestaetigungNamenRepository.umhaengen("Ana Alt", "Ana Neu");
    expect(n).toBe(1);
    expect(MEM[CONF2_KEY][`${TAG}_ana neu`]).toEqual({ b0: true });
    expect(MEM[CONF2_KEY][`${TAG}_ana alt`]).toEqual({ b0: true });
    expect(MEM[RUECK_KEY]).toEqual(rueck);   // refusé : le retour reste tel quel
  });
  it("sans refus : conf2 ET le retour ouvert suivent (comportement A1 gardé)", async () => {
    MEM[CONF2_KEY] = { [`${TAG}_ana alt`]: { b0: true } };
    MEM[RUECK_KEY] = [{ id: "w1", tag: TAG, name: "Ana Alt", st: "offen" }];
    await bestaetigungNamenRepository.umhaengen("Ana Alt", "Ana Neu");
    expect(MEM[CONF2_KEY][`${TAG}_ana neu`]).toEqual({ b0: true });
    expect(MEM[RUECK_KEY][0]).toMatchObject({ name: "Ana Neu", name_vorher: "Ana Alt" });
  });
});
