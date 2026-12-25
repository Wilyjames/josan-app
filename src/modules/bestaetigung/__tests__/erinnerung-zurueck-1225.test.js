// 25.12.2026 · une Erinnerung reprise emporte son cran, et lui seul. Erfundene Namen.
import { it, expect, beforeEach } from "vitest"; import { MEM, setDemo } from "../../../lib/storage.js"; import { rueckRepository } from "../repository.js";
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); });
it("nur der Vermerk dieses Drucks geht weg, der ältere bleibt", async () => {
  const alt = new Date("2026-12-24T08:00:00Z"), neu = new Date("2026-12-25T08:00:00Z"), da = async () => Object.values((await rueckRepository.uebersicht("KW52")).erinnerungen || {}).map((l) => l.length).sort();
  await rueckRepository.erinnern("KW52", ["Ada Probe"], alt); await rueckRepository.erinnern("KW52", ["Ada Probe", "Bea Probe"], neu); expect(await da()).toEqual([1, 2]);
  expect(await rueckRepository.erinnerungZurueck("KW52", ["Ada Probe", "Bea Probe"], neu.toISOString())).toBe(2); expect(await da()).toEqual([1]);
  expect(await rueckRepository.erinnerungZurueck("KW52", ["Ada Probe"], neu.toISOString())).toBe(0); expect(await da()).toEqual([1]);
});
