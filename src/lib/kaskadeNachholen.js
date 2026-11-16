// ============================================================
//  R3.5.1 · RETEST B7 (28.10.2026) — LA REPRISE DES CASCADES ATTEND UN GESTE.
//
//  Deploy-Rundgang Staging 3.5 (écritures bloquées, 16 rôles) : 64 × PATCH
//  `state:kaskade_journal` à l'ouverture (master 28, chefin 27, einsatzleiter
//  15), une par changement de vue. La reprise des cascades ouvertes
//  (`baustelleKaskadenWiederaufnehmen`, OfflineLeiste) partait au démarrage,
//  à chaque relecture de l'acteur (`aufAkteur`) et au retour du réseau ; sous
//  refus, la marque de la reprise ne prenait pas et le tour suivant
//  réécrivait. Boot-Bank `--waechter --kaskade` (deux cascades ouvertes comme
//  en Prod) : 17 PATCH au seul démarrage de master, 14 à la vue suivante.
//
//  LA RÈGLE d'alors : ouvrir ne faisait que METTRE DE CÔTÉ la reprise, le
//  premier geste réel (pointerdown / keydown, `isTrusted`) la lançait, une
//  fois par session d'onglet.
//
//  ============================================================
//  HOTFIX 06.11.2026 (incident staging, nuit du 05 au 06.11) — LE PREMIER
//  GESTE NE LANCE PLUS RIEN. Un premier clic n'est pas une décision de
//  reprendre une suppression : sur une semaine qui portait encore les Kästen
//  de la Baustelle, la reprise lancée par ce clic renumérotait ist/anwesen et
//  vidait conf du Kasten suivant (lib/baustelleCascade.js, en-tête « LA
//  REPRISE NE PART PLUS JAMAIS D'ELLE-MÊME »). La reprise est désormais un
//  geste EXPLICITE, après son aperçu : l'avis « Löschung unterbrochen –
//  prüfen » de la barre (OfflineLeiste) et son bouton.
//  Ce module reste, INERTE, parce que d'anciens appelants peuvent encore le
//  nommer : `kaskadenVormerken` ne garde rien, `kaskadenGeste` ne lance rien.
//  La marque de session (`KASKADE_NACHGEHOLT_KEY`) n'est plus posée ; son
//  préfixe reste dans la liste du collecteur de diagnostic (sammler.js).
//  Banc : src/lib/__tests__/hotfix-kaskade-la-cascade-ouverte-ne-repart-jamais-seule.test.js ④.
// ============================================================

export const KASKADE_NACHGEHOLT_KEY = "josan:kaskade:nachgeholt";

/** Ne met plus rien de côté : rend toujours `false` (aucune reprise n'attend). */
export function kaskadenVormerken() {
  return false;
}

/** Le geste ne lance plus aucune reprise : rend toujours `null`. */
export function kaskadenGeste() {
  return null;
}

/** Pour les bancs : efface une marque de session laissée par une version précédente. */
export function _kaskadenNachholenVergessen() {
  try { if (typeof sessionStorage !== "undefined") sessionStorage.removeItem(KASKADE_NACHGEHOLT_KEY); } catch { /* rien */ }
}
