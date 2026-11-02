// ============================================================
//  Test final 10.08 · S-079 / S-080 — LA FIN DE LA CASCADE D'UNE ANNULATION.
//
//  Wortlaut (grand scénario n°8), les quatre dernières conséquences :
//      Lohn      → 0 heure normale
//      LN        → aucun LN attendu
//      Projekte  → aucune Leistung réalisée
//      Statistik → aucun coût opérationnel FICTIF,
//                  « mais conserver les coûts réels déjà engagés
//                    selon leur véritable nature ».
//
//  Ces deux dernières lignes tirent en sens contraire, et c'est tout
//  l'intérêt du scénario : l'estimation hebdomadaire de carburant doit
//  DISPARAÎTRE (personne n'a roulé), l'avance réellement versée doit
//  RESTER (l'argent est parti). Un test qui ne tiendrait qu'un des deux
//  bouts laisserait passer la moitié de la règle.
//
//  Mesuré sur FINALTEST-BAU-009 (lundi 10.08, 07:00-15:00, Dorian
//  Hellmann, voiture) contre FINALTEST-BAU-010 (mardi, intacte) :
//
//                          normal   Storniert
//    computeWeek.schichten     2         1
//    computeWeek.net         900       450  min
//    oLN / oRE               2/2       1/1
//    Statistik · Kraftstoff  50 €      0 €   (estimation)
//    Statistik · anzahl/tage  1/1       0/0
//    kraftstoffProBaustelle  42,50 €  42,50 €  (avance réelle)
// ============================================================
import { describe, it, expect } from "vitest";
import { buildGeld } from "../lib/geld.js";
import { emptyBlock, computeWeek, weekEinsaetze, statusLabel } from "../lib/woche.js";
import { statusWirkung } from "../lib/lohn.js";
import { rentabilitaetJeBaustelle } from "../modules/statistik/logic.js";
import { kraftstoffProBaustelle } from "../modules/kraftstoff/logic.js";
import { mitStandardStammdaten } from "../lib/stammdaten.js";

const WEEK_TAG = "10.08-16.08.26";
const MONTAG = new Date(2026, 7, 10);

/** Deux journées jumelles : lundi (celle qu'on annule) et mardi (témoin). */
function mkData(status) {
  const b = emptyBlock();
  b.titles[0] = "FINALTEST-BAU-009";
  b.titles[1] = "FINALTEST-BAU-010";
  b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "InfraGo", anr: "A-2316", status };
  b.days[1] = { ...b.days[1], uhrzeit: "07:00-15:00", kunde: "InfraGo", anr: "A-2317", status: "" };
  b.pers = [{ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
  b.pers[0].perDay[0] = { funktion: "100 SI", gemeldet: "Dorian Hellmann", abgerechnet: "", auto: "X" };
  b.pers[0].perDay[1] = { funktion: "100 SI", gemeldet: "Dorian Hellmann", abgerechnet: "", auto: "X" };
  return {
    stammdaten: mitStandardStammdaten({ ma: [{ id: "ma-1", name: "Dorian Hellmann", funktion: "100 SI" }] }),
    weeks: [{ tag: WEEK_TAG, monday: MONTAG.toISOString(), blocks: [b] }],
  };
}

/** La chaîne réelle : plan → argent → rentabilité par chantier. */
function messen(status) {
  const data = mkData(status);
  const w = data.weeks[0];
  const geld = buildGeld(data, null, { fuelwk: { [WEEK_TAG]: { eur: 100 } } });
  const e0 = weekEinsaetze(w).find((e) => e.tag === 0);
  const res = rentabilitaetJeBaustelle({
    einsaetze: geld.all, lohnBy: geld.lohnBy, fuelBy: geld.fuelBy, erloes: geld.erloes,
    periode: "jahr", ankerIso: new Date(2026, 7, 12),
  });
  return {
    woche: computeWeek(w), e0, geld,
    zeile: res.zeilen.find((x) => x.baustelle === "FINALTEST-BAU-009"),
  };
}

describe("S-079 · Lohn, LN et Projekte après une annulation", () => {
  const normal = messen("");
  const storno = messen("Storniert");

  it("① 0 heure : la journée annulée quitte le compte de la semaine", () => {
    expect(normal.woche.schichten).toBe(2);
    expect(storno.woche.schichten, "il ne reste que le mardi").toBe(1);
    expect(normal.woche.net - storno.woche.net, "les 7:30 h du lundi").toBe(450);
  });

  it("② la porte du salaire ferme les trois robinets d'un coup", () => {
    const w = statusWirkung("Storniert");
    expect(w).toMatchObject({ zaehlt: false, lohn: false, zuschl: false, fuel: false, pending: false });
    expect(storno.e0.wirk.lohn, "et l'Einsatz la porte avec lui").toBe(false);
    expect(storno.e0.unbestaetigt, "ce n'est PAS une confirmation manquante").toBeFalsy();
  });

  it("③ aucun LN ni Rechnung attendus sur la journée annulée", () => {
    expect(normal.woche.oLN).toBe(2);
    expect(storno.woche.oLN, "seul le mardi en réclame encore un").toBe(1);
    expect(normal.woche.oRE).toBe(2);
    expect(storno.woche.oRE).toBe(1);
  });

  it("④ aucun Erlös : la Leistung n'a pas été fournie", () => {
    expect(storno.geld.erloes[storno.e0.id] ?? 0).toBe(0);
    expect(storno.geld.valid.some((e) => e.tag === 0), "hors de la base facturable").toBe(false);
  });

  it("⑤ et le statut se DIT — un jour annulé ne se lit pas « offen »", () => {
    expect(statusLabel("Storniert")).toBe("Storniert");
  });
});

describe("S-080 · Statistik : rien de fictif, tout ce qui a réellement coûté", () => {
  const normal = messen("");
  const storno = messen("Storniert");

  it("⑥ aucun jour d'exploitation fictif", () => {
    expect(normal.zeile.anzahl).toBe(1);
    expect(normal.zeile.tage).toBe(1);
    expect(storno.zeile.anzahl, "personne n'y est allé").toBe(0);
    expect(storno.zeile.tage).toBe(0);
  });

  it("⑦ l'ESTIMATION de carburant disparaît — personne n'a roulé", () => {
    expect(normal.zeile.kraftstoff).toBe(50);
    expect(storno.zeile.kraftstoff).toBe(0);
    expect(storno.geld.fuelBy[storno.e0.id] ?? 0).toBe(0);
  });

  it("⑧ mais l'AVANCE RÉELLEMENT VERSÉE reste au chantier", () => {
    // C'est l'autre moitié de la règle : l'argent est parti, il a coûté.
    // Son retour, s'il vient, passe par la Rückzahlung — pas par un
    // effacement rétroactif du coût.
    const fuelreq = {
      anfragen: [{ id: "A1", schichtId: `${WEEK_TAG}_0_0_0`, status: "angenommen",
        maId: "ma-1", name: "Dorian Hellmann", betragFreigegeben: 42.5, kmBerechnet: 120,
        schichtInfo: { baustelle: "FINALTEST-BAU-009" } }],
      transaktionen: [{ id: "T1", anfrageId: "A1", betrag: 42.5, maId: "ma-1" }],
      belege: [{ id: "B1", transaktionId: "T1", status: "fehlt" }], bewegungen: [],
    };
    const r = kraftstoffProBaustelle(fuelreq, {
      namen: ["FINALTEST-BAU-009"], weekTag: WEEK_TAG, bi: 0, verbrauch: 8 });
    expect(r.betrag, "42,50 € réellement envoyés").toBe(42.5);
    expect(r.anfragen).toHaveLength(1);
  });

  it("⑨ aucun Erlös fictif — et donc aucune marge inventée", () => {
    expect(storno.zeile.erloes).toBe(0);
    expect(storno.zeile.marge, "sans chiffre d'affaires, pas de pourcentage").toBeNull();
  });

  it("⑩ le chantier voisin n'a rien perdu dans l'affaire", () => {
    const data = mkData("Storniert");
    const geld = buildGeld(data, null, { fuelwk: { [WEEK_TAG]: { eur: 100 } } });
    const res = rentabilitaetJeBaustelle({
      einsaetze: geld.all, lohnBy: geld.lohnBy, fuelBy: geld.fuelBy, erloes: geld.erloes,
      periode: "jahr", ankerIso: new Date(2026, 7, 12) });
    const voisin = res.zeilen.find((x) => x.baustelle === "FINALTEST-BAU-010");
    expect(voisin.anzahl).toBe(1);
    expect(voisin.tage).toBe(1);
    expect(voisin.kraftstoff, "l'estimation de la semaine lui revient ENTIÈRE").toBe(100);
  });
});
