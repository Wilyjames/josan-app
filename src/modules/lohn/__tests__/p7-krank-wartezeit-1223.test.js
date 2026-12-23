// P7-LOHN (23.12.2026) — un Krank à cheval sur la Wartezeit (EFZG § 3 Abs. 3) : 2 jours non payés, 1 jour payé. Monde inventé.
import { beforeEach, afterAll, describe, expect, it } from "vitest";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { kategorienLohn, normSd } from "../../../lib/lohn.js";
import { datevZeilen } from "../logic.js";
import { grundlohnZeile } from "../nachweisGrundzeile.js";

const AN = { "lohn:wartezeit_krank_baustelle": "an" };
beforeEach(() => _readFromFuerBank(AN));
afterAll(() => _readFromFuerBank({}));

const ma = { id: "m1", name: "Emil Probemann", vertrag: "vollzeit_168", eintritt: "2026-11-10" };   // droit au Krank payé dès le 08.12
const sd = normSd({ mitarbeiter: [ma], loehne: { m1: { std: 16 } }, funktionsZusaetze: {} });
const krank = (tage) => tage.map((datum) => ({ datum, kuerzel: "Krank", stunden: 8 }));
const mixte = krank(["2026-12-04", "2026-12-07", "2026-12-08"]);
const datev = (kats) => {
  const k = kategorienLohn(sd, ma, kats);
  return datevZeilen({ monat: "2026-12", rows: [{ name: ma.name, count: 0, grund: 0, brutto: k.betrag, zuschlaege: {}, katJe: k.je }] }, sd).filter((z) => z.lohnart === 1002).map((z) => [z.stunden, z.betrag]);
};

describe("Krank en partie payé", () => {
  it("le moteur paie un jour et garde les heures des deux autres", () => {
    const k = kategorienLohn(sd, ma, mixte);
    expect([k.stunden, k.betrag]).toEqual([8, 128]);
    expect(k.je.krank).toMatchObject({ stunden: 24, stundenUnbezahlt: 16, bezahlt: true, summe: 128 });
  });
  it("DATEV : AUS 24 h pour 128 € (le défaut) ; AN 8 h pour 128 €, le même argent", () => {
    expect(datev(mixte)).toEqual([[24, 128]]);
    _readFromFuerBank({ ...AN, "lohn:datev_stunden_bezahlt_1223": "an" });
    expect(datev(mixte)).toEqual([[8, 128]]);
  });
  it("tout payé ou rien payé : AN = AUS, et la forme d'avant", () => {
    const voll = krank(["2026-12-08", "2026-12-09"]), nichts = krank(["2026-12-04"]);
    expect(kategorienLohn(sd, ma, voll).je.krank).not.toHaveProperty("stundenUnbezahlt");
    expect(kategorienLohn(sd, ma, nichts).je.krank).toEqual({ kuerzel: "Krank", stunden: 8, bezahlt: false, satz: 0, summe: 0 });
    const aus = [datev(voll), datev(nichts)];
    _readFromFuerBank({ ...AN, "lohn:datev_stunden_bezahlt_1223": "an" });
    expect([datev(voll), datev(nichts)]).toEqual(aus);
  });
  it("Nachweis : la ligne Grundlohn ne retire que les heures payées", () => {
    const kategorien = kategorienLohn(sd, ma, mixte).je;
    expect(grundlohnZeile({ grundlohn: { stunden: 108, satz: 16, summe: 1728 }, kategorien })).toEqual({ stunden: 100, satz: 16, summe: 1600 });
  });
});
