// ============================================================
//  KS-12 (C5, train 41) — fichier NEUF, pour que geld.js ne prenne que 4 lignes REMPLACÉES (lignes travail/M4/lignes/T41/KS-12.txt).
//  Source : a/l-audit-mix-1111 @d2c7aba6e7, commit d34c314986 (F-01/F-02), bloc de fin de geld.js repris tel quel.
//  L'interrupteur se lit dans lib/schalterKarte.js (lecteur pur, T40 voie B), pas dans data/backendFlag.js : geld.js est
//  atteint par le graphe pur de la paie (t40-regel-graph-rein).
// ============================================================
import { clean } from "./format.js";
import { baustellenOrt } from "./baustellenOrt.js";

// ============================================================
//  AUDIT-1111 FLOTTE · F-01 et F-02 — `calcFuelWeek` ÉCRIT DES EUROS, ET ILS
//  NE DISAIENT PAS LA MÊME CHOSE QUE L'ÉCRAN.
//
//  F-01 · l'ordre HOTFIX-FLOTTE (11.11, propriétaire §3) dit « partout, l'adresse
//  du chantier est celle du Treffpunkt » (`lib/baustellenOrt.js`). L'écran
//  FuelSec le suit (App.jsx `zielVon`) ; ce calcul-ci, qui écrit les euros de
//  la semaine dans `state:fuelwk` — ceux que lisent la Statistik et le Cockpit
//  — prenait encore l'adresse de base du bloc. Les deux chiffres divergeaient.
//
//  F-02 · le Verbrauch vidé dans les paramètres (App.jsx écrit "") donnait
//  0 l et 0 € ici, pendant que l'écran affichait avec son défaut de 8 l/100.
//
//  POURQUOI UN INTERRUPTEUR, ET LIVRÉ ÉTEINT. Les deux corrections changent un
//  MONTANT DÉJÀ VISIBLE : les euros carburant d'une semaine déjà calculée
//  bougent au prochain calcul. Un montant ne change pas sans que quelqu'un
//  l'ait décidé. L'interrupteur est donc livré AUS — la prod garde exactement
//  son comportement d'aujourd'hui — et sa fiche est dans `docs/schalter`.
//
//  ÉCRIT EN FIN DE MODULE à dessein : M2 travaille au même moment sur la marge
//  de ce fichier (`FIN_DEF`, en tête), et rien ne doit décaler ses lignes.
// ============================================================
export const FLOTTE_FUELWK_SCHALTER = "flotte:fuelwk_treffpunkt";

/** F-02 · le Verbrauch que PREND L'ÉCRAN. `normSd` pose 8 avec `??`, qui ne
 *  rattrape pas la chaîne vide ; l'écran, lui, lit `verbrauch||8`. On lit donc
 *  comme l'écran. (Conséquence nommée : un 0 saisi vaut 8, exactement comme à
 *  l'écran — aucun véhicule ne consomme 0 l/100, et les deux chiffres doivent
 *  d'abord se rejoindre.) */
export function fuelVerbrauch(sd, schalterEin) {
  const v = sd && sd.verbrauch;
  if (!schalterEin) return v;
  return (+v) || 8;
}

/** F-01 · la destination d'un Einsatz, Treffpunkt d'abord, comme `zielVon` de
 *  l'écran FuelSec. Le repli est la `basis` déjà calculée — jamais le NOM du
 *  chantier (R08) — et toute panne de résolution retombe dessus en silence,
 *  comme à l'écran : un calcul d'euros ne s'arrête pas sur un Treffpunkt
 *  illisible, il garde l'adresse de base.
 *  Les deux chemins de résolution (`kurzLinkPunkt`, `adresseAusPunkt`) ne sont
 *  pas injectés ici : un Treffpunkt écrit en clair se lit sans eux, un lien
 *  court ne se suit pas depuis ce calcul et retombe sur la base. */
export async function fuelZielMitTreffpunkt(week, e, basis) {
  try {
    const b = week && week.blocks && week.blocks[e.block];
    const o = await baustellenOrt({ days: b && b.days, addr: basis }, e.tag, {});
    if (o && o.quelle === "treffpunkt" && clean(o.adresse)) return clean(o.adresse);
  } catch { /* repli : l'adresse de base */ }
  return basis;
}

