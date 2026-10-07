// ============================================================
//  LA CASE D'UNE FEUILLE, EN POURCENTAGES — à part du composant.
//
//  `react-refresh/only-export-components` refuse qu'un fichier de composant
//  exporte autre chose qu'un composant : le rechargement à chaud remonte
//  alors tout le module, et l'état de l'écran se perd sous les doigts de qui
//  travaille. Même motif que `modules/ketten/ketteTexte.js` et
//  `modules/pflichten/anker.js`.
//
//  ET LE CALCUL EST PUR, ce qui est la vraie raison : un banc doit pouvoir le
//  jouer sans monter React ni un DOM. Il vit donc là où les autres règles du
//  document vivent, pas dans la vue qui l'emploie.
// ============================================================

/**
 *  La case d'une feuille, en pourcentages de cette feuille, ou `null`.
 *
 *  `null` QUAND ON NE SAIT PAS, et jamais un zéro : sans feuille, sans case,
 *  sans dimensions de PDF ou avec une coordonnée qui n'est pas un nombre, il
 *  n'y a pas de position. Un `{ left: 0, top: 0 }` aurait posé la case en haut
 *  à gauche de la page, à un endroit que personne n'a choisi.
 *
 *  LE Y SE RETOURNE : un PDF compte ses hauteurs depuis le BAS, une feuille de
 *  style depuis le haut. `H - y - h` est ce retournement, et c'est la seule
 *  chose que cette fonction sait de plus que son appelant.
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
