// 24.12.2026 · A6 — urlaub:vertrag_am_1224 : le droit aux congés lit le contrat de son année. Monde inventé.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { vertragWechsel } from "../../../lib/vertrag.js";
import { urlaubAnspruchStandardFest } from "../urlaubSaisieFest.js";

const KEY = "urlaub:vertrag_am_1224";
const schalte = (an) => _readFromFuerBank({ "verwaltung:urlaub_saisie_fest": "ein", "lohn:urlaub_regel": "an", ...(an ? { [KEY]: "an" } : {}) });
const ma = { id: "m1", name: "Emil Probemann", vertrag: "vollzeit_168", eintritt: "2024-01-01" };
const neu = { ...ma, ...vertragWechsel(ma, "teilzeit_80", "2027-01-01") };
const tag = (iso) => { vi.useFakeTimers(); vi.setSystemTime(new Date(iso + "T10:00:00Z")); };
const droits = (m) => [2026, 2027].map((j) => urlaubAnspruchStandardFest(m, j));
beforeEach(() => schalte(false));
afterEach(() => { vi.useRealTimers(); _readFromFuerBank({}); });

describe("Teilzeit préparée le 28.12.2026 pour le 01.01.2027", () => {
  it("AUS : 2026 perd la moitié ; AN : 2026 reste à la Vollzeit, 2027 suit la Teilzeit", () => {
    tag("2026-12-28"); const [voll] = droits(ma), [, teil] = droits(neu);
    expect(voll).toBeGreaterThan(teil);
    expect(droits(neu)).toEqual([teil, teil]);
    schalte(true); expect(droits(neu)).toEqual([voll, teil]);
    expect(urlaubAnspruchStandardFest(neu)).toBe(voll);
  });
  it("AN : en janvier, le compte 2026 pas encore passé garde le droit de 2026", () => {
    tag("2027-01-04"); const [voll] = droits(ma), [, teil] = droits(neu);
    schalte(true); expect(droits(neu)).toEqual([voll, teil]);
  });
  it("AN = AUS : sans changement, avec un nombre saisi, ou quand le changement a déjà commencé cette année", () => {
    tag("2026-12-28"); const mitte = { ...ma, ...vertragWechsel(ma, "teilzeit_80", "2026-10-15") };
    const alle = () => [ma, { ...neu, urlaubTage: 30 }, mitte].map(droits);
    const aus = alle(); schalte(true); expect(alle()).toEqual(aus); expect(aus[1]).toEqual([30, 30]);
  });
});
