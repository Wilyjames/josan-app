// ============================================================
//  V2 · ZIEL · hausregeln.js (C2-FRISTEN-FRAGIL, 19.12.2026) — MÊMES RÈGLES DANS LES DEUX SENS (concept 8.1 : « les deux
//  utilisent les mêmes règles et le même état de départ »).
//  Écart trouvé par le banc croisé direct ↔ inversé (ziel/__tests__/kreuz-8-1-1219.test.js) : sans `zustand.regeln`,
//  `zielSuche` (varianten.js) prend un repos de 0 min, alors que le calcul direct (personal/motor.js, via szenario/gesamt.js)
//  prend le repos de la maison, 11 Std. (RUHE_STANDARD = ARBZG_MINUTEN.ruhe). Sur 400 mondes tirés, 21 variantes proposées
//  par le jumeau inversé étaient jugées « nicht möglich » par le calcul direct (même personne, deux services à 8 Std.).
//  Le lecteur réel (ziel/lesen/realZustand.js) passe déjà la règle : seuls les états fournis sans `regeln` sont touchés.
//  Correction SANS changer varianten.js (sortie identique clé AUS) : `hausZustand` complète `regeln.ruheMinuten` avec la
//  règle de R-B quand elle manque ; `zielSucheHaus` = zielSuche sur cet état. Clé concept:v2_fristen_fragil_1219 (AUS) :
//  aucun écran ni moteur ne l'importe tant qu'elle est éteinte ; les appelants fictifs à rebrancher sont listés dans la fiche.
//  PUR : ziel + le moteur pur de R-B.
// ============================================================
import { RUHE_STANDARD } from "../personal/motor.js";
import { zielSuche } from "./varianten.js";

export const HAUS_RUHE_MINUTEN = RUHE_STANDARD;

/** L'état avec la règle de repos de la maison si aucune n'est donnée (une règle donnée, même 0, est gardée telle quelle). */
export function hausZustand(zustand = {}) {
  const r = zustand.regeln || {};
  if (Number.isFinite(r.ruheMinuten)) return zustand;
  return { ...zustand, regeln: { ...r, ruheMinuten: HAUS_RUHE_MINUTEN } };
}

/** Le jumeau inversé avec les règles du calcul direct. */
export const zielSucheHaus = (mandat, zustand, opt) => zielSuche(mandat, hausZustand(zustand), opt);
