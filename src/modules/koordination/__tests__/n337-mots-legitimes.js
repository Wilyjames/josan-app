// ============================================================
//  LES MOTS NUS QUI SONT DE VRAIS MOTS, NOMMÉS UN PAR UN (digue n337).
//
//  POURQUOI CE FICHIER EXISTE À PART (02.10.2026). La liste vivait dans le banc
//  n337. Mais elle n'est pas la propriété du banc : l'outil qui réécrit la
//  digue, `scripts/reprise/n337-plafond.mjs`, applique la MÊME règle et ne la
//  connaissait pas. Il comptait donc plus haut que le banc — quatorze en
//  français là où le banc en compte neuf —, il refusait de travailler sur un
//  dictionnaire que le banc accepte, et un plafond écrit par lui n'aurait pas
//  été celui de la règle. Les deux lisent désormais cette liste-ci, et elle est
//  la seule. On n'ajoute RIEN ici pour faire taire un compte : la liste ne
//  grandit que d'un mot dont la légitimité est établie, et le compte qui
//  dépasse se lit d'abord comme une valeur à corriger.
//
//  CE QUE LA LISTE SIGNIFIE. La digue compte des SOUPÇONS, et le soupçon naît
//  d'une COMPARAISON : un mot nu ne devient suspect que le jour où son jumeau
//  accentué entre au dictionnaire. Le 01.10.2026, une seule traduction neuve —
//  « Contrôles ciblés, couverture, répétitions, efficacité… » — a fait
//  basculer CINQ entrées anciennes et JUSTES du bon côté au mauvais, sans
//  qu'une lettre y change : « Heures cibles (contrat) », « Heures cibles du
//  mois », « Heures cibles/semaine »… « Cibles » est le pluriel de « cible »,
//  ce n'est pas « ciblés » amputé de son accent.
//
//  ON NOMME DONC LE MOT, AVEC SA RAISON, AU LIEU DE RELEVER LE PLAFOND. Un
//  plafond relevé perd ses dents sur TOUT le dictionnaire ; un mot nommé n'en
//  perd que sur lui-même, et la ligne dit pourquoi. Toute entrée ajoutée ici
//  doit porter son motif écrit, comme partout ailleurs dans ce dépôt.
// ============================================================
export const MOTS_LEGITIMES = {
  // « heures cibles » : le nom commun au pluriel, et non le participe « ciblés ».
  // 07.10.2026 : « Duplique un jour sur un autre. » est l'impératif du verbe ;
  // le soupçon est né quand le participe « Dupliqué » est entré au
  // dictionnaire (Wochenplan, Wortlaut 374). Ce n'est pas un accent perdu.
  fr: new Set(["cibles", "duplique"]),
  // 02.10.2026 : « YARIN » est la capitale exacte de « yarın » (le I sans point
  // reste I en capitale) ; le soupçon est né le jour où « yarın » en minuscules
  // est entré au dictionnaire. JavaScript le rabaisse en « yarin ».
  // 08.10.2026 : « YUKARI » (valeur de « UP ») est la capitale exacte de
  // « yukarı » (le I sans point reste I) ; le soupçon est né quand « Yukarı taşı »
  // (navigation N4, « Nach oben ») est entré au dictionnaire.
  // 08.10.2026 (chaîne 12) : « imzalanan » est écrit juste, en minuscules,
  // dans « Bu belgede uygulamada imzalanan bir alan yok. » (Wortlaut 510).
  // Son jumeau « İmzalanan » n'est que sa capitale en début de phrase : le İ
  // pointé n'est pas un signe perdu, et JavaScript rabaisse « İ » en « i »
  // suivi d'un point combinant, ce qui le fait passer pour une autre forme.
  tr: new Set(["yarin", "yukari", "imzalanan"]),
  // 02.10.2026 : « se poate planifica » est l infinitif, et non l impératif
  // « planifică » amputé de son signe.
  ro: new Set(["planifica"]),
  // 07.10.2026 : « Kasten » est le terme allemand que l'écran polonais garde
  // tel quel (« Ten Kasten », « ani nr faktury na Kasten »), comme le
  // français garde « Kästen ». Le soupçon est né quand « Dieser Kasten » est
  // entré au dictionnaire (Wochenplan, Wortlaut 420 à 424) à côté du pluriel
  // « Kästen » déjà présent : « Kasten » n'est pas « Kästen » sans son tréma.
  // 14.10.2026 : « Informacje » est le NOMINATIF PLURIEL de « informacja »,
  // nu de naissance ; « informację » est l'accusatif singulier. `sansSignes`
  // rabaisse l'ogonek du second sur le premier, et le balayage de famille y
  // lit un accent perdu. Le soupçon est né quand « Informacje o budowie »
  // (Infos der Baustelle, lot Änderungen übertragen) est entré au
  // dictionnaire à côté de « Informacje » (Infos), déjà là : deux cas d'une
  // déclinaison ne sont pas un mot et sa version amputée. La digue descend
  // donc de 8 à 7 en polonais — elle ne monte jamais.
  pl: new Set(["kasten", "informacje"]),
};
