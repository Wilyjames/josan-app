// ------------------------------------------------------------
//  Test final 11.08 — LE LIBELLÉ QUI SE RÉPÈTE.
//  Vu à l'écran en production : « Grund (optional) (optional) ». La boîte
//  ajoutait sa mention à un libellé qui la portait déjà. Même chose côté
//  obligatoire : « Grund für das Zurücksetzen (Pflicht) * ».
//  On ne réécrit pas les vingt appelants : la boîte se tait quand le libellé
//  a déjà dit ce qu'elle allait dire.
//
//  11.08 — la règle vit dans SON fichier. Elle était exportée depuis
//  `Bestaetigen.jsx` à côté du composant, ce qui casse le Fast Refresh (un
//  fichier de composant n'exporte que des composants) — et, plus important
//  pour ce dépôt : une règle qui se teste n'a rien à faire dans un composant.
// ------------------------------------------------------------
import { tt } from "../i18n.js";

export function labelZusatz(label, pflicht) {
  const l = String(label || "");
  if (pflicht) return /\*|\bpflicht\b|\bobligatoire\b|\bzorunlu\b/i.test(l) ? "" : " *";
  return /\boptional\b|\bfacultatif\b|\boptionnel\b/i.test(l) ? "" : ` (${tt("optional")})`;
}
