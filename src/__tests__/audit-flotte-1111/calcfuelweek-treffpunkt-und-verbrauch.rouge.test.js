// AUDIT-1111 Flotte — FAUTES F-01 et F-02 (src/lib/geld.js#calcFuelWeek, porteur A.chef-lib).
// Cas inventés. Rouge sur la prod @9a67ffc849.
//
// F-01 : l'ordre HOTFIX-FLOTTE (11.11) dit « partout, l'adresse du chantier est
// celle du Treffpunkt » (src/lib/baustellenOrt.js). L'écran FuelSec (App.jsx
// l.12433 zielVon) la suit ; calcFuelWeek — qui ÉCRIT les euros de la semaine
// dans state:fuelwk — prend encore l'adresse de base du bloc.
// F-02 : Verbrauch vidé dans les paramètres (App.jsx l.12469 écrit "") →
// FuelSec affiche avec 8 l/100 par défaut, calcFuelWeek écrit 0 l et 0 €.
import { describe, it, expect, vi, beforeEach } from "vitest";

const appels = [];
vi.mock("../../lib/geo.js", () => ({
  distanceKm: vi.fn(async (start, ziel) => { appels.push(ziel); return 10; }),
}));
import { calcFuelWeek } from "../../lib/geld.js";
import { normSd } from "../../lib/lohn.js";

const WT = "02.11-08.11.26";
const leerTag = (tp = "") => ({ uhrzeit: "07:00 - 15:00", kunde: "Kunde X", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp, ap: "" });
function welt({ tp = "", verbrauch = 8 } = {}) {
  const b = {
    addr: "Industriestraße 1, 68169 Mannheim", rechnr: "", titles: Array(7).fill("Bau Test"),
    days: Array(7).fill(null).map(() => leerTag(tp)),
    pers: [{ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }], mat: [],
  };
  b.pers[0].perDay[0] = { funktion: "100 SI", gemeldet: "Erika Beispiel", abgerechnet: "", auto: "x" };
  const sd = normSd({ mitarbeiter: [{ id: "m1", name: "Erika Beispiel", start: "Speyer Hbf" }], verbrauch, preis: 2 });
  const week = { tag: WT, monday: new Date(2026, 10, 2).toISOString(), blocks: [b] };
  return { data: { weeks: [week], stammdaten: sd }, sd };
}

describe("AUDIT flotte F-01/F-02 — calcFuelWeek", () => {
  beforeEach(() => { appels.length = 0; });

  it("F-01 : le Treffpunkt du jour est la destination (comme l'écran FuelSec)", async () => {
    const { data, sd } = welt({ tp: "Treffpunkt: 07:00 Bahnhofstraße 10, 76137 Karlsruhe" });
    await calcFuelWeek(data, sd, WT, {}, () => {}, null);
    expect(appels).toEqual(["Bahnhofstraße 10, 76137 Karlsruhe"]);
  });

  it("F-02 : Verbrauch vide → même défaut que l'écran (8 l/100), pas 0 €", async () => {
    const { data, sd } = welt({ verbrauch: "" });
    let rec = null;
    await calcFuelWeek(data, sd, WT, {}, (v) => { rec = v[WT]; }, null);
    // 10 km aller → 20 km, 8 l/100 → 1,6 l, 2 €/l → 3,20 €
    expect(rec.l).toBe(1.6);
    expect(rec.eur).toBe(3.2);
  });
});
