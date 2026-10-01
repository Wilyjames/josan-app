// ============================================================
//  LES ANCRES DE LA CARTE « ERFAHRUNG » — Wortlaut 232, 268 et 274.
//
//  01.10.2026, mission S6. Le concept concret v1, §4, veut que la leçon
//  réapparaisse « dans la préparation, avec une action » ; la mission veut une
//  CARTE dans les écrans de préparation qui existent déjà — la
//  LNW-Vorbereitung, l'Unterkunft-Entscheidung, les propositions du matériel —
//  et non un écran neuf. La carte porte ces ancres-là, dans les trois.
//
//  CE FICHIER EST À PART POUR LA RAISON DE `pflichten/anker.js` :
//  `react-refresh/only-export-components` refuse qu'un fichier de composant
//  exporte autre chose qu'un composant. Le composant et le banc CITENT cette
//  liste — une seule liste, deux lecteurs.
//
//  LA FORME D'UN NOM : `erfahrung.<zone ou geste>`, en minuscules, séparé par
//  un point. Le préfixe EST la carte.
//
//  LE DÉCLENCHEUR EXISTE. `src/modules/erfahrung/__tests__/` rend la carte sur
//  un monde qui porte une statistique, des leçons valables, une leçon dont la
//  portée n'est pas vérifiable et une leçon close, et croise les deux sens :
//  toute ancre déclarée ici est peinte (ou nommée derrière le geste qui la
//  dévoile), toute ancre peinte est déclarée ici.
// ============================================================

/** Une zone ou un geste. `durch` nomme le geste qui dévoile l'ancre quand
 *  un rendu statique ne peut pas l'atteindre ; `einmalig` vaut faux pour ce
 *  qui se répète (une leçon de la liste). */
const zone = (anker, was, einmalig = true, durch = null) => ({ anker, art: "zone", was, einmalig, durch });
const geste = (anker, was, einmalig = true, durch = null) => ({ anker, art: "geste", was, einmalig, durch });

export const ERFAHRUNG_ANKER_EINTRAEGE = Object.freeze([
  zone("erfahrung.karte", "la carte entière"),
  zone("erfahrung.ungelesen", "la carte quand ses sources n'ont pas répondu : « nicht gelesen », jamais « aucune leçon »"),
  zone("erfahrung.statistik", "la statistique du LN avec son périmètre"),
  zone("erfahrung.statistik-aussage", "la phrase : dossiers comparables, motif, nombre"),
  zone("erfahrung.statistik-keine-aussage", "sous trois cas, ou sans motif rangé : le compte, et aucune conclusion"),
  zone("erfahrung.statistik-definition", "la définition de « vergleichbar », critère par critère"),
  zone("erfahrung.statistik-umfang", "la période, les Baustellen, le nombre de dossiers"),
  zone("erfahrung.statistik-grenzen", "les limites nommées de la statistique"),
  zone("erfahrung.lehren", "la liste des leçons qui valent pour cette situation"),
  zone("erfahrung.leer", "aucune leçon pour cette situation — dit, lu"),
  zone("erfahrung.lehre", "une leçon de la liste", false),
  geste("erfahrung.lehre-aktion", "l'action proposée par la leçon (posée seulement si l'hôte sait l'ouvrir)", false),
  geste("erfahrung.lehre-quelle", "ouvrir l'expérience source de la leçon", false),
  zone("erfahrung.lehre-quelle-liste", "les entrées du Verlauf d'où la leçon vient", false, "erfahrung.lehre-quelle"),
  zone("erfahrung.kontakte", "les contacts du chantier, que l'action « Kontakt » ouvre", false, "erfahrung.lehre-aktion"),
  geste("erfahrung.lehre-schliessen", "clore la leçon, avec motif", false),
  zone("erfahrung.unklar", "les leçons dont la portée n'est pas vérifiable ici, avec le champ qui manque"),
  zone("erfahrung.geschlossen", "les leçons closes, rangées à part"),
  geste("erfahrung.lehre-wiederoeffnen", "rouvrir une leçon close, avec motif", false),
  zone("erfahrung.festhalten", "le formulaire « Lehre festhalten »"),
  geste("erfahrung.festhalten-text", "taper le texte de la leçon"),
  geste("erfahrung.festhalten-geltung", "cocher une dimension de la portée", false),
  geste("erfahrung.festhalten-aktion", "choisir l'action proposée"),
  geste("erfahrung.festhalten-quelle", "cocher une expérience source", false),
  geste("erfahrung.festhalten-speichern", "tenir la leçon"),
  zone("erfahrung.refus", "le refus d'une porte, dit en toutes lettres", true, "erfahrung.festhalten-speichern"),
]);

/** Les ancres, à plat. */
export const ERFAHRUNG_ANKER = Object.freeze(ERFAHRUNG_ANKER_EINTRAEGE.map((e) => e.anker));

/** L'ancre de la PORTE, posée par chaque hôte autour de la carte. Elle n'est
 *  pas dans la liste du dessus : « une ancre d'écran ne sert jamais aussi
 *  d'ancre de porte ». */
export const ERFAHRUNG_WIRT_ANKER = "erfahrung.wirt";
