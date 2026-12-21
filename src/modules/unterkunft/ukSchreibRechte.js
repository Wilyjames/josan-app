// ============================================================
//  UK-07 · 14.11.2026 — LA SURCHARGE DES STAMMDATEN, JUSQU'AUX ONGLETS
//  DE L'UNTERKUNFT (audit 08-B7/B8).
//
//  LE CONSTAT. `darfSchreiben(bereich, drole, overrides)` sait lire la
//  surcharge rangée dans les Stammdaten depuis le 10.09.2026. Quatre écrans
//  de l'Unterkunft l'appelaient SANS troisième argument, et le cockpit ne
//  passait `schreibRechte` à AUCUN onglet : la décision de la direction
//  (« Unterkunft : seulement la Verwaltung ») s'affichait dans les
//  Stammdaten et ne fermait aucun bouton ici. Quatre autres écrans
//  (Verträge, Zuordnungen, Kaution, Probleme) déclaraient déjà la prop et
//  recevaient `undefined` — le repli standard, sans un mot.
//
//  LE REFUS EST NEUF, DONC IL PASSE PAR UN INTERRUPTEUR. Fermer un bouton
//  qui s'ouvrait hier n'est pas une correction d'affichage : quelqu'un
//  travaille avec. `unterkunft:schreibrechte` est AUS au départ — la
//  surcharge reste alors nulle et l'écran se comporte exactement comme
//  aujourd'hui. AN, la surcharge descend telle quelle et `darfSchreiben`
//  tranche (une surcharge vide ou inexploitable retombe sur le standard,
//  c'est `schreibRollen` qui le garantit, pas nous).
//
//  UN SEUL ENDROIT TIENT L'INTERRUPTEUR : le cockpit. Les onglets reçoivent
//  une prop déjà filtrée et ne connaissent pas le nom de la clé.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const UK_SCHREIBRECHTE_SCHALTER = "unterkunft:schreibrechte";

/** L'interrupteur est-il AN ? (lecture défensive : sans carte, c'est AUS) */
export const ukSchreibRechteAn = () => {
  try { return schalterAn(UK_SCHREIBRECHTE_SCHALTER); } catch { return false; }
};

/** La surcharge à descendre aux onglets : `null` tant que l'interrupteur est AUS. */
export const ukSchreibRechte = (o) => (ukSchreibRechteAn() && o && typeof o === "object" ? o : null);
