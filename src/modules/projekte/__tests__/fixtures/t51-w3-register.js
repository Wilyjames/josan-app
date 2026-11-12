// T51 · W3 — le jeu FICTIF du registre (docs/T51-BANCS.md §0.2 LV, §0.4 registre R1–R6), converti en
// Nachträge de l'app (statut stocké = celui de l'app ; la correspondance est celle de trackerStatus.js).
// + un Nachtrag sans Los (E16) et un storniert. Aucun nom réel, aucun montant réel.
// Nom propre à W3 (pas `t51-vier-lose.js`) : W2 et W4 posent le leur, aucun conflit d'ajout.
const LV = [
  { nr: "01.01.0010.", kurztext: "[h] Einsatz Sicherungsaufsicht", preis: 50, mengeLV: 1000, mengeNT: 0 },   // P1
  { nr: "01.02.0010.", kurztext: "[h] Einsatz Sicherungspersonal", preis: 40, mengeLV: 2000, mengeNT: 0 },   // P2
  { nr: "03.01.0010.", kurztext: "[St] Schutzhaltsignal (Sh2), auf- und abbauen", preis: 100, mengeLV: 40, mengeNT: 0 },   // P3
  { nr: "03.02.0020.", kurztext: "[d] Erdungsvorrichtung", preis: 20, mengeLV: 200, mengeNT: 0 },   // P4
];
export const [P1, P2, P3, P4] = LV.map((p) => p.nr);
const los = (n, mengeNT = {}) => ({ id: `los_${n}`, projektNr: `Los ${n}`, titel: `Los ${n}`, abrufe: [], rechnungsSchluessel: [],
  positionen: LV.map((p) => ({ ...p, mengeNT: mengeNT[p.nr] || 0 })) });
export const LOSE = [los("010"), los("011", { [P4]: 50 }), los("012"), los("013")];   // 011 P4 : NT manuelle 50 (§0.4)
export const PROJEKT = { id: "P-T51", titel: "Projekt T51 (fiktiv)", lose: LOSE };

const pos = (nr, menge, extra = {}) => { const p = LV.find((x) => x.nr === nr); return { nr, kurztext: p.kurztext, einheit: "", preis: p.preis, menge, ...extra }; };
const nt = (id, nr, losNr, status, positionen, extra = {}) => ({ id, nr, projektId: PROJEKT.id, ref: losNr ? `lv:los_${losNr}` : null, typ: "budget",
  betreff: `NT ${nr}`, status, betrag: positionen.reduce((s, p) => s + p.preis * p.menge, 0), positionen,
  ...(status !== "erfasst" && status !== "pruefung" ? { eingereichtTs: "2026-05-04T08:00:00.000Z" } : {}),
  ...(status === "genehmigt" || status === "abgerechnet" ? { genehmigtTs: "2026-05-20T08:00:00.000Z" } : {}), verlauf: [], ...extra });

export const NACHTRAEGE = [
  nt("r1", "N-001", "010", "eingereicht", [pos(P1, 300)]),                              // R1 Beantragt
  nt("r2", "N-002", "010", "erfasst", [pos(P3, 10)]),                                   // R2 Entwurf
  nt("r3", "N-003", "011", "genehmigt", [pos(P2, 500, { mengeGenehmigt: 400 })]),       // R3 Genehmigt, accordé 400 sur 500
  nt("r4", "N-004", "011", "abgelehnt", [pos(P1, 200)]),                                // R4 Abgelehnt
  nt("r5", "N-005", "011", "genehmigt", [pos(P3, 5, { mengeGenehmigt: null })]),        // R5 Genehmigt, Menge genehmigt VIDE
  nt("r6", "N-006", "013", "eingereicht", [pos(P1, 50)]),                               // R6 Beantragt
  nt("x1", "N-007", null, "eingereicht", [pos(P2, 10)]),                                // E16 : sans Los
  nt("x2", "N-008", "010", "storniert", [pos(P4, 3)]),                                  // storniert : hors registre par défaut
];
