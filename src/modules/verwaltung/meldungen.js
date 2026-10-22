import { tt } from "../../i18n.js";

// ============================================================
//  SIM5 · X05 MISSING REASON — CE QUE L'ÉCRAN DIT APRÈS UN ACCÈS MÉDICAL.
//  O4, 22.10.2026.
//
//  La porte `medizinischOeffnen` (verwaltung/repository.js:1728) ÉCRIT
//  toujours : elle range l'accès au journal DSGVO et pose sa ligne de
//  Verlauf. Elle rend ensuite `{ dateiId, fname }` — et le fichier, lui,
//  peut ne plus être là : le dépôt efface le binaire dès qu'un `dateiId`
//  n'est plus revendiqué par aucune pièce (repository.js:998), tandis que
//  la fiche garde le sien. `getFile` rend alors le faux (lib/files.js:130).
//
//  L'écran disait « 🔒 Zugriff protokolliert (DSGVO) » dans ce cas AUSSI :
//  la personne cliquait pour LIRE une pièce, ne recevait rien, et lisait un
//  message rassurant. Trois cas, et la phrase les distingue désormais —
//  « pas de pièce au dossier » n'est pas « pièce introuvable ».
//
//  La trace reste dite dans les trois cas : l'accès a vraiment eu lieu, il
//  est écrit durablement, et le taire serait le second tort (n°403).
// ============================================================
export const medizinischZugriffMeldung = ({ dateiId, dateiDa }) => {
  const fehlt = !!dateiId && !dateiDa;
  const nachsatz = dateiId
    ? (fehlt ? " · " + tt("Datei nicht gefunden") : "")
    : " · " + tt("keine Datei hinterlegt");
  return { text: "🔒 " + tt("Zugriff protokolliert (DSGVO)") + nachsatz, ton: fehlt ? "warn" : "ok" };
};
