// ============================================================
//  LAUF 4 · ma-erreichbarkeit · D3 (06.11.2026) — À QUI EST CETTE SCHICHT ?
//
//  L'écran du Mitarbeiter (MaPlan, App.jsx) filtrait par le NOM seul : une
//  cellule dont le nom diffère de la fiche rendait la Schicht invisible, même
//  avec le bon `maId`. Règle : l'identité d'abord — quand la cellule porte un
//  `maId` effectif (`effektiveZelle`, lib/woche.js) ET que la fiche a un `id`,
//  ils décident seuls (deux homonymes ne se voient plus l'un l'autre) ; sinon
//  le nom, par `gleicherName`, comme avant.
// ============================================================
import { clean, gleicherName } from "../../lib/format.js";
import { maByName } from "../../lib/lohn.js";

export function istMeineSchicht(e, me, name) {
  if (!e) return false;
  const zelle = clean(e.maId || "");
  const fiche = clean((me && me.id) || "");
  if (zelle && fiche) return zelle === fiche;
  return gleicherName(e.name, name);
}

//  Tour 2 (relecture A, bloquant 2) — LA FICHE DE LA SESSION. MA() prenait
//  `maByName(sd, name)` : le PREMIER homonyme. La session ma-2 perdait sa
//  cellule ma-2 et voyait celle de ma-1. La session connaît son maId
//  (account.mitarbeiter_id) : il décide ; le nom n'est qu'un repli, quand la
//  session n'en porte pas ou qu'il ne désigne aucune fiche.
export function meineFiche(sd, name, maId) {
  const id = clean(maId || "");
  if (id) {
    const f = ((sd && sd.mitarbeiter) || []).find((m) => m && clean(m.id || "") === id);
    if (f) return f;
  }
  return maByName(sd, name);
}
