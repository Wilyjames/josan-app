import "../../../__tests__/_ln-abgleich-aus.js";
// A5 (24.12.2026) — die Regel « AZK weicht mehr als 20 Stunden ab » meldet sich : eingetragener Stand gegen gerechneten. Erfundene Namen.
import { it, expect } from "vitest";
import { normSd, statusWirkung } from "../../../lib/lohn.js";
import { azkVormonatAuto, azkMerkKey } from "../nachweis.js";
import { azkStandVergleich, azkVergleichSatz } from "../azkStandVergleich1224.js";
import { lohnZeilenAus, lohnAnomalien, lohnBlocker } from "../pruefassistent.js";

const N = "P-AZK-VERGLEICH", ID = "m-azk-v"; const SD = normSd({ mitarbeiter: [{ id: ID, name: N, vertrag: "vollzeit_168" }, { id: "m-zwei", name: "P-AZK-ZWEI", vertrag: "vollzeit_168" }], loehne: { [ID]: { std: 20 } }, zuschlaege: { regeln: [], feiertage: [] } });
const E = (id, tag, name = N) => ({ id, name, monday: `${tag}T00:00:00.000Z`, tag: 0, funktion: "225 ARB W", von: "06:00", bis: "14:30", net: 480, baustelle: "Muster Bf", wirk: statusWirkung(""), uhrzeit: "06:00-14:30", date: new Date(`${tag}T00:00:00.000Z`) });
const EIN = [E("okt", "2026-10-05"), E("nov", "2026-11-02")]; const gerechnet = azkVormonatAuto({ monat: "2026-11", name: N, sd: SD, einsaetze: EIN, maId: ID });
const start = (wert, ab = "2026-11", ziel = ID) => ({ id: `s-${ziel}-${ab}`, ziel, ab, werte: { startSaldo: wert }, akteur: "Lora Lohn", ts: `${ab}-02T00:00:00Z`, zurueckgenommen: null });
const V = (x = {}) => azkStandVergleich({ monat: "2026-11", sd: SD, einsaetze: EIN, ...x });
const RES = { monat: "2026-11", rows: [{ maId: ID, name: N, netMin: 480, brutto: 160, zuschlagSum: 0, rows: [] }] };
const azk = (azkStand) => lohnAnomalien(lohnZeilenAus({ res: RES, sd: SD, azkStand }), null, "2026-12-01").filter((a) => /AZK/.test(JSON.stringify(a)));

it("Startsaldo 21 Stunden neben dem gerechneten Stand : eine Meldung mit beiden Zahlen ; sie sperrt den Abschluss nicht", () => {
  const v = V({ azkEinstellungen: [start(gerechnet + 21)] }); expect(v.je.get(ID)).toEqual({ name: N, eingetragen: gerechnet + 21, gerechnet });
  const a = azk(v); expect(a).toHaveLength(1); expect(JSON.stringify(a[0])).toMatch(/von Hand eingetragen .* h, gerechnet .* h/); expect(a[0].schwere).toBe("mittel"); expect(lohnBlocker(RES, a).anomalienHoch).toBe(0); expect(azkVergleichSatz(v)).toBe("");
});
it("der Vormonat von Hand geht vor, wie in der Kette ; genau 20 Stunden melden nichts", () => {
  const merk = { [azkMerkKey(ID, "2026-11", null)]: { azkVormonat: gerechnet - 21 } }; expect(azk(V({ merk, azkEinstellungen: [start(gerechnet)] }))).toHaveLength(1); expect(azk(V({ azkEinstellungen: [start(gerechnet + 20)] }))).toHaveLength(0);
});
it("kein Eintrag : kein Vergleich, der Bildschirm sagt es ; ein Eintrag in einem anderen Monat zählt hier nicht", () => {
  const v = V({ azkEinstellungen: [start(99, "2026-10")] }); expect(v.je.size).toBe(0); expect(azk(v)).toHaveLength(0); expect(azkVergleichSatz(v)).toContain("niemand einen Stand von Hand eingetragen"); expect(azkVergleichSatz(null)).toBe("");
});
it("Übernahme ohne Geschichte in der App : kein gerechneter Stand, keine falsche Meldung", () => {
  const v = V({ azkEinstellungen: [start(80, "2026-11", "m-zwei")] }); expect([v.eingetragen, v.ohneGeschichte, v.je.size]).toEqual([1, 1, 0]); expect(azkVergleichSatz(v)).toContain("der erste in der App");
});
