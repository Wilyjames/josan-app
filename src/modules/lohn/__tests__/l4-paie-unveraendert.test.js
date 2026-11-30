// ============================================================
//  M9 · lot L4 (30.11.2026) — LE CALCUL DE PAIE NE CHANGE PAS (condition de la coordination, 30.11).
//  Ce banc est VERT sur eab71a3d38 ET sur la pointe, sous TZ=UTC et sous TZ=Europe/Berlin : pour les deux
//  fichiers touchés (lohn/logic.js, lohn/pruefassistent.js), les heures, les Brutto, les Zuschläge, la
//  simulation d'avant-clôture (interrupteur lohn:pruef_vorschuss_faellig AUS) et le compte des Lohn-Blocker
//  sont IDENTIQUES. Modèle : origin/m9/berlin-tag-paie, src/__tests__/c3ox-paie/paie-unveraendert.test.jsx.
//  DONNÉES INVENTÉES (aucune personne, aucun montant réels).
// ============================================================
import { describe, it, expect } from "vitest";
import { emptyBlock, weekEinsaetze } from "../../../lib/woche.js";
import { dayDate } from "../../../lib/dates.js";
import { berechneLohnMonat } from "../logic.js";
import { lohnZeilenAus, lohnAnomalien, lohnSimulation, lohnBlocker } from "../pruefassistent.js";

const A = "Testa Erfunden", B = "Probe Erfunden";
// Deux semaines INVENTÉES de novembre, écrites par un poste à Berlin (monday = minuit de Berlin en ISO) :
// une Schicht de jour, une Schicht de nuit, un dimanche.
function woche(tag, monday, schichten) {
  const b = emptyBlock();
  b.titles[0] = "BANK-L4-PAIE";
  schichten.forEach(([d, uhrzeit]) => { b.days[d] = { ...b.days[d], uhrzeit, kunde: "Kunde (erfunden)", anr: "A-0042" }; });
  const zeile = (n) => ({ perDay: Array(7).fill(null).map((_, d) => ({ funktion: schichten.some(([x]) => x === d) ? "100 SI" : "",
    gemeldet: schichten.some(([x]) => x === d) ? n : "", abgerechnet: "", auto: "" })) });
  b.pers = [zeile(A), zeile(B)];
  return { tag, monday, blocks: [b] };
}
const W = [
  woche("16.11-22.11.26", "2026-11-15T23:00:00.000Z", [[0, "07:00-15:30"], [2, "22:00-06:00"], [6, "08:00-14:00"]]),
  woche("23.11-29.11.26", "2026-11-22T23:00:00.000Z", [[1, "06:00-14:00"], [4, "18:00-23:30"]]),
];
const sd = { mitarbeiter: [{ id: "m1", name: A }, { id: "m2", name: B }], loehne: { m1: { std: 18.5 }, m2: { std: 21 } } };
const einsaetze = W.flatMap((w) => weekEinsaetze(w).map((e) => ({ ...e, date: dayDate(w.monday, e.tag), monday: w.monday })));
const VORSCHUESSE = [
  { id: "v1", typ: "vorschuss", status: "genehmigt", mitarbeiterId: "m1", name: A, betrag: 150, abzugFaellig: "2026-12-15" },
  { id: "v2", typ: "vorschuss", status: "genehmigt", mitarbeiterId: "m2", name: B, betrag: 80, abzugFaellig: "2026-11-15", abzuege: [{ monat: "2026-10", betrag: 30 }] },
];
const ABZUEGE = [{ maId: "m2", maName: B, betrag: 22.4 }];

const geld = (res) => res.rows.map((r) => [r.name, r.netMin, Math.round(r.brutto * 100), Math.round((r.zuschlagSum || 0) * 100), r.count]).sort();

// Les valeurs MESURÉES sur eab71a3d38 (30.11.2026), fuseau par fuseau. ATTENTION — constat préexistant, signalé
// au rapport et NON corrigé (règle « la paie ne change pas ») : sous TZ=UTC, les Zuschläge de ce même mois sont
// plus élevés que sous Berlin (la Schicht de nuit et le dimanche sont jugés sur l'horloge de l'APPAREIL). Le banc
// fige chaque fuseau tel qu'il est : il prouve l'invariance du lot, il ne valide pas la valeur UTC.
const FUSEAU = Intl.DateTimeFormat().resolvedOptions().timeZone;
const ERWARTET = {
  UTC: {
    geld: [["Probe Erfunden", 2070, 97125, 13125, 5], ["Testa Erfunden", 2070, 85563, 11563, 5]],
    summe: { count: 10, netMin: 4140, grund: 1362.75, zuschlagSum: 246.88, brutto: 1826.88, ausfallMin: 0, katStunden: 0, katBetrag: 0,
      vmaTage: 2, vma: 16, mindestTage: 8, mindestMin: 660, mindest: 217.25, mitarbeiter: 2, bruttoGerundet: 1826.88 },
    zeilen: [["Probe Erfunden", 34.5, 971.25, 131.25, 50, 22.4], ["Testa Erfunden", 34.5, 855.63, 115.63, 150, 0]],
    sim: { brutto: 1826.88, stunden: 69, vorschuesse: 200, kraftstoff: 22.4, abzuege: 222.4, ausfallStunden: 0, abwesenheitStunden: 0,
      auszahlung: 1604.48, offeneKorrekturen: 4, vormonatBrutto: null, veraenderung: null, veraenderungProzent: null, abschlussBereit: false },
    blocker: [4, 0],
  },
  "Europe/Berlin": {
    geld: [["Probe Erfunden", 2070, 95025, 11025, 5], ["Testa Erfunden", 2070, 83713, 9713, 5]],
    summe: { count: 10, netMin: 4140, grund: 1362.75, zuschlagSum: 207.38, brutto: 1787.38, ausfallMin: 0, katStunden: 0, katBetrag: 0,
      vmaTage: 2, vma: 16, mindestTage: 8, mindestMin: 660, mindest: 217.25, mitarbeiter: 2, bruttoGerundet: 1787.38 },
    zeilen: [["Probe Erfunden", 34.5, 950.25, 110.25, 50, 22.4], ["Testa Erfunden", 34.5, 837.13, 97.13, 150, 0]],
    sim: { brutto: 1787.38, stunden: 69, vorschuesse: 200, kraftstoff: 22.4, abzuege: 222.4, ausfallStunden: 0, abwesenheitStunden: 0,
      auszahlung: 1564.98, offeneKorrekturen: 4, vormonatBrutto: null, veraenderung: null, veraenderungProzent: null, abschlussBereit: false },
    blocker: [4, 0],
  },
};
const E = ERWARTET[FUSEAU];

describe.skipIf(!E)(`la paie de novembre (inventée) est la même avant et après le lot L4 (${FUSEAU})`, () => {
  it("berechneLohnMonat : minutes, Brutto, Zuschläge et nombre de Schichten par personne, et la somme du mois", () => {
    const res = berechneLohnMonat({ einsaetze, sd, konfig: {}, monat: "2026-11" });
    expect(geld(res)).toEqual(E.geld);
    expect(res.summe).toEqual(E.summe);
  });
  it("lohnZeilenAus + simulation d'avant-clôture + Lohn-Blocker (interrupteur AUS) : mêmes heures, mêmes euros", () => {
    const res = berechneLohnMonat({ einsaetze, sd, konfig: {}, monat: "2026-11" });
    const z = lohnZeilenAus({ res, vorschuesse: VORSCHUESSE, kraftstoff: ABZUEGE, sd });
    expect(z.map((x) => [x.name, x.stunden, x.brutto, x.zuschlaege, x.vorschussOffen, x.kraftstoffAbzugOffen])).toEqual(E.zeilen);
    const an = lohnAnomalien(z, null, "2026-11-30");
    expect(lohnSimulation({ zeilen: z, anomalien: an })).toEqual(E.sim);
    const blk = lohnBlocker(res, an);
    expect([blk.anomalienHoch, blk.ohneSatz]).toEqual(E.blocker);
  });
});
