// ============================================================
//  LAUF 3 · 08.10.2026 — LE RECOURS GENERAL PAR ANCRE, POUR LES SEIZE PROFILS.
//
//  Le joueur conduit ici tout geste du Drehbuch v3 qu'aucun motif de
//  `FAMILIEN` ne reconnait et qui porte au moins une ancre CONFIRMEE. Le
//  compte sous lequel il tourne est celui du PROFIL DU GESTE, choisi par
//  `spielen.mjs` : un geste de l'Einsatzleitung se lit chez l'Einsatzleitung,
//  jamais chez le master. C'est la difference d'avec les recettes `u-*`, que
//  le concept fait lire une fois sous master (§10 point 2).
//
//  Ce qu'elle prouve et ce qu'elle ne prouve pas est ecrit une seule fois,
//  dans _vt2609-l3-anker.mjs, et ne se recopie pas ici.
// ============================================================
import { recoursParAnker } from "./_vt2609-l3-anker.mjs";

export const probe = recoursParAnker({
  nom: "rz-l3-anker",
  origine: "LAUF 3 · recours general par ancre (concept §5 et §6 ; DREHBUCH-14-TAGE.json, champs anker et deckt)",
});
