// ============================================================
//  QM5 · 01.10.2026 — CE QUE L'HÔTE PASSE AU JOSAN-ASSISTENT.
//
//  POURQUOI UN CROCHET, ET PAS UNE LIGNE DANS LA COQUE. La famille
//  « Abweichungen » du Faktenraum lit `welt.abweichungen`, exactement comme la
//  journée lit `welt.data`. La coque n'a pas à savoir quelle clef de magasin
//  porte le registre, ni comment il se relit : elle demande, et le module
//  répond. Le jour où le registre changera de magasin, cette ligne-ci bougera,
//  et la coque, non.
//
//  `null` N'EST PAS UNE LISTE VIDE. Tant que la requête n'a pas répondu, ou si
//  elle échoue, ce crochet rend `null` : la réponse de l'assistant dira « nicht
//  gelesen » au lieu de « aucun écart ouvert ». Le nombre d'écarts ouverts est
//  un chiffre que la Deutsche Bahn lira ; un zéro inventé est pire qu'un
//  silence.
// ============================================================
import { useQuery } from "@tanstack/react-query";
import {
  nichtkonformitaetenRepository as REGISTER, NK_QK,
} from "../../lib/audit/nichtkonformitaeten.js";

/** Le registre des écarts pour `welt.abweichungen`, ou `null` : non lu. */
export function useAbweichungenWelt() {
  const frage = useQuery({ queryKey: NK_QK, queryFn: () => REGISTER.liste() });
  return Array.isArray(frage.data) ? frage.data : null;
}
