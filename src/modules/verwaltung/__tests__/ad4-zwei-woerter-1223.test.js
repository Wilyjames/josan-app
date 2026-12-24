// 24.12.2026 — verwaltung:ad4_zwei_woerter_1223 : der anteilige Urlaub versteht « ein » und « an ». Erfundene Personen.
import { describe, it, expect, afterEach } from "vitest";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { AD4_SCHALTER, AD4_ZWEI_WOERTER_SCHALTER, ad4UrlaubAnteiligAn } from "../urlaubAnteilig.js";
import { urlaubAnspruchStandardFest } from "../urlaubSaisieFest.js";
import { urlaubAnspruchAnzeige, urlaubRestAnzeige } from "../logic.js";

// Wie in der Produktion : die Urlaubsregel spricht, « Urlaub/J. » geht vor.
const PROD = { "verwaltung:urlaub_saisie_fest": "ein", "lohn:urlaub_regel": "an", "lohn:urlaub_regel_tage": "an", [AD4_SCHALTER]: "an" };
const NEU = { ...PROD, [AD4_ZWEI_WOERTER_SCHALTER]: "an" };
afterEach(() => _readFromFuerBank(null));

//        Person, Fiche, Jahr, heute, danach
const FAELLE = [
  ["Eintritt 15.03.", { vertrag: "vollzeit_168", eintritt: "2026-03-15" }, 2026, 24, 23],
  ["Eintritt 01.07.", { vertrag: "vollzeit_168", eintritt: "2026-07-01" }, 2026, 24, 12],
  ["Eintritt 01.10.", { vertrag: "vollzeit_168", eintritt: "2026-10-01" }, 2026, 24, 6],
  ["Eintritt 01.12.", { vertrag: "vollzeit_168", eintritt: "2026-12-01" }, 2026, 24, 2],
  ["Teilzeit, Eintritt 01.10.", { vertrag: "teilzeit_80", eintritt: "2026-10-01" }, 2026, 12, 3],
  ["30 Tage in der Fiche, Eintritt 01.10.", { vertrag: "vollzeit_168", urlaubTage: 30, eintritt: "2026-10-01" }, 2026, 30, 8],
  ["Austritt 30.06.", { vertrag: "vollzeit_168", eintritt: "2020-04-01", austritt: "2026-06-30" }, 2026, 24, 12],
  ["Austritt 15.08.", { vertrag: "vollzeit_168", eintritt: "2020-04-01", austritt: "2026-08-15" }, 2026, 24, 22.33],
  ["Austritt 31.01.2027", { vertrag: "vollzeit_168", eintritt: "2020-04-01", austritt: "2027-01-31" }, 2027, 24, 2],
  ["Teilzeit, Eintritt 15.03.", { vertrag: "teilzeit_80", eintritt: "2026-03-15" }, 2026, 12, 12],
  ["ganzes Jahr", { vertrag: "vollzeit_168", eintritt: "2020-04-01" }, 2026, 24, 24],
  ["Eintritt 01.10.2026, Konto 2027", { vertrag: "vollzeit_168", eintritt: "2026-10-01" }, 2027, 24, 24],
  ["Minijob ohne Anspruch", { vertrag: "geringfuegig_40", eintritt: "2026-10-01" }, 2026, null, null],
];

describe("verwaltung:ad4_zwei_woerter_1223", () => {
  it.each(FAELLE)("%s", (_, ma, jahr, heute, danach) => {
    _readFromFuerBank(PROD); expect(urlaubAnspruchStandardFest(ma, jahr)).toBe(heute);
    _readFromFuerBank(NEU); expect(urlaubAnspruchStandardFest(ma, jahr)).toBe(danach);
    _readFromFuerBank({ ...PROD, [AD4_SCHALTER]: "ein" }); expect(urlaubAnspruchStandardFest(ma, jahr)).toBe(danach);   // « ein » : derselbe Wert
  });
  it("nur « an » macht die neue Tür auf ; ohne ad4 rechnet sie nichts", () => {
    for (const w of [undefined, "ein", "aus", true, "AN"]) { _readFromFuerBank({ ...PROD, [AD4_ZWEI_WOERTER_SCHALTER]: w }); expect(ad4UrlaubAnteiligAn()).toBe(false); }
    for (const w of [undefined, "aus", "", true]) { _readFromFuerBank({ ...NEU, [AD4_SCHALTER]: w }); expect(ad4UrlaubAnteiligAn()).toBe(false); }
    _readFromFuerBank(NEU); expect(ad4UrlaubAnteiligAn()).toBe(true);
  });
  it("ein von Hand erfasster Anspruch bleibt, genommene Tage bleiben, der Rest folgt dem Anspruch", () => {
    const ma = { vertrag: "vollzeit_168", eintritt: "2026-10-01" }, now = new Date("2026-12-24T12:00:00");
    const rest = (konto) => { const std = urlaubAnspruchStandardFest(ma, 2026); return [urlaubAnspruchAnzeige(konto, std), urlaubRestAnzeige(konto, now, std)]; };
    const hand = { jahr: 2026, anspruch: 24, genommen: 8 }, leer = { jahr: 2026, genommen: 8 };
    _readFromFuerBank(PROD); const h0 = rest(hand), l0 = rest(leer);
    _readFromFuerBank(NEU); const h1 = rest(hand), l1 = rest(leer);
    expect(h1).toEqual(h0);
    expect([l0[0].wert, l0[1].wert]).toEqual([24, 16]);
    expect([l1[0].wert, l1[1].wert]).toEqual([6, -2]);   // mehr genommen als anteilig zusteht : der Rest wird negativ, kein Tag verschwindet
  });
});
