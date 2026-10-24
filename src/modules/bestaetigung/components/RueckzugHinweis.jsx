// ============================================================
//  RueckzugHinweis — bandeau « Deine Bestätigung wurde zurückgestellt »
//  dans le bloc de confirmation du Mitarbeiter (SchichtBestaetigung).
//
//  TRAIN 9 · lot rueckzug-sagt-sich-dem-ma (24.10.2026) — plainte : « Quand je
//  confirme le Schicht sa prend Apres sa remet Non confirmer ». Quand la
//  ré-conciliation d'absence défait sa confirmation, le Mitarbeiter ne voyait
//  qu'un « ⏳ unsicher » sec. Ce bandeau lui dit que c'est arrivé, pourquoi,
//  et quoi faire — le bouton « ✓ Bestätigen » existant reste juste en dessous.
//
//  MODÈLE EXACT : le bandeau « Geändert — bitte neu bestätigen » (même classe
//  `bst-band`, même titre en gras, mêmes lignes `bst-diff`). Le CADRE est
//  traduit par tt() ; le motif est une phrase allemande DYNAMIQUE écrite par
//  la ré-conciliation (absenz.js) — il passe tel quel, comme les valeurs du
//  bandeau « Geändert ».
// ============================================================
import { tt } from "../../../i18n.js";
import { rueckzugGrund } from "../rueckzug.js";

export default function RueckzugHinweis({ status }) {
  const grund = rueckzugGrund(status);
  if (!grund) return null;
  return (
    <div className="bst-band bst-rueckzug" role="status">
      <b>⏳ {tt("Deine Bestätigung wurde zurückgestellt:")}</b>
      <span className="bst-diff">{grund}</span>
      <span className="bst-diff">{tt("Wenn die Schicht für dich weiter gilt, bestätige sie bitte erneut.")}</span>
    </div>
  );
}
