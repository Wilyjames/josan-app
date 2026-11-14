// ST-16 (train 42) · réserve ST-05 — « le fixe compté depuis l'entrée surestime
// les mois payés à l'heure ». TÉMOIN, sans code : le seau Büro de la Statistik
// (firmenSeaue) passe par bueroLohnMonat, qui lit `konfigAm(konfig, monat)`
// (L04, `lohn:buero_kondition_datiert`, M1.ba-03 12.11). Interrupteur L04 EIN :
// un mois payé à l'heure ne porte plus le fixe, dans la paie COMME dans la
// Statistik. L04 AUS : les deux comptent le fixe depuis l'entrée — la même
// limite des deux côtés, jamais deux chiffres.
import { describe, it, expect, afterEach } from "vitest";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { firmenSeaue } from "../../modules/statistik/firmenkosten.js";
import { bueroLohnMonat } from "../../modules/lohn/buero.js";
import { BUERO_KONDITION_DATIERT_SCHALTER, konditionDatiertAn } from "../../modules/lohn/bueroDatiert.js";

const sd = { mitarbeiter: [{ id: "MA-B", name: "Büro Test", eintritt: "2026-01-01" }] };
// À l'heure jusqu'en juin ; fixe 3000 €/mois à partir de juillet (condition datée L04).
const bueroKonfig = { "MA-B": { modus: "fix", fixgehalt: 3000, stundenTag: 8, abMonat: "2026-07",
  frueher: [{ modus: "stunden", fixgehalt: null, stundenTag: 8 }], von: "Lohnbüro", ts: "2026-07-01T08:00:00.000Z" } };
const paie = (monate) => monate.reduce((s, m) => s + ((bueroLohnMonat([], sd, m, bueroKonfig)["MA-B"] || {}).betrag || 0), 0);
const stat = (anker) => firmenSeaue({ geld: null, sd, einsaetze: [], buero: [], bueroKonfig, periode: "quartal", anker }).buero;
const Q2 = ["2026-04", "2026-05", "2026-06"], Q3 = ["2026-07", "2026-08", "2026-09"];

describe("ST-16 · le fixe ne court que du mois où il vaut — Statistik = paie", () => {
  afterEach(() => _readFromFuerBank(null));

  it("L04 EIN : Q2 (à l'heure) sans fixe, Q3 fixe — mêmes chiffres des deux côtés", () => {
    _readFromFuerBank({ [BUERO_KONDITION_DATIERT_SCHALTER]: "an" });
    expect(konditionDatiertAn()).toBe(true);
    expect(paie(Q2)).toBe(0); expect(stat("2026-05-15")).toBe(0);
    expect(paie(Q3)).toBe(9000); expect(stat("2026-08-15")).toBe(9000);
  });

  it("L04 AUS : la limite connue, mais la Statistik dit encore ce que la paie verse", () => {
    _readFromFuerBank(null);
    expect(konditionDatiertAn()).toBe(false);
    expect(stat("2026-05-15")).toBe(paie(Q2));
    expect(stat("2026-08-15")).toBe(paie(Q3));
  });
});
