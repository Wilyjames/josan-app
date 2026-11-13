// T51 · W2 calcul — le jeu FICTIF de docs/T51-BANCS.md §0 : 4 Lose, 17 positions (4 avec LV), 6 lignes de registre, 15 LN.
// Toutes les quantités, tous les prix, toutes les dates sont inventés. Aucun nom réel, aucun montant réel.
export const PARAM = { alarm: 0.25, warn: 0.4, mwst: 0.19, ziel: 0.5, beginn: "2026-01-01", ende: "2026-12-31" };
const LV = { 0: ["01.01.0010.", "[h] Einsatz Sicherungsaufsicht", 50, 1000], 5: ["01.02.0010.", "[h] Einsatz Sicherungspersonal", 40, 2000],
  10: ["03.01.0010.", "[St] Schutzhaltsignal (Sh2), auf- und abbauen", 100, 40], 15: ["03.02.0020.", "[d] Erdungsvorrichtung", 20, 200] };
export const NR = { P1: "01.01.0010.", P2: "01.02.0010.", P3: "03.01.0010.", P4: "03.02.0020." };
/** 17 positions : lignes 11 à 27 ; P1 = 11, P2 = 16, P3 = 21, P4 = 26 ; les 13 autres vides (prix 0, LV 0). */
export const positionen = (mengeNT = {}) => Array.from({ length: 17 }, (_, i) => {
  const v = LV[i]; if (!v) return { nr: `09.00.${String(i).padStart(4, "0")}.`, kurztext: "", preis: 0, mengeLV: 0, mengeNT: 0 };
  return { nr: v[0], kurztext: v[1], preis: v[2], mengeLV: v[3], mengeNT: mengeNT[v[0]] || 0 };
});
const PREIS = { [NR.P1]: 50, [NR.P2]: 40, [NR.P3]: 100, [NR.P4]: 20 };
const lnBrutto = (m) => Math.round(Object.entries(m).reduce((s, [nr, q]) => s + q * PREIS[nr], 0) * 1.19 * 100) / 100;
const m = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [NR[k], v]));
/** brutto « = » : la Rechnung égale au LN-Wert brutto. */
const ab = (ln, datum, rechnungNr, brutto, bezahltAm, mengen) => { const mm = m(mengen); return { ln, datum, rechnungNr, rechnungBrutto: brutto === "=" ? lnBrutto(mm) : brutto, bezahltAm, mengen: mm }; };

export const LOS = {
  "010": { id: "los_010", titel: "Los 010", projektNr: "9010", positionen: positionen(), abrufe: [
    ab("010-1", "2026-03-31", "RE-010-1", "=", "2026-04-15", { P1: 400, P2: 600, P3: 20, P4: 40 }),
    ab("010-2", "2026-05-31", "RE-010-2", 52800, "2026-06-20", { P1: 350, P2: 600, P3: 20, P4: 40 }),
    ab("010-3", "2026-06-30", "RE-010-3", "=", "", { P1: 100, P2: 200 }),
    ab("010-4", "2026-07-15", "", 0, "", { P1: 50 }),
    ab("", "2026-07-20", "", 0, "", { P2: 10 }),
  ] },
  "011": { id: "los_011", titel: "Los 011", projektNr: "9011", positionen: positionen({ [NR.P4]: 50 }), tracker: { budgetNetto: 130000, ntManuellEur: 2000 }, abrufe: [
    ab("011-1", "2026-01-20", "RE-011-1", "=", "2026-02-05", { P1: 650, P2: 1500, P3: 10, P4: 100 }),
    ab("011-2", "2026-02-10", "RE-2026-020", 1190, "2026-02-20", { P1: 20 }),
    ab("011-3", "2026-02-15", "RE-011-3", "=", "", { P2: 50 }),
    ab("011-3", "2026-02-16", "RE-011-4", "=", "", { P2: 60 }),
  ] },
  "012": { id: "los_012", titel: "Los 012", projektNr: "9012", positionen: positionen(), abrufe: [
    ab("012-1", "2026-03-10", "RE-012-1", "=", "", { P1: 100, P2: 100 }),
    ab("012-2", "2026-03-20", "RE-2026-020", 2380, "", { P1: 40 }),
    ab("012-3", "2026-03-25", "RE-012-3", 0, "", { P3: 5 }),
    ab("012-4", "2026-04-05", "RE-012-4", "=", "", { P4: 10 }),
  ] },
  "013": { id: "los_013", titel: "Los 013", projektNr: "9013", positionen: positionen(), abrufe: [
    ab("013-1", "", "RE-013-1", "=", "2026-11-20", { P1: 700, P2: 500, P3: 45 }),
    ab("013-2", "", "RE-013-2", 52361, "2026-11-30", { P2: 1100 }),
  ] },
};
export const REGISTER = [
  { losId: "los_010", nr: NR.P1, status: "beantragt", mengeBeantragt: 300 },
  { losId: "los_010", nr: NR.P3, status: "entwurf", mengeBeantragt: 10 },
  { losId: "los_011", nr: NR.P2, status: "genehmigt", mengeBeantragt: 500, mengeGenehmigt: 400 },
  { losId: "los_011", nr: NR.P1, status: "abgelehnt", mengeBeantragt: 200 },
  { losId: "los_011", nr: NR.P3, status: "genehmigt", mengeBeantragt: 5 },
  { losId: "los_013", nr: NR.P1, status: "beantragt", mengeBeantragt: 50 },
];
export const projekt = (lose = LOS) => ({ id: "pj-erfunden", titel: "Strecke Erfunden", lose: ["010", "011", "012", "013"].map((k) => lose[k]) });
export const pos = (losStand, k) => losStand.positionen.find((p) => p.nr === NR[k]);
