// KS-12 (C5, train 41) : repris de a/l-audit-mix-1111 d34c314986 (src/__tests__/a-l-audit-mix-1111/f-01-f-02-fuelwk-schalter.test.js), chemins ajustés.
// ROUGE tant que les lignes de travail/M4/lignes/T41/KS-12.txt (geld.js + src/lib/fuelwkTreffpunkt.js) ne sont pas posées. Données inventées.
// AUDIT-1111 FLOTTE · F-01 et F-02 — LES DEUX POSITIONS DE L'INTERRUPTEUR.
//
// Le banc d'audit calcfuelweek-treffpunkt-und-verbrauch.rouge.test.js appelle
// `calcFuelWeek` à six arguments : il décrit donc l'interrupteur SUR EIN. Comme
// les deux corrections changent un montant déjà visible (euros de state:fuelwk,
// lus par la Statistik et le Cockpit), l'interrupteur est livré AUS et ce banc
// d'audit n'entre pas dans la branche — il virera au vert le jour où
// l'interrupteur sera mis sur EIN. Ici, les DEUX positions sont mesurées :
// AUS = le comportement d'aujourd'hui, mot pour mot ; EIN = ce que le banc
// d'audit attend.
// Cas inventés, repris de ceux du banc d'audit.
import { describe, it, expect, vi, beforeEach } from "vitest";

const appels = [];
// Le reste de geo.js reste RÉEL : la règle du Treffpunkt (modules/kraftstoff/
// treffpunkt.js) lit `plzVon` pour reconnaître une adresse. Un mock qui ne
// rend que `distanceKm` l'en prive — c'est le cas du banc d'audit, et c'est
// dit dans le RENDU. Seul le géocodeur est remplacé, parce qu'il sort.
vi.mock("../../../lib/geo.js", async (echt) => ({
  ...(await echt()),
  distanceKm: vi.fn(async (start, ziel) => { appels.push(ziel); return 10; }),
}));
import { calcFuelWeek } from "../../../lib/geld.js";
import { normSd } from "../../../lib/lohn.js";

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
  return { data: { weeks: [{ tag: WT, monday: new Date(2026, 10, 2).toISOString(), blocks: [b] }], stammdaten: sd }, sd };
}
const TP = "Treffpunkt: 07:00 Bahnhofstraße 10, 76137 Karlsruhe";
const BASIS = "Industriestraße 1, 68169 Mannheim";

describe("F-01/F-02 · AUS (la position livrée) : la prod ne bouge pas", () => {
  beforeEach(() => { appels.length = 0; });

  it("F-01 AUS : la destination reste l'adresse de base du bloc", async () => {
    const { data, sd } = welt({ tp: TP });
    await calcFuelWeek(data, sd, WT, {}, () => {}, null, false);
    expect(appels).toEqual([BASIS]);
  });

  it("F-02 AUS : Verbrauch vide donne toujours 0 l et 0 €", async () => {
    const { data, sd } = welt({ verbrauch: "" });
    let rec = null;
    await calcFuelWeek(data, sd, WT, {}, (v) => { rec = v[WT]; }, null, false);
    expect([rec.l, rec.eur]).toEqual([0, 0]);
  });

  it("AUS : un Verbrauch renseigné calcule comme avant (20 km, 8 l/100, 2 €/l)", async () => {
    const { data, sd } = welt({ verbrauch: 8 });
    let rec = null;
    await calcFuelWeek(data, sd, WT, {}, (v) => { rec = v[WT]; }, null, false);
    expect([rec.km, rec.l, rec.eur]).toEqual([20, 1.6, 3.2]);
  });
});

describe("F-01/F-02 · EIN : ce que le banc d'audit attend", () => {
  beforeEach(() => { appels.length = 0; });

  it("F-01 EIN : le Treffpunkt du jour est la destination, comme l'écran FuelSec", async () => {
    const { data, sd } = welt({ tp: TP });
    await calcFuelWeek(data, sd, WT, {}, () => {}, null, true);
    expect(appels).toEqual(["Bahnhofstraße 10, 76137 Karlsruhe"]);
  });

  it("F-02 EIN : Verbrauch vide prend le défaut de l'écran (8 l/100), pas 0 €", async () => {
    const { data, sd } = welt({ verbrauch: "" });
    let rec = null;
    await calcFuelWeek(data, sd, WT, {}, (v) => { rec = v[WT]; }, null, true);
    expect([rec.l, rec.eur]).toEqual([1.6, 3.2]);
  });

  it("EIN sans Treffpunkt : la base reste la destination (aucun nom de chantier au géocodeur)", async () => {
    const { data, sd } = welt({ tp: "" });
    await calcFuelWeek(data, sd, WT, {}, () => {}, null, true);
    expect(appels).toEqual([BASIS]);
  });

  it("EIN, Treffpunkt illisible : on retombe sur la base, le calcul ne s'arrête pas", async () => {
    const { data, sd } = welt({ tp: "Treffpunkt: 07:00" });
    let rec = null;
    await calcFuelWeek(data, sd, WT, {}, (v) => { rec = v[WT]; }, null, true);
    expect(appels).toEqual([BASIS]);
    expect(rec.fails).toBe(0);
  });
});
