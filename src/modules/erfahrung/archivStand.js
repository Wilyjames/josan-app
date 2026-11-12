// ============================================================
//  rev-erfahrung (11.11.2026) — « ARCHIV LADEN » : OÙ EN EST LA LECTURE.
//  TRANCHÉ selon la recommandation (délégation de le propriétaire du 10.11), D2 de
//  l'audit mod-erfahrung.
//
//  Le clic lance la lecture COMPLÈTE (fenêtre + archive). `erfahrungsQuellenLesen`
//  ne jette jamais : hors ligne, elle rend `verlauf: null` (et `lehren: null`
//  si le magasin se tait). Deux fautes en sortaient :
//   ① la carte disait « Archiv wird geladen … », bouton gelé, sans fin ni
//     retour possible quand la lecture échouait ;
//   ② pire, la lecture complète ÉCHOUÉE remplaçait la lecture étroite RÉUSSIE :
//     un tap hors ligne effaçait de l'écran les leçons et les sources déjà
//     lues (« nicht gelesen » partout).
//  Ici : une lecture complète moins bonne que l'étroite ne la remplace pas ;
//  la carte le DIT (« nicht geladen — keine Verbindung? ») et le bouton
//  redevient un « Erneut versuchen ». Rien d'autre ne change.
//  Fonction PURE (banc sans DOM ni react-query), lue par le crochet.
// ============================================================

const unvollstaendig = (d) => !d || d.lehren == null || d.verlauf == null;

/**
 * @param archivAn    la lecture complète est demandée (clic, ou hôte « sofort »)
 * @param voll        `{ data, isFetching, isError }` de la lecture complète
 * @param schmalDaten les données de la lecture étroite (sans archive), ou null
 * @returns `{ daten, laedt, fehlgeschlagen }`
 */
export function archivLadeStand({ archivAn = false, voll = {}, schmalDaten = null } = {}) {
  const v = voll || {}, vollDaten = v.data == null ? null : v.data, laeuft = !!v.isFetching;
  if (vollDaten != null) {
    if (schmalDaten != null && unvollstaendig(vollDaten) && !unvollstaendig(schmalDaten)) {
      return { daten: schmalDaten, laedt: laeuft, fehlgeschlagen: !laeuft };
    }
    return { daten: vollDaten, laedt: false, fehlgeschlagen: false };
  }
  const an = !!archivAn;
  return {
    daten: schmalDaten == null ? null : schmalDaten,
    laedt: an && (laeuft || !v.isError),
    fehlgeschlagen: an && !laeuft && !!v.isError,
  };
}
