// ============================================================
//  r33 · 27.10.2026 — À QUI APPARTIENT UN ANTRAG ?
//
//  L'Urlaub-Verwaltung rattachait les Anträge à un homme par son NOM : la
//  fiche individuelle par `clean(a.name) === clean(m.name)` (sensible à la
//  casse — « sverre morgental » ne retrouvait pas « Mitarbeiter 90 »), le décompte
//  des jours déclassés (`belegteTageAusFakten`) par `gleicherName`. Deux
//  hommes au même nom se prenaient leurs Krank l'un à l'autre, et une
//  saisie en minuscules faisait disparaître la demande de sa fiche.
//
//  La règle : l'IDENTIFIANT d'abord (`maId`, sinon `mitarbeiterId`) quand
//  l'Antrag le porte ; le nom (`gleicherName`, namensSchluessel) seulement
//  en repli, pour les Anträge anciens qui n'en portent pas.
// ============================================================
import { gleicherName } from "../../lib/format.js";

export function antragGehoertZu(a, ma) {
  if (!a || !ma) return false;
  const id = a.maId || a.mitarbeiterId || null;
  if (id && ma.id) return String(id) === String(ma.id);
  return gleicherName(a.name, ma.name);
}
