// ============================================================
//  02.10.2026 — OÙ SE POSE LE TRAIT DE CHAQUE SIGNATAIRE, SUR LA FEUILLE.
//
//  Ces rectangles étaient écrits EN DUR dans les appels `s.bild` qui peignent
//  le PDF (`original/lnw.js`). Wilfrid veut que le Bauüberwacher signe SUR le
//  template, à l'endroit indiqué : l'écran doit poser son calque exactement
//  là où le PDF posera le trait. Deux lecteurs, une seule table : recopier ces
//  chiffres à l'écran ferait deux vérités, et la seconde s'écarterait au
//  premier ajustement du formulaire.
//
//  POURQUOI UN FICHIER À PART, SANS AUCUNE DÉPENDANCE. `original/lnw.js`
//  importe `werkzeug.js`, qui importe `pdf-lib` en statique. L'écran du mode
//  client vit sur le téléphone : lire la table là-bas aurait tiré pdf-lib dans
//  son morceau. Ici, rien que des nombres.
//
//  En POINTS PDF, origine en BAS à gauche (la convention de pdf-lib), sur
//  chaque feuille du document : chaque feuille porte ses cases.
// ============================================================

const txt = (v) => String(v == null ? "" : v).trim();

export const UNTERSCHRIFT_FELDER = Object.freeze({
  infrago: Object.freeze({
    sakra: Object.freeze({ x: 546, y: 479, w: 126, h: 23 }),
    auftraggeber: Object.freeze({ x: 683, y: 479, w: 124, h: 23 }),
  }),
  fwd: Object.freeze({
    auftraggeber: Object.freeze({ x: 690, y: 448.5, w: 41, h: 17 }),
    vorgesetzter: Object.freeze({ x: 678, y: 51, w: 122, h: 26 }),
  }),
});

/** L'art d'un modèle de LN tel que `lnwFuellen` le reçoit : « infrago », ou
 *  « fwd » pour FWD et FSG, qui partagent la même feuille. */
export function lnwArt(vorlage) {
  const v = txt(vorlage).toUpperCase();
  if (v === "LNW-INFRAGO") return "infrago";
  if (v === "LNW-FWD" || v === "LNW-FSG") return "fwd";
  return null;
}

/** Le rectangle d'une zone de signature sur la feuille d'un document, ou
 *  `null` quand le modèle ou la zone ne sont pas connus. */
export function unterschriftFeld(vorlage, zone) {
  const art = lnwArt(vorlage);
  const t = art ? UNTERSCHRIFT_FELDER[art] : null;
  return (t && t[txt(zone)]) || null;
}
