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
import { NK_QK } from "../../lib/audit/nichtkonformitaeten.js"; import { nkListeGelesen } from "../../lib/audit/nkGelesen1226.js";

/** Le registre des écarts pour `welt.abweichungen`, ou `null` : non lu.
 *
 *  S094-4 (BUGS-947) — « NON LU » NE SE DISAIT PAS QUAND LA RELECTURE TOMBAIT.
 *  React-query garde la DERNIERE bonne donnee quand un `refetch` echoue :
 *  `frage.data` restait donc la liste d il y a cinq minutes, et le crochet la
 *  rendait comme si elle venait d etre lue. Le commentaire promettait `null`.
 *  La donnee n etait pas inventee — elle etait PERIMEE, ce qui, pour un
 *  registre de non-conformites dont la file de decision se derive, revient a
 *  montrer des ecarts clos comme ouverts et a taire les neufs.
 *  Une erreur de requete rend donc `null`, le mot que la maison lit comme
 *  « non mesure », et jamais une liste. */
export function useAbweichungenWelt() {
  const frage = useQuery({ queryKey: NK_QK, queryFn: () => nkListeGelesen() });
  if (frage.isError) return null;
  return Array.isArray(frage.data) ? frage.data : null;
}
