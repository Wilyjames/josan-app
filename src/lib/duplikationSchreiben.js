// ============================================================
//  EXT-26 · 28.10.2026 — 3.5.4 · LA DUPLICATION D'UN KASTEN SOUS LA
//  LISTEN-WACHE.
//
//  « Duplizieren » réindexe les magasins à clé de Kasten
//  (`nachDuplikationReindexieren`, baustelleCascade.js) : le Kasten `bi+1`
//  devient `bi+2`, etc. Pour `state:ln` (gardé, forme objet) les anciennes
//  clés `<woche>|<bi+1>|…` DISPARAISSENT de la valeur réécrite — sans
//  annonce, trg_19_app_state_listen_wache refuse l'écriture entière
//  (P0001 schrumpfen_verboten) et l'écran dit « Nummerierung konnte nicht
//  überall nachgezogen werden ».
//
//  Ici : chaque paire `[clé, valeur]` s'écrit comme avant, dans la file de
//  sa clé ; pour une clé gardée, les entrées que la réindexation retire
//  (`fehlendeEintraege` sur la valeur LUE) sont annoncées et partent par la
//  geste `app_state_setzen_mit_entfernen`. Les clés non gardées : inchangé.
//  Rend `Promise.allSettled` dans l'ordre des paires (App.jsx le lit ainsi).
// ============================================================
import { sSet, sSeriell } from "./storage.js";
import { positionsUmbau } from "./umzug/d6Ziele.js";   // UMZUG U6 R8/R9 : die Umnummerierung nimmt den heutigen Weg
import { fehlendeEintraege } from "./schrumpfRefus.js";

export const DUPLIKATION_GRUND = "Baustelle dupliziert — Nummerierung nachgezogen";

export function duplikationSchreiben(paare, gelesen) {
  const alt = gelesen || {};
  return positionsUmbau(() => Promise.allSettled((paare || []).map(([k, v]) => {
    const weg = fehlendeEintraege(k, alt[k], v);
    return sSeriell(k, () => (weg.length ? sSet(k, v, { entfernen: weg, grund: DUPLIKATION_GRUND }) : sSet(k, v)));
  })));
}
