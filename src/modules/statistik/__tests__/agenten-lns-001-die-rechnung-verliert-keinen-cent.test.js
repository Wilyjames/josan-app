// ============================================================
//  05.09.2026 · BEFUND LNS-001 — L'ERLÖS D'UNE RECHNUNG SE DISPERSAIT
//  AU CENTIME.
//
//  Mesuré au banc VT-LNS (docs/AUTOPILOT/VT-LNS/BEFUNDE.jsonl, LNS-001) :
//
//      trois Rechnungen ........... 41.000,00 € facturés
//      la Statistik en rendait .... 41.000,07 €
//      B01 +0,02 · B02 −0,02 · B03 +0,07
//
//  `baustellenBasis` faisait `row.erloesCt += ct(erloes[e.id])` : la part de
//  CHAQUE Einsatz était arrondie, alors que la répartition d'une facture est un
//  prorata de MINUTES. Sept centimes nés de rien, et deux exports du même écran
//  qui ne disaient pas le même total.
//
//  C'est exactement ce que la décision 4 a fermé du côté du Lohn — arrondi par
//  ligne de Lohnart et par mois, jamais par Schicht (n°230) — et qui restait
//  ouvert du côté de l'Erlös.
//
//  LA MÉTHODE EST NOMMÉE : LES PLUS GRANDS RESTES (`groessteResteCt`). On somme
//  les parts exactes, on arrondit le total UNE fois, chacun reçoit son plancher
//  de centimes, et les centimes qui manquent vont aux plus grands restes — à
//  égalité de reste, à la plus grande part ; à égalité de part, à la dernière.
//  C'est la règle que le n°76 applique déjà au résidu de la Pauschal-Umlage,
//  écrite une fois pour toutes.
//
//  LA PROMESSE QUE CES BANCS TIENNENT : la somme des parts EST le montant
//  réparti, toujours.
// ============================================================
import { describe, it, expect } from "vitest";
import { groessteResteCt, baustellenBasis, ct } from "../logic.js";

/** Un Einsatz comptant, minimal — ce que `baustellenBasis` regarde. */
const einsatz = (id, baustelle, iso) => ({
  id, baustelle, kunde: "", anr: "", date: new Date(iso + "T12:00:00"),
  wi: 0, tag: +iso.slice(8, 10), wirk: { zaehlt: true },
});

const basis = (einsaetze, erloes) => baustellenBasis({
  einsaetze, lohnBy: {}, fuelBy: {}, erloes, lohnTeile: {},
  periode: "jahr", ankerIso: new Date("2026-06-15T12:00:00"),
});

describe("LNS-001 · la méthode des plus grands restes, nommée et testée", () => {
  it("① une liste vide ne fabrique rien", () => {
    expect(groessteResteCt([])).toEqual([]);
    expect(groessteResteCt()).toEqual([]);
  });

  it("② la somme des parts EST le total arrondi une seule fois", () => {
    const teile = groessteResteCt([1000 / 3, 1000 / 3, 1000 / 3]);
    expect(teile.reduce((s, x) => s + x, 0)).toBe(ct(1000));
    expect(teile).toEqual([33333, 33333, 33334]);
  });

  it("③ le centime qui manque va au plus GRAND RESTE", () => {
    // 10,00 € (reste 0) et 10,005 € (reste 0,5) : le second l'emporte.
    expect(groessteResteCt([10, 10.005])).toEqual([1000, 1001]);
  });

  it("④ à égalité de reste, il va à la plus GRANDE PART", () => {
    expect(groessteResteCt([3.005, 2.005])).toEqual([301, 200]);
  });

  it("⑤ à égalité de part, il va à la DERNIÈRE", () => {
    expect(groessteResteCt([2.005, 2.005])).toEqual([200, 201]);
  });

  it("⑥ un total déjà exact ne fabrique pas de reste à se rendre", () => {
    // 18.000,000000000004 ne doit pas produire un plancher de 1.799.999
    // suivi d'un centime rendu : le boden se lit au millionième de centime.
    expect(groessteResteCt([18000.000000000004, 14000, 9000]))
      .toEqual([1800000, 1400000, 900000]);
  });

  it("⑦ un montant nul ou absent ne prend aucun centime", () => {
    expect(groessteResteCt([0, 1000 / 3, 1000 / 3, 1000 / 3]))
      .toEqual([0, 33333, 33333, 33334]);
  });
});

describe("LNS-001 · l'Erlös d'une Rechnung tombe au centime sur les chantiers", () => {
  it("une Rechnung étalée sur trois chantiers rend EXACTEMENT son montant", () => {
    const einsaetze = [einsatz("e1", "B01", "2026-03-02"),
      einsatz("e2", "B02", "2026-03-03"), einsatz("e3", "B03", "2026-03-04")];
    // Le prorata de minutes d'une Rechnung de 1.000,00 € sur trois Einsätze
    // égaux : trois tiers qui ne tombent pas rond.
    const erloes = { e1: 1000 / 3, e2: 1000 / 3, e3: 1000 / 3 };
    const bs = basis(einsaetze, erloes);
    const total = [...bs.values()].reduce((s, r) => s + r.erloesCt, 0);
    expect(total, "la somme des parts EST le montant facturé").toBe(ct(1000));
    // …et chaque part est à un centime près de sa valeur exacte : personne ne
    // porte l'arrondi de tout le monde.
    for (const r of bs.values())
      expect(Math.abs(r.erloesCt - 100000 / 3), r.baustelle).toBeLessThanOrEqual(1);
  });

  it("une Sammelrechnung sur DEUX chantiers ne perd rien non plus", () => {
    // Le cas que l'arrondi par chantier laissait passer : deux chantiers, des
    // parts qui tombent chacune sur un demi-centime.
    const einsaetze = [einsatz("e1", "B01", "2026-04-02"), einsatz("e2", "B02", "2026-04-03")];
    const bs = basis(einsaetze, { e1: 500.005, e2: 500.005 });
    expect([...bs.values()].reduce((s, r) => s + r.erloesCt, 0)).toBe(ct(1000.01));
  });

  it("PLUSIEURS Einsätze du même chantier s'additionnent AVANT de s'arrondir", () => {
    // C'était le cœur du défaut : trois quarts de centime par Einsatz, arrondis
    // trois fois, faisaient un centime de trop sur le chantier.
    const einsaetze = [einsatz("e1", "B01", "2026-05-04"), einsatz("e2", "B01", "2026-05-05"),
      einsatz("e3", "B01", "2026-05-06")];
    const bs = basis(einsaetze, { e1: 0.004, e2: 0.004, e3: 0.004 });
    expect(bs.get("B01").erloesCt, "0,012 € arrondis UNE fois, pas trois").toBe(1);
  });

  it("un chantier sans Erlös reste à zéro — le reste ne tombe pas sur un spectateur", () => {
    const einsaetze = [einsatz("e1", "B01", "2026-06-01"), einsatz("e2", "B02", "2026-06-02")];
    const bs = basis(einsaetze, { e1: 1000 / 3 });
    expect(bs.get("B02").erloesCt, "B02 n'a aucune facture").toBe(0);
    expect(bs.get("B01").erloesCt).toBe(ct(1000 / 3));
  });
});
