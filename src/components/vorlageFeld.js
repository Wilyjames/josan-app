// ============================================================
//  07.10.2026 — LA CASE D'UNE FEUILLE, SORTIE DU COMPOSANT.
//
//  Elle vivait dans `VorlageUnterschrift.jsx`, qui est un fichier de
//  COMPOSANT. Le lint le refusait, et il a raison : « Fast refresh only works
//  when a file only exports components ». Ce n'est pas une règle de style —
//  un fichier qui exporte à la fois un composant et une fonction perd le
//  rechargement à chaud, et chaque édition de l'écran recharge la page entière
//  au lieu de remplacer le composant.
//
//  ELLE EST PURE, et c'est ce qui rend le déménagement sûr : pas de React,
//  pas de DOM, pas de magasin. Son banc (z7) la mesurait déjà sans
//  navigateur ; il la mesure maintenant à sa vraie adresse.
// ============================================================

/** La case d'une feuille, en pourcentages de cette feuille, ou `null`.
 *
 *  Le repère d'un PDF part du BAS, celui d'un écran part du HAUT : c'est
 *  tout l'objet du calcul de `top`. Une feuille sans dimensions, ou une case
 *  dont un côté n'est pas un nombre, rendent `null` plutôt qu'une position
 *  inventée — une case posée au hasard sur un document signé serait pire que
 *  pas de case du tout.
 */
export function feldInProzent(seite, feld) {
  if (!seite || !feld) return null;
  const B = Number(seite.pdfBreite), H = Number(seite.pdfHoehe);
  if (!(B > 0) || !(H > 0)) return null;
  const { x, y, w, h } = feld;
  if (![x, y, w, h].every((v) => Number.isFinite(Number(v)))) return null;
  return {
    left: (x / B) * 100,
    top: ((H - y - h) / H) * 100,
    width: (w / B) * 100,
    height: (h / H) * 100,
  };
}
