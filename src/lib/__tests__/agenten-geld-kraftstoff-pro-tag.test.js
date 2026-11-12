// ============================================================
//  03.09.2026 — LE PROPRIÉTAIRE TRANCHE (Q23) : LE CARBURANT DE LA SEMAINE
//  SE LIT AUSSI JOUR PAR JOUR.
//
//  CE QUE MESURAIT L'ÉTAT D'AVANT. `calcFuelWeek` (src/lib/geld.js) ne rendait
//  qu'un TOTAL DE SEMAINE — `{km, l, eur, n}` — écrit dans `state:fuelwk`. Or la
//  semaine de ce banc, **31.08 → 06.09.2026**, tient dans DEUX MOIS : un jour en
//  août, six en septembre. Tout écran qui veut un jour ou un mois n'avait que
//  deux issues, fausses toutes les deux :
//    · diviser le total par sept — des euros de carburant apparaissent les jours
//      où personne n'a roulé, et le mois d'août reçoit six jours de septembre ;
//    · renoncer — le carburant disparaît de la vue « jour » et de la vue « mois ».
//
//  LA DÉCISION. La répartition se construit AU MOMENT DU CALCUL, le seul endroit
//  où chaque Einsatz porte encore son jour : `rec.proTag = { "YYYY-MM-DD":
//  {km, l, eur, n} }`, et la somme des jours vaut EXACTEMENT le total de la
//  semaine — au dixième de km, au dixième de litre et au centime.
//
//  LE PIÈGE QUE CE BANC TIENT OUVERT, c'est l'ARRONDI. Les chiffres choisis ici
//  ne sont pas décoratifs : arrondis chacun de leur côté, les sept jours donnent
//  211,4 km / 16,8 l / 33,84 € pendant que la semaine annonce 211,5 km / 16,9 l /
//  33,83 €. Trois écarts, dans les trois unités, DONT UN DANS LE MAUVAIS SENS
//  (+1 dixième de km, +1 dixième de litre, −1 centime). Affichés côte à côte, ils
//  font douter des deux nombres. Le résidu est donc recollé sur le plus gros jour.
//
//  RÉFÉRENCE : la décision de le propriétaire du 03.09.2026 (Q23) et le contrat annoncé
//  par l'en-tête de `calcFuelWeek` — jamais son implémentation.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

// Le géocodeur ne doit JAMAIS partir sur le réseau depuis un banc : on lui donne
// une suite de distances connues, dans l'ordre où `calcFuelWeek` les demande
// (bloc → jour → personne). C'est le seul voisin remplacé ; tout le reste
// (`weekEinsaetze`, `maByName`, `normSd`, les dates) est le VRAI.
const HIN = [13.37, 8.11, 21.49, 5.06, 17.73, 9.95, 30.02]; // km ALLER, un par jour
let ruf = 0;
vi.mock("../geo.js", () => ({
  distanceKm: vi.fn(async () => (ruf < HIN.length ? HIN[ruf++] : null)),
}));

import { calcFuelWeek, fuelProTag } from "../geld.js";
import { normSd, setPausenregel, PAUSE_DEF } from "../lohn.js";

const WT = "31.08-06.09.26";
const MONTAG = new Date(2026, 7, 31); // lundi 31.08.2026 — le dimanche tombe le 06.09
const TAGE = ["2026-08-31", "2026-09-01", "2026-09-02", "2026-09-03", "2026-09-04", "2026-09-05", "2026-09-06"];

const leerTag = () => ({ uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "" });
const leerPers = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });

/** Une semaine à cheval sur deux mois : 7 jours d'Einsatz avec voiture, plus —
 *  au 02.09 — un SECOND Mitarbeiter dont le point de départ manque (donc « ohne
 *  Route »). `monday` peut être retiré pour jouer la semaine indatable. */
function mkData({ ohneMontag = false } = {}) {
  const b = {
    addr: "Karlsruhe Gbf, Gleis 3", rechnr: "", titles: Array(7).fill("Karlsruhe Gbf"),
    days: Array(7).fill(null).map(() => ({ ...leerTag(), uhrzeit: "07:00 - 15:00", kunde: "DB Netz" })),
    pers: [leerPers(), leerPers()], mat: [],
  };
  for (let d = 0; d < 7; d++) b.pers[0].perDay[d] = { funktion: "100 SI", gemeldet: "Max Muster", abgerechnet: "", auto: "x" };
  // Mercredi 02.09 : une voiture de plus, mais son Mitarbeiter n'a pas d'adresse
  // de départ → `fails++`. Elle doit rester VISIBLE dans le `n` de son jour.
  b.pers[1].perDay[2] = { funktion: "100 SI", gemeldet: "Ohne Start", abgerechnet: "", auto: "x" };
  const sd = normSd({
    mitarbeiter: [{ id: "m1", name: "Max Muster", start: "Speyer Hbf" }, { id: "m2", name: "Ohne Start", start: "" }],
    verbrauch: 8, preis: 2,
  });
  const week = { tag: WT, blocks: [b] };
  if (!ohneMontag) week.monday = MONTAG.toISOString();
  return { data: { weeks: [week], stammdaten: sd }, sd };
}

/** Somme d'un champ de `proTag`, en unités ENTIÈRES — additionner des flottants
 *  arrondis fabrique son propre écart, et ce banc mesure l'écart des AUTRES. */
const summe = (proTag, feld, einheit) =>
  Object.values(proTag || {}).reduce((s, v) => s + Math.round((v[feld] || 0) * einheit), 0);

async function rechne(opts) {
  const { data, sd } = mkData(opts);
  let geschrieben = null;
  const rec = await calcFuelWeek(data, sd, WT, {}, (v) => { geschrieben = v; }, null);
  return { rec, geschrieben };
}

beforeEach(() => { ruf = 0; setPausenregel(PAUSE_DEF()); });

describe("Q23 · calcFuelWeek écrit AUSSI la répartition par jour", () => {
  it("le total de la semaine n'a pas bougé — la décision AJOUTE, elle ne recalcule rien", async () => {
    const { rec } = await rechne();
    expect(rec.km).toBe(211.5);
    expect(rec.l).toBe(16.9);
    expect(rec.eur).toBe(33.83);
    expect(rec.n).toBe(8);   // 7 jours + la voiture sans route du 02.09
    expect(rec.fails).toBe(1);
  });

  it("proTag porte les SEPT jours réels, datés — un en août, six en septembre", async () => {
    const { rec } = await rechne();
    expect(Object.keys(rec.proTag).sort()).toEqual(TAGE);
    const august = Object.keys(rec.proTag).filter((t) => t.startsWith("2026-08"));
    const september = Object.keys(rec.proTag).filter((t) => t.startsWith("2026-09"));
    expect(august).toEqual(["2026-08-31"]);
    expect(september).toHaveLength(6);
  });

  it("LE CONTRAT — la somme des jours vaut le total de la semaine, au centime près", async () => {
    const { rec } = await rechne();
    expect(summe(rec.proTag, "km", 10), "km").toBe(Math.round(rec.km * 10));
    expect(summe(rec.proTag, "l", 10), "Liter").toBe(Math.round(rec.l * 10));
    expect(summe(rec.proTag, "eur", 100), "EUR").toBe(Math.round(rec.eur * 100));
    expect(summe(rec.proTag, "n", 1), "Einsätze").toBe(rec.n);
  });

  it("la coupure du MOIS ne perd ni ne double un euro : août + septembre = la semaine", async () => {
    const { rec } = await rechne();
    const parMois = (p) => Object.entries(rec.proTag).filter(([t]) => t.startsWith(p))
      .reduce((s, [, v]) => s + Math.round(v.eur * 100), 0);
    expect(parMois("2026-08")).toBe(428);          // le seul jour d'août : 4,28 €
    expect(parMois("2026-09")).toBe(3383 - 428);
    expect(parMois("2026-08") + parMois("2026-09")).toBe(Math.round(rec.eur * 100));
  });

  it("chaque jour porte SA distance — jamais le septième du total", async () => {
    const { rec } = await rechne();
    expect(rec.proTag["2026-08-31"].km).toBe(26.7);  // 13,37 km aller-retour
    expect(rec.proTag["2026-09-03"].km).toBe(10.1);  //  5,06 km aller-retour
    // Le septième du total (30,2 km) n'apparaît nulle part : personne n'invente
    // une moyenne pour le jour où l'on n'a pas roulé autant.
    Object.values(rec.proTag).forEach((v) => expect(v.km).not.toBe(30.2));
  });

  it("LE PIÈGE DE L'ARRONDI — le résidu se recolle sur le plus gros jour, dans les trois unités", async () => {
    const { rec } = await rechne();
    // Arrondi naïf du 06.09 (60,04 km) : 60,0 km · 4,8 l · 9,61 €.
    // Corrigé du résidu de la semaine (+1 dixième, +1 dixième, −1 centime) :
    expect(rec.proTag["2026-09-06"].km).toBe(60.1);
    expect(rec.proTag["2026-09-06"].l).toBe(4.9);
    expect(rec.proTag["2026-09-06"].eur).toBe(9.6);
    // …et c'est bien le plus GROS jour qui le porte, pas un jour au hasard.
    const maxKm = Math.max(...Object.values(rec.proTag).map((v) => v.km));
    expect(rec.proTag["2026-09-06"].km).toBe(maxKm);
  });

  it("une voiture SANS ROUTE reste visible : elle compte dans le n de son jour, avec 0 km", async () => {
    const { rec } = await rechne();
    expect(rec.proTag["2026-09-02"].n, "deux voitures le 02.09, une sans route").toBe(2);
    expect(rec.proTag["2026-09-02"].km, "seule celle qui a une route porte des km").toBe(43);
    expect(summe(rec.proTag, "n", 1)).toBe(rec.n);
  });

  it("la répartition part dans state:fuelwk avec le reste — pas seulement dans la valeur rendue", async () => {
    const { rec, geschrieben } = await rechne();
    expect(geschrieben[WT].proTag).toEqual(rec.proTag);
    expect(geschrieben[WT].proTagVollstaendig).toBe(true);
    expect(geschrieben[WT].undatiert).toBe(0);
  });
});

describe("Q23 · le choix PRUDENT quand la semaine ne sait pas se dater", () => {
  it("sans lundi, aucun jour n'est inventé — la semaine le DIT au lieu de se taire", async () => {
    const { rec } = await rechne({ ohneMontag: true });
    expect(rec.km, "les totaux, eux, restent justes").toBe(211.5);
    expect(rec.proTag).toEqual({});
    expect(rec.proTagVollstaendig).toBe(false);
    expect(rec.undatiert).toBe(8);
  });
});

describe("Q23 · fuelProTag — la règle d'arrondi, seule", () => {
  it("sans résidu à recoller, chaque jour s'arrondit pour lui-même", () => {
    const out = fuelProTag({ "2026-09-01": { km: 10, n: 1 }, "2026-09-02": { km: 20, n: 2 } }, null, 8, 2, false);
    expect(out["2026-09-01"]).toEqual({ km: 10, l: 0.8, eur: 1.6, n: 1 });
    expect(out["2026-09-02"]).toEqual({ km: 20, l: 1.6, eur: 3.2, n: 2 });
  });
  it("à égalité de kilomètres, c'est le jour le plus ANCIEN qui porte le résidu — le calcul est reproductible", () => {
    const roh = { "2026-09-02": { km: 10, n: 1 }, "2026-09-01": { km: 10, n: 1 } };
    const a = fuelProTag(roh, { km: 201, l: 16, eur: 320 }, 8, 2, true);
    const b = fuelProTag(roh, { km: 201, l: 16, eur: 320 }, 8, 2, true);
    expect(a["2026-09-01"].km).toBe(10.1);
    expect(a["2026-09-02"].km).toBe(10);
    expect(b).toEqual(a);
  });
});
