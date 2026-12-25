// « Wohnt noch dort » geht genau zurück : der alte Tag der Nachfrage steht wieder da ; hat jemand danach neu bestätigt, bleibt es (FONCTIONS-1, 25.12.2026). Haus und Name erfunden.
import { beforeEach, expect, it } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { UNTERKUNFT_KEY } from "../../unterkunft/repository.js";
import { HAUS_WIDERRUF } from "../../../lib/assistent/widerruf1224/haus.js";
import { a5dHausTueren } from "../voll1224/haus-a5d.js";

const T = a5dHausTueren(), A = { unterkunftId: "u1", belegungId: "b1", von: "Test Eins", profil: "unterkunft" }, HIN = "unterkunftAufenthaltBestaetigen", HER = HAUS_WIDERRUF[HIN].porte;
const tag = async () => (await sGet(UNTERKUNFT_KEY, null)).unterkuenfte[0].belegungen[0].nachgefasstAm ?? null;
const legen = (nachgefasstAm) => sSet(UNTERKUNFT_KEY, { unterkuenfte: [{ id: "u1", name: "Haus Übung", belegungen: [{ id: "b1", name: "Ada Muster", von: "2026-12-01", bis: "", ...(nachgefasstAm ? { nachgefasstAm } : {}) }] }] });
beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; });

it("hin und genau zurück, mit und ohne früheren Tag", async () => {
  for (const alt of ["2026-12-10", null]) { await legen(alt); const r = await T[HIN](A); expect(r.ok).toBe(true); expect(await tag()).not.toBe(alt); expect((await T[HER]({ ...A, ergebnis: r })).ok).toBe(true); expect(await tag()).toBe(alt); }
});
it("inzwischen neu bestätigt : es bleibt, und der Satz sagt es", async () => {
  await legen("2026-12-10"); const r = await T[HIN](A); await legen("2027-01-05"); const z = await T[HER]({ ...A, ergebnis: r }); expect(z.ok).toBe(false); expect(z.refus.text).toContain("inzwischen neu bestätigt"); expect(await tag()).toBe("2027-01-05");
});
