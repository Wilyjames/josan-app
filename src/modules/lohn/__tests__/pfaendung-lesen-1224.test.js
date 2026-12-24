// Z4 24.12.2026 — wer nicht voll lesen darf, bekommt den Abzug ohne Gläubiger (lohn_weitere_abzuege_lesen). Erfunden.
import { afterEach, describe, expect, it } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { neutralLesen, PFAENDUNG_KEY } from "../pfaendung.js";
const P = { id: "pf-1", maId: "ma-x", von: "2027-01", stufen: [{ ab: "2027-01", betrag: 50 }], erfasstAm: "2027-01-02" };
afterEach(() => { delete MEM[PFAENDUNG_KEY]; setDemo(false); });
describe("neutralLesen", () => {
  it("die Antwort des Servers, in der Form des Rechners", async () => expect(await neutralLesen(async (n) => ({ data: { lohnart: 2002, pfaendungen: [P] }, n }))).toEqual({ lohnart: 2002, pfaendungen: [P] }));
  it("noch nichts gespeichert : leer", async () => expect(await neutralLesen(async () => ({ data: {} }))).toEqual({ lohnart: 2002, pfaendungen: [] }));
  it("die Tür gibt es noch nicht : der Speicher, wie bisher", async () => { setDemo(true); MEM[PFAENDUNG_KEY] = { pfaendungen: [P] }; expect((await neutralLesen(async () => ({ error: { code: "PGRST202" } }))).pfaendungen).toHaveLength(1); });
  it("abgelehnt oder keine Antwort : ein Fehler, nie « kein Abzug »", async () => { for (const code of ["42501", "57014", ""]) await expect(neutralLesen(async () => ({ error: { code } }))).rejects.toThrow("nicht gelesen"); });
});
