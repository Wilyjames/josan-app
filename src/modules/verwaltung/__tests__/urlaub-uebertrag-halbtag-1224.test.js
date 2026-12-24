// 24.12.2026 — urlaub:uebertrag_halbtag_1224 : une demi-journée prise avant le 01.04 ne sauve qu'un demi-jour de report. Monde inventé.
import { afterEach, describe, expect, it } from "vitest";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { uebertragWirksam, urlaubRest } from "../logic.js";

const schalte = (an) => _readFromFuerBank(an ? { "urlaub:uebertrag_halbtag_1224": "an" } : {});
afterEach(() => _readFromFuerBank({}));
const tag = (t, halb) => ({ tage: halb ? 0.5 : 1, ...(halb ? { halb: true } : {}), tageListe: [t], von: t, bis: t });
const konto = (h) => ({ jahr: 2026, anspruch: 24, uebertrag: 5, genommen: 8, gebuchteAntraege: { a: tag("2026-02-03", h), b: tag("2026-02-10", h) } });
const MAI = new Date("2026-05-04T10:00:00"), MAERZ = new Date("2026-03-02T10:00:00");

describe("report de 5 jours, deux jours pris en février", () => {
  it("deux demi-journées : AUS 2 jours sauvés, AN 1", () => {
    schalte(false); expect(uebertragWirksam(konto(true), MAI)).toBe(2); expect(urlaubRest(konto(true), MAI)).toBe(18);
    schalte(true); expect(uebertragWirksam(konto(true), MAI)).toBe(1); expect(urlaubRest(konto(true), MAI)).toBe(17);
  });
  it("jours entiers, ou avant le 01.04 : la même chose, AUS comme AN", () => {
    for (const an of [false, true]) { schalte(an); expect(uebertragWirksam(konto(false), MAI)).toBe(2); expect(uebertragWirksam(konto(true), MAERZ)).toBe(5); }
  });
});
