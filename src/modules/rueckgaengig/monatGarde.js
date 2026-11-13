// ============================================================
//  FAUTE-A2-modules-03 · 13.11.2026 — L'ANNULATION REDIT LA GARDE DU MOIS CLOS.
//
//  `delSchichtAusfuehren` redit `monatSperrt(d)` « parce qu'entre le clic et
//  l'exécution la clôture a pu tomber » (App.jsx, S99). L'annulation
//  (`dupRueckgaengig`) arrive jusqu'à 8 à 10 s après le geste : même raison,
//  même garde. Elle ne revérifiait que `nurLesen`.
//
//  Ce fichier dit QUELS jours une annulation réécrit : ceux où le Kasten
//  d'avant (`vorher`) et celui d'après (`nachher`) diffèrent. On ne garde que
//  ces jours-là : un jour que l'annulation ne touche pas ne la bloque pas.
//
//  Pur : aucun React, aucun réseau — un banc le joue sans navigateur.
// ============================================================

import { emptyBlock } from "../../lib/woche.js";

const TAGE = [0, 1, 2, 3, 4, 5, 6];

/** La part d'un Kasten qui appartient au jour `d`, sous une forme comparable.
 *  `sid` (l'identité du jour, neuve à chaque `leererTag()`) n'est pas un contenu :
 *  on la laisse hors de la comparaison. */
export function tagesStand(block, d) {
  const b = block || {};
  const tag = b.days && b.days[d] ? Object.fromEntries(Object.entries(b.days[d]).filter(([k]) => k !== "sid")) : null;
  const zeilen = (liste) => (Array.isArray(liste) ? liste : []).map((x) => (x && x.perDay ? x.perDay[d] ?? null : null));
  return JSON.stringify([
    (b.titles && b.titles[d]) ?? null,
    tag,
    zeilen(b.pers),
    zeilen(b.mat),
  ]);
}

/** Les jours (0 à 6) qu'annuler réécrit : ceux où `vorher` et `nachher` diffèrent.
 *  `vorher` absent (Kasten né du geste) : on compare à un Kasten vide. */
export function beruehrteTage(vorher, nachher) {
  const avant = vorher || emptyBlock();
  return TAGE.filter((d) => tagesStand(avant, d) !== tagesStand(nachher, d));
}

/** L'annulation tombe-t-elle sur un mois clos ? `sperrt(d)` est `monatSperrt`
 *  (il toaste le motif et rend true). Seules les entrées de la semaine ouverte
 *  (`wi`) sont jugées : `monatSperrt` ne connaît que ses mois. S'arrête au
 *  premier refus : un seul toast. */
export function rueckgaengigGesperrt(eintraege, wi, sperrt) {
  if (typeof sperrt !== "function") return false;
  return (Array.isArray(eintraege) ? eintraege : []).some(
    (e) => e && e.wi === wi && beruehrteTage(e.vorher, e.nachher).some((d) => sperrt(d) === true),
  );
}
