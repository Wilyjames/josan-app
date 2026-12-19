// ============================================================
//  V2 · ÉCRANS · pilot/kopieWort.js (compte 2, I148i, 19.12.2026) — le texte du plan du pilote (pilot/plan.js, concept 17.3
//  et 17.4) dit « nur Kopie » (phase Referenz) et « auf der Kopie » (jour 2). Hotfix7b : clé echte_daten AN → pas de mot
//  « Kopie » sur le chemin réel. Clé fix:pilot_kopie_wort_1219, livrée AUS (absente, illisible, toute valeur ≠ « an ») :
//  le texte rendu est la chaîne d'hier, à l'octet. AN ET echte_daten AN : les mots du concept, « données fictives »
//  (17.3 : « Données fictives stables et scénarios datés » ; 17.4 : « La première revue utilise des données fictives »).
//  Fiche : docs/schalter/fix-pilot-kopie-wort-1219.md. Lecteur pur de la carte (lib/schalterKarte.js).
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { v2EchteDatenAn } from "../../anschluss/schalter.js";

export const PILOT_KOPIE_WORT = "fix:pilot_kopie_wort_1219";
export const pilotKopieWortSchalterAn = () => { try { return schalterAn(PILOT_KOPIE_WORT) === true; } catch { return false; } };
/** Les deux clés AN : le texte du pilote ne dit plus « Kopie ». */
export const pilotKopieWortAn = () => pilotKopieWortSchalterAn() && v2EchteDatenAn();

/** Les deux seules tournures du plan (pilot/plan.js l.44 et l.242), remplacées par les mots du concept 17.3 / 17.4. */
export const ERSATZ = Object.freeze([["nur Kopie", "nur fiktive Daten"], ["auf der Kopie", "auf fiktiven Daten"]]);

/** AUS : la même chaîne (même valeur) ; AN : les mots du concept. */
export function kopieWort(text) {
  if (typeof text !== "string" || !pilotKopieWortAn()) return text;
  let t = text;
  for (const [alt, neu] of ERSATZ) t = t.split(alt).join(neu);
  return t;
}
