// ============================================================
//  T51 — LE JEU FICTIF COMMUN DES BANCS (docs/T51-BANCS.md §0), à la forme de l'app.
//  4 Lose (010…013) × 17 positions (4 avec un LV, 13 vides), LN, factures, registre.
//  Tout est INVENTÉ : quantités, prix, dates, numéros. Aucun nom réel, aucun montant réel.
//  Correspondance des statuts du registre (T51-TABLEUR-VERS-APP §A.1) :
//   Entwurf → erfasst · Beantragt → eingereicht · Genehmigt → genehmigt · Abgelehnt → abgelehnt.
//  R5 « Genehmigt sans Menge genehmigt » : dans l'app, une Menge genehmigt absente se lit
//  = Menge demandée (écart E4, W3 refusera la décision sans quantité) ; le jeu pose donc
//  `mengeGenehmigt: 0` pour garder l'effet du tableur (aucun).
// ============================================================
export const OZ = ["01.01.0010", "01.01.0020", "01.01.0030", "01.01.0040", "01.01.0050", "01.02.0010", "01.02.0020", "01.02.0030", "01.02.0040", "01.02.0050",
  "03.01.0010", "03.01.0020", "03.01.0030", "03.01.0040", "03.02.0010", "03.02.0020", "03.02.0030"];
export const P1 = "01.01.0010", P2 = "01.02.0010", P3 = "03.01.0010", P4 = "03.02.0020";
const LV = { [P1]: ["[h] Einsatz Sicherungsaufsicht", 50, 1000], [P2]: ["[h] Einsatz Sicherungspersonal", 40, 2000],
  [P3]: ["[St] Schutzhaltsignal (Sh2), auf- und abbauen", 100, 40], [P4]: ["[d] Erdungsvorrichtung", 20, 200] };
const positionen = (hand = {}) => OZ.map((nr) => {
  const [kurztext, preis, mengeLV] = LV[nr] || [`[h] Position ${nr} (erfunden)`, 0, 0];
  return { nr, kurztext, einheit: (/^\[([^\]]+)\]/.exec(kurztext) || [])[1] || "", preis, mengeLV, mengeNT: 0, ...(hand[nr] != null ? { mengeNTManuell: hand[nr] } : {}) };
});
const ln = (nr, datum, rechnungNr, rechnungBrutto, bezahltAm, mengen) => ({ ln: nr, datum, rechnungNr, rechnungBrutto, bezahltAm, mengen });

export const PARAMETER = { alarm: 0.25, warn: 0.40, mwst: 0.19, ziel: 0.50, beginn: "2026-01-01", ende: "2026-12-31" };

export function vierLose() {
  return {
    id: "p-t51", titel: "Maßnahme T51 (erfunden)", kunde: "Kunde X (erfunden)", zeitraum: { von: "2026-01-01", bis: "2026-12-31" },
    vertrag: { auftraggeber: "<Firma>", vergabeNr: "V-0000 (erfunden)", massnahme: "Maßnahme T51 (erfunden)" },
    lose: [
      { id: "los_010", projektNr: "010", kurz: "Los 010", titel: "Abschnitt A (erfunden)", positionen: positionen(), rechnungsSchluessel: [], abrufe: [
        ln("010-1", "2026-03-31", "RE-010-1", 55692, "2026-04-15", { [P1]: 400, [P2]: 600, [P3]: 20, [P4]: 40 }),
        ln("010-2", "2026-05-31", "RE-010-2", 52800, "2026-06-20", { [P1]: 350, [P2]: 600, [P3]: 20, [P4]: 40 }),
        ln("010-3", "2026-06-30", "RE-010-3", 15470, null, { [P1]: 100, [P2]: 200 }),
        ln("010-4", "2026-07-15", "", 0, null, { [P1]: 50 }),
        ln("", "2026-07-20", "", 0, null, { [P2]: 10 }),
      ] },
      { id: "los_011", projektNr: "011", kurz: "Los 011", titel: "Abschnitt B (erfunden)", positionen: positionen({ [P4]: 50 }), budgetNetto: 130000, ntManuellNetto: 2000, rechnungsSchluessel: [], abrufe: [
        ln("011-1", "2026-01-20", "RE-011-1", 113645, "2026-02-05", { [P1]: 650, [P2]: 1500, [P3]: 10, [P4]: 100 }),
        ln("011-2", "2026-02-10", "RE-2026-020", 1190, "2026-02-20", { [P1]: 20 }),
        ln("011-3", "2026-02-15", "RE-011-3", 2380, null, { [P2]: 50 }),
        ln("011-3", "2026-02-16", "RE-011-4", 2856, null, { [P2]: 60 }),
      ] },
      { id: "los_012", projektNr: "012", kurz: "Los 012", titel: "Abschnitt C (erfunden)", positionen: positionen(), rechnungsSchluessel: [], abrufe: [
        ln("012-1", "2026-03-10", "RE-012-1", 10710, null, { [P1]: 100, [P2]: 100 }),
        ln("012-2", "2026-03-20", "RE-2026-020", 2380, null, { [P1]: 40 }),
        ln("012-3", "2026-03-25", "RE-012-3", 0, null, { [P3]: 5 }),
        ln("012-4", "2026-04-05", "RE-012-4", 238, null, { [P4]: 10 }),
      ] },
      { id: "los_013", projektNr: "013", kurz: "Los 013", titel: "Abschnitt D (erfunden)", positionen: positionen(), rechnungsSchluessel: [], abrufe: [
        ln("013-1", null, "RE-013-1", 70805, "2026-11-20", { [P1]: 700, [P2]: 500, [P3]: 45 }),
        ln("013-2", null, "RE-013-2", 52361, "2026-11-30", { [P2]: 1100 }),
      ] },
    ],
  };
}

const nt = (id, losId, nr, menge, status, mengeGenehmigt) => ({ id, projektId: "p-t51", nr: id, ref: `lv:${losId}`, typ: "budget", status, betrag: 0,
  positionen: [{ nr, menge, ...(mengeGenehmigt !== undefined ? { mengeGenehmigt } : {}) }] });
export function register() {
  return [
    nt("NT-01", "los_010", P1, 300, "eingereicht"),
    nt("NT-02", "los_010", P3, 10, "erfasst"),
    nt("NT-03", "los_011", P2, 500, "genehmigt", 400),
    nt("NT-04", "los_011", P1, 200, "abgelehnt"),
    nt("NT-05", "los_011", P3, 5, "genehmigt", 0),
    nt("NT-06", "los_013", P1, 50, "eingereicht"),
  ];
}
