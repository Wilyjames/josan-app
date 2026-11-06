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
import { clean, gleicherName } from "./format.js";

export function istMeineSchicht(e, me, name) {
  if (!e) return false;
  const zelle = clean(e.maId || "");
  const fiche = clean((me && me.id) || "");
  if (zelle && fiche) return zelle === fiche;
  return gleicherName(e.name, name);
}
