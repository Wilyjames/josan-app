// ============================================================
//  HOTFIX 07.12.2026 (Kraftstoff-Anfrage, étape ① « Schicht ») — ordre de la
//  propriétaire : « même quand on sélectionne une Schicht ça ne marche pas ».
//
//  ② `schrittFehler(1)` ne demande que `schichtId != null`. Une Schicht restée
//     dans le brouillon mais sortie de la liste (retirée du plan, hors fenêtre,
//     confirmation perdue) passait donc l'étape ① ; l'envoi la refusait et
//     renvoyait à ① ; « Weiter » repassait — boucle ①→⑤→① sans fin. Ici, le
//     juge de l'étape ① regarde la Schicht CHOISIE dans la liste chargée.
//  ③ « Gilt bis (gleiche Schicht) » offrait tous les jours de la série, même
//     non confirmés (refusés à l'envoi, Bloc 17) ou déjà demandés (refusés par
//     le magasin sous kraftstoff:anfrage_korrektur). La période ne se compose
//     plus que de jours demandables ; la Schicht choisie reste toujours.
// ============================================================
import { nichtBestaetigtText } from "./bestaetigungsZiel.js";

export const SCHICHT_WEG_TEXT = "Diese Schicht steht nicht mehr im Plan — bitte eine Schicht neu wählen.";

/** Le motif qui retient la Schicht choisie à l'étape ①, ou null.
 *  Liste en chargement : on ne juge pas (pas de faux « nicht mehr im Plan »). */
export function gewaehlteSchichtFehler(entwurf, schichten, { laedt = false } = {}) {
  const e = entwurf || {};
  if (e.besonderheit || !e.schichtId || laedt) return null;
  const s = (Array.isArray(schichten) ? schichten : []).find((x) => x && x.schichtId === e.schichtId);
  if (!s) return SCHICHT_WEG_TEXT;
  if (!s.bestaetigt) return nichtBestaetigtText(s);
  return null;
}

/** La base de la période « Gilt bis » : la Schicht choisie + les jours confirmés
 *  et libres (`gesperrt(schichtId)` vrai = déjà demandé). */
export function zeitraumBasis(schichten, gewaehlt, gesperrt = () => false) {
  const id = gewaehlt && gewaehlt.schichtId;
  return (Array.isArray(schichten) ? schichten : []).filter((s) => s
    && (s.schichtId === id || (s.bestaetigt !== false && !gesperrt(s.schichtId))));
}
