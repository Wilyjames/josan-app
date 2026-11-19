// ============================================================
//  07.11.2026 · MINEURS PAIE m11 (AUDIT-lohn AS-4) — LE GRUNDLOHN D'UN MOIS À DEUX TAUX.
//
//  Taux changé le 15.10 (20 → 22 €) : la paie est juste (326,00 €), mais le Stundenzettel imprimait
//  « Grundlohn 15,5 h · Satz 22,00 € · 326,00 € » — 15,5 × 22 = 341. L'homme ne pouvait pas refaire le calcul.
//  Décision 39 de Proprietaire (06.09, pour les Zuschläge) : « Le papier dit ce que la paie a fait » — les DEUX lignes
//  s'impriment. Même esprit ici : `versionen` (taux, heures, euro), une ligne par taux, SEULEMENT quand le mois
//  porte vraiment plus d'un Grundlohn (jours payés : Einsätze + absences payées, au taux de LEUR date). Un mois à un
//  seul taux garde sa ligne, son gabarit, ses chiffres. La somme des versions EST la ligne (décomposition d'un seul
//  arrondi, R02) : la dernière version reçoit le reste (centimes, Zusatz déjà ôté).
// ============================================================
import { grundlohnAm, satzHerkunft } from "../../lib/lohn.js";   // C.aud-lohn 07:24 n°1 : un taux EXPLICITE par fonction est tout entier Grundlohn (satzHerkunft.grund)
import { absenzBezahlt } from "../../lib/vertrag.js";
import { zeitKategorie } from "../../lib/funktionen.js";
import { lohnMineurAn, LOHN_MINEURS } from "../../lib/lohnMineurs.js";   // D1 (13.11) : sous lohn:grundlohn_je_satz seulement ; AUS = une seule ligne, comme avant

const R2 = (x) => Math.round(x * 100) / 100;

export function grundlohnLinie({ sd, ma, zeilen = [], stunden, satz, summe }) {
  const linie = { stunden, satz, summe };
  if (!lohnMineurAn(LOHN_MINEURS.GRUNDLOHN_JE_SATZ) || !ma || !(stunden > 0)) return linie;
  const jeSatz = new Map();
  for (const z of zeilen || []) {
    if (!z || !z.datum || !(+z.std > 0)) continue;
    if (z.art === "kategorie") { const zk = zeitKategorie(z.als); if (!zk || !zk.bezahlt || !absenzBezahlt(sd, ma, zk.id, z.datum)) continue; }
    else if (z.art !== "einsatz") continue;
    const s = R2((z.art === "einsatz" ? satzHerkunft(sd, ma.id, z.als, z.datum).grund : grundlohnAm(sd, ma.id, z.datum)) || 0);
    const v = jeSatz.get(s) || { satz: s, stunden: 0, ab: z.datum };
    v.stunden = R2(v.stunden + (+z.std || 0)); if (z.datum < v.ab) v.ab = z.datum;
    jeSatz.set(s, v);
  }
  if (jeSatz.size < 2) return linie;
  const versionen = [...jeSatz.values()].sort((a, b) => (a.ab < b.ab ? -1 : a.ab > b.ab ? 1 : 0));
  let rest = summe;
  versionen.forEach((v, i) => { v.summe = i === versionen.length - 1 ? R2(rest) : R2(v.stunden * v.satz); rest = R2(rest - v.summe); });
  return { ...linie, versionen };
}
