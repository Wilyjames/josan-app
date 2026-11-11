// ============================================================
//  REVUE 1111 · D4 (TRANCHÉ, délégation du 10.11) — L'ÉCRAN OUVERT À MINUIT.
//  L'Übersicht calculait « heute » une fois par rendu mémorisé : laissée ouverte
//  la nuit, elle montrait le lendemain matin les absents d'hier, des statuts
//  « kommend » déjà commencés et un compte « Tage ohne AU » d'un jour en retard.
//  Ce crochet rend le jour CALENDAIRE de Berlin (`berlinTag`) et ne change
//  d'état que lorsque ce jour change — une vérification par minute, aucun rendu
//  de plus le reste du temps.
// ============================================================
import { useEffect, useState } from "react";
import { berlinTag } from "../../lib/dates.js";

/** Le jour suivant à retenir : l'ancien s'il n'a pas changé (même référence → pas de rendu). */
export const tagNachTick = (alt, jetzt = new Date()) => { const n = berlinTag(jetzt); return n && n !== alt ? n : alt; };

export function useBerlinTag(intervallMs = 60000) {
  const [tagJetzt, setTagJetzt] = useState(() => berlinTag(new Date()));
  useEffect(() => {
    const id = setInterval(() => setTagJetzt((alt) => tagNachTick(alt)), intervallMs);
    return () => clearInterval(id);
  }, [intervallMs]);
  return tagJetzt;
}
