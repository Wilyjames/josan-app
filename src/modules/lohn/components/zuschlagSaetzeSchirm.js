// ============================================================
//  ZUSCHLAGSSÄTZE — LA RÈGLE D'ÉCRAN DU BOUTON « ÜBERNEHMEN », PURE
//  (11.11.2026 · revue lohn2, Z-1..Z-3 ; banc lohn2-zuschlag-saetze-schirm).
//  Aucun calcul de paie : seulement QUAND l'écran a le droit d'écrire.
//  `geschlossen` : tableau = mois clos LUS ; null = lecture en cours ;
//  "fehler" = lecture tombée (la garde des mois clos n'aurait pas de témoin).
// ============================================================
export const ZS_SPERRE = Object.freeze({
  art: "Zuerst eine Zuschlagsart wählen",
  unlesbar: "Satz nicht lesbar — erst korrigieren, dann übernehmen",
  liest: "Geschlossene Monate werden gelesen — gleich noch einmal",
  fehler: "Geschlossene Monate konnten nicht gelesen werden — ohne sie wird kein Satz gespeichert",
  laeuft: "Wird gespeichert …",
});
export const zsSperre = ({ gewaehlt, lesbar, geschlossen, laeuft }) =>
  !gewaehlt ? ZS_SPERRE.art : lesbar === false ? ZS_SPERRE.unlesbar : laeuft ? ZS_SPERRE.laeuft
    : geschlossen === "fehler" ? ZS_SPERRE.fehler : !Array.isArray(geschlossen) ? ZS_SPERRE.liest : "";
