// ============================================================
//  02.10.2026 — OÙ SE POSE LE TRAIT DE CHAQUE SIGNATAIRE, SUR LA FEUILLE.
//
//  Ces rectangles étaient écrits EN DUR dans les appels `s.bild` qui peignent
//  le PDF (`original/lnw.js`). le propriétaire veut que le Bauüberwacher signe SUR le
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

//  `seite` : la page du document qui porte la case, comptée à partir de 1.
//  ABSENTE, c'est la page 1. La Baustellenkontrolle signe sur sa page 2 : sans
//  ce numéro, l'écran aurait posé la case sur la mauvaise feuille.
export const UNTERSCHRIFT_FELDER = Object.freeze({
  infrago: Object.freeze({
    sakra: Object.freeze({ x: 546, y: 479, w: 126, h: 23 }),
    auftraggeber: Object.freeze({ x: 683, y: 479, w: 124, h: 23 }),
  }),
  fwd: Object.freeze({
    auftraggeber: Object.freeze({ x: 690, y: 448.5, w: 41, h: 17 }),
    vorgesetzter: Object.freeze({ x: 678, y: 51, w: 122, h: 26 }),
  }),
  // 06.10.2026 — le propriétaire : « de même pour les Checklisten et la Baustelle-
  // kontrolle ». Les rectangles sont ceux que `original/checkliste.js` et
  // `original/kontrolle.js` peignaient en dur ; ils les lisent ici désormais.
  // La Checkliste : trois cases côte à côte en bas de la page 1.
  checkliste: Object.freeze({
    einsatzleitung: Object.freeze({ x: 95, y: 106, w: 84, h: 11 }),
    sa: Object.freeze({ x: 265, y: 106, w: 84, h: 11 }),
    lagerist: Object.freeze({ x: 435, y: 106, w: 84, h: 11 }),
  }),
  // La Baustellenkontrolle : deux cases sur la page 2.
  kontrolle: Object.freeze({
    kontrolleur: Object.freeze({ x: 222, y: 143, w: 150, h: 21, seite: 2 }),
    sa: Object.freeze({ x: 222, y: 117, w: 150, h: 21, seite: 2 }),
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

// Les identifiants des deux autres modèles, écrits ici en clair : les importer
// de `checkliste.js` et `kontrolle.js` tirerait leurs dépendances dans ce
// fichier, qui doit rester sans aucune (voir son en-tête). Un banc tient qu'ils
// restent égaux aux constantes de leurs modules.
export const CHECKLISTE_VORLAGE_ID = "baustellen-checkliste";
export const KONTROLLE_VORLAGE_ID = "JOS-QM-FB-IBK-001";

/** La clé de table d'un modèle de document, ou `null` s'il n'a pas de cases
 *  relevées. */
export function vorlageArt(vorlage) {
  const lnw = lnwArt(vorlage);
  if (lnw) return lnw;
  const v = txt(vorlage);
  if (v === CHECKLISTE_VORLAGE_ID) return "checkliste";
  if (v === KONTROLLE_VORLAGE_ID) return "kontrolle";
  return null;
}

/** Le rectangle d'une zone de signature sur la feuille d'un document, ou
 *  `null` quand le modèle ou la zone ne sont pas connus. */
export function unterschriftFeld(vorlage, zone) {
  const art = vorlageArt(vorlage);
  const t = art ? UNTERSCHRIFT_FELDER[art] : null;
  if (txt(zone).startsWith("zeile:")) return zeilenFeld(vorlage, zone);
  return (t && t[txt(zone)]) || null;
}

// ------------------------------------------------------------
//  08.10.2026 · Wortlaut 510 — LA CASE « Unterschrift Mitarbeiter » DE CHAQUE
//  LIGNE DU FWD ET DU FSG. La ligne k (k = 0 pour la première) a sa ligne de
//  base à 328,5 moins 14 k points (`original/lnw.js`, FWD_ZEILE) ; la colonne
//  est la dernière de la feuille, à droite des Bemerkungen. La feuille est
//  celle de la table (« blatt1 » est la page 1). InfraGO n'a pas cette
//  colonne : rien n'y est inventé.
// ------------------------------------------------------------
export const FWD_ZEILE_FELD = Object.freeze({ x: 731, w: 82, h: 13, abstand: 14, erste: 328.5, versatz: 3.5 });

/** Le rectangle de la case de signature d'une ligne (« zeile:blattN:k »), ou
 *  `null` quand le modèle n'a pas de colonne de signature par ligne. */
export function zeilenFeld(vorlage, zone) {
  if (lnwArt(vorlage) !== "fwd") return null;
  const m = /^zeile:blatt(\d+):(\d+)$/.exec(txt(zone));
  if (!m) return null;
  const k = Number(m[2]);
  const F = FWD_ZEILE_FELD;
  return { x: F.x, y: F.erste - F.abstand * k - F.versatz, w: F.w, h: F.h, seite: Number(m[1]) };
}

/** La page (index à partir de 0) qui porte la case, dans la liste des pages
 *  rendues ; la page 1 quand la case ne dit rien. */
export function feldSeitenIndex(feld) {
  const n = feld && Number(feld.seite);
  return n > 0 ? n - 1 : 0;
}

// 07.10.2026 — venue de components/VorlageUnterschrift.jsx (un fichier de
// composants n'exporte que des composants) : la case EN POURCENTAGES de la
// feuille, que l'écran pose en calque.
/** La case d'une feuille, en pourcentages de cette feuille, ou `null`. Pure :
 *  un banc la mesure sans navigateur. */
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
