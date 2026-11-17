// D7 (17.11.2026) · journal AZK : une correction saisie juste après minuit (Berlin) est datée de son jour de Berlin,
// pas du jour UTC (la veille). Clé lohn:azk_journal_berlintag_1117 — AUS = la date d'avant. MONDE INVENTÉ.
import { describe, it, expect, afterEach } from "vitest";
import { azkJournalFuer } from "../../modules/lohn/nachweis.js";
import { AZK_JOURNAL_BERLINTAG_SCHALTER, azkKorrekturTag } from "../../modules/lohn/azkJournalTag.js";
import { lohnEntscheidSetzen } from "../../lib/lohnEntscheide1111.js";
import { sdMit, NAME, MA } from "../../modules/lohn/__tests__/audit/_audit-welt.js";

const zeile = (ts) => azkJournalFuer({ name: NAME, sd: sdMit(), einsaetze: [], maId: MA, bisMonat: "2026-11", bereich: "baustelle",
  azkKorrekturen: [{ id: "k1", maId: MA, monat: "2026-11", stunden: 2, grund: "Test", ts }] }).find((x) => x.art === "korrektur-zeile");
const NACHT = "2026-10-31T23:30:00.000Z";   // = 01.11.2026 00:30 à Berlin
const kern = (z) => ({ stunden: z.stunden, richtung: z.richtung, davor: z.davor, danach: z.danach, monat: z.monat });

afterEach(() => lohnEntscheidSetzen(AZK_JOURNAL_BERLINTAG_SCHALTER, null));

describe("D7 · date d'une correction AZK", () => {
  it("AN : 00:30 à Berlin le 01.11. → la ligne porte le 01.11., pas le 31.10.", () => {
    lohnEntscheidSetzen(AZK_JOURNAL_BERLINTAG_SCHALTER, true);
    expect(zeile(NACHT).datum).toBe("2026-11-01");
  });
  it("AN : en plein jour rien ne bouge ; heures et soldes de la ligne sont les mêmes qu'AUS", () => {
    const aus = zeile(NACHT), tagAus = zeile("2026-11-10T09:00:00.000Z");
    lohnEntscheidSetzen(AZK_JOURNAL_BERLINTAG_SCHALTER, true);
    expect(zeile("2026-11-10T09:00:00.000Z")).toEqual(tagAus);
    expect(kern(zeile(NACHT))).toEqual(kern(aus));
  });
  it("AN : horodatage absent ou illisible → comme avant (le mois, ou les dix premiers caractères)", () => {
    lohnEntscheidSetzen(AZK_JOURNAL_BERLINTAG_SCHALTER, true);
    expect(zeile(undefined).datum).toBe("2026-11");
    expect(azkKorrekturTag("kein Datum")).toBe("kein Datum");
  });
  it("AUS (défaut) : la date d'avant, le jour UTC", () => {
    expect(zeile(NACHT).datum).toBe("2026-10-31");
    expect(azkKorrekturTag(NACHT)).toBe("2026-10-31");
  });
});
