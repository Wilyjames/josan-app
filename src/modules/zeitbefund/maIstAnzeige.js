// ============================================================
//  K3-COCKPIT-08 · K08.18b (30.10.2026) — CE QUE LA CARTE DU MITARBEITER DIT
//  QUAND AUCUNE IST-ZEIT N'EST SAISIE.
//
//  Cockpit-Beschreibung, chapitre 08 : « Fehlende Angaben dürfen nicht
//  stillschweigend als null Stunden oder als vollständig erledigte Schicht
//  interpretiert werden. » La carte d'une Schicht passée (« Mein Plan »,
//  `data-testid="mc-ln-ist"`) écrivait « wie geplant » sur une case vide de
//  `state:ist` — elle déclarait conforme ce dont personne n'avait rien dit,
//  exactement ce que `durchfuehrung/differenz.js` (n°193) interdit.
// ============================================================

/** Le mot de la carte quand `state:ist` n'a rien pour la Schicht. */
export const MA_IST_NICHT_ERFASST = "noch nicht erfasst";
