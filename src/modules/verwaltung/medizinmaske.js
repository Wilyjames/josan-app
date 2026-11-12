// ============================================================
//  QM1 · LE MASQUE DU MÉDICAL (01.10.2026).
//  (§19 du concept Qualitätsmanager ; Wortlaut 286, réponse 9 : « oui ».)
//
//  CE QUI A ÉTÉ MESURÉ, ET QUI N'ÉTAIT PAS LÀ OÙ ON LE CHERCHAIT. L'écran
//  `medizinisch` garde bien son CONTENU derrière un accès tracé. Mais l'écran
//  des pièces, `dokumente`, affiche le NOM du type médical à côté du nom de la
//  personne et de son échéance, et ne cache que le fichier. Et le motif de
//  blocage de la planification (`maPlanbar`) nomme lui aussi le type : un
//  motif « Psychologische Untersuchung, abgelaufen am … » apprend à qui le lit
//  une donnée de santé sur une personne nommée. La porte que l'on croyait
//  fermer était donc déjà ouverte à côté.
//
//  CE QUE LE MASQUE FAIT, ET CE QU'IL NE FAIT PAS. Il remplace le NOM du type
//  par un mot générique quand la catégorie de la pièce est médicale, et il
//  GARDE la date. La date est le fait dont le Qualitätsmanagement a besoin pour
//  signaler un prérequis ouvert (Aufgabe 2 du concept, dont l'exemple est
//  « le justificatif expire le 6 octobre ») ; le nom de la visite ne le regarde
//  pas. Sans la date, il signalerait un manque qu'il ne peut pas situer dans
//  le temps, ce qui ne sert personne.
//
//  OÙ IL VIT, ET POURQUOI PAS DANS `logic.js`. La mission le voulait « à côté
//  de `maPlanbar` ». Il est dans le même module et il APPELLE `logic.js` au
//  lieu d'y être écrit : `logic.js` est un fichier que plusieurs fenêtres
//  touchent le même jour, et deux mains sur un fichier font une collision.
//  Rien n'est recopié : la catégorie se demande à `istMedizinisch`, qui existe
//  depuis toujours, et les motifs viennent de `maPlanbar` tels quels.
//
//  IL NE DÉCIDE D'AUCUN DROIT. Qui reçoit le masque est une affaire de la
//  matrice, pas de ce fichier : l'appelant passe `maskieren` et ce fichier le
//  croit. Un module qui déciderait lui-même qui voit quoi serait une seconde
//  table de droits, et cette maison en a déjà payé une.
// ============================================================
import { istMedizinisch, DOKUMENT_KATEGORIEN } from "./logic.js";

/** Le mot qui remplace le nom d'une visite obligatoire. Allemand, traduit à la
 *  lecture, et sans chiffre : la date voyage à côté, jamais dans la phrase. */
export const MEDIZIN_MASKE_TEXT = "Pflichtuntersuchung";

/** Ce que le masque dit de lui-même, pour l'écran qui le montre. */
export const MEDIZIN_MASKE_HINWEIS =
  "Art der Untersuchung nicht angezeigt: die Frist genügt für diese Prüfung.";

const txt = (v) => String(v == null ? "" : v).trim();
const hat = (o, k) => !!o && Object.prototype.hasOwnProperty.call(o, k);

/**
 *  LA CATÉGORIE D'UN MOTIF DE BLOCAGE, résolue par le document puis par son
 *  type. Rend `null` quand la chaîne ne peut pas être suivie : un motif dont
 *  on ne sait pas s'il est médical n'est pas déclaré non médical.
 *
 *  C'est le point le plus important de ce fichier. Une catégorie inconnue est
 *  traitée comme SENSIBLE et donc masquée, et non comme anodine : la leçon de
 *  la fiche condamnée par une catégorie inconnue vaut ici dans l'autre sens,
 *  car se tromper coûte une donnée de santé et non un affichage.
 */
export function grundKategorie(grund, { maDokumente = null, dokumentTypen = null } = {}) {
  const docs = Array.isArray(maDokumente) ? maDokumente : null;
  const typen = Array.isArray(dokumentTypen) ? dokumentTypen : null;
  if (!docs || !typen) return null;
  const id = txt(grund && grund.dokumentId);
  // Un motif « fehlt » ne porte pas de document : on le retrouve par son type,
  // dont le nom est celui que le motif affiche.
  const name = txt(grund && grund.typName);
  const dok = id ? docs.find((d) => d && d.id === id) : null;
  const typ = dok
    ? typen.find((t) => t && t.id === dok.typId)
    : (name ? typen.find((t) => t && txt(t.name) === name) : null);
  if (!typ) return null;
  return txt(typ.kategorie) || null;
}

/**
 *  UN MOTIF, MASQUÉ OU TEL QUEL.
 *
 *  `maskieren: false` rend le motif inchangé, à l'identique, sans copie
 *  inutile : les profils qui ont le droit de lire la pièce ne doivent voir
 *  aucune différence.
 *
 *  `maskieren: true` et catégorie médicale, ou catégorie INCONNUE : le nom du
 *  type devient le mot générique, la date et les fonctions fermées restent, et
 *  le motif porte `maskiert: true` pour que l'écran puisse dire pourquoi il
 *  n'en dit pas plus. L'identifiant du document est RETIRÉ : le garder
 *  permettrait d'aller chercher le nom ailleurs, et un masque qui laisse la
 *  clé sous le paillasson n'est pas un masque.
 */
export function grundMaskiert(grund, { maskieren = false, maDokumente = null,
  dokumentTypen = null } = {}) {
  if (!grund || typeof grund !== "object") return grund;
  if (!maskieren) return grund;
  const kat = grundKategorie(grund, { maDokumente, dokumentTypen });
  // TROIS CAS SONT SENSIBLES, ET LE TROISIÈME EST CELUI QUE MON PROPRE BANC A
  // TROUVÉ : la catégorie médicale, la catégorie ABSENTE (chaîne non suivie),
  // et la catégorie PRÉSENTE MAIS INCONNUE du catalogue. Une catégorie que le
  // catalogue ignore n'est pas une catégorie anodine : c'est une catégorie sur
  // laquelle personne ne s'est prononcé, et ici se tromper coûte une donnée de
  // santé et non un affichage. `istMedizinisch` seul laissait passer le
  // troisième cas, parce qu'une chaîne inconnue est une chaîne non vide.
  const sensibel = kat == null || !DOKUMENT_KATEGORIEN.includes(kat) || istMedizinisch(kat);
  if (!sensibel) return grund;
  const out = { ...grund, typName: MEDIZIN_MASKE_TEXT, maskiert: true,
    hinweis: MEDIZIN_MASKE_HINWEIS };
  if (hat(out, "dokumentId")) delete out.dokumentId;
  return Object.freeze(out);
}

/** Tous les motifs d'un jugement de planifiabilité, masqués ou tels quels.
 *  Rend `null` pour une entrée qui n'est pas une liste : une liste vide dit
 *  « aucun motif », `null` dit « on ne m'a rien donné », et les deux ne se
 *  lisent pas de la même façon. */
export function sperrGruendeMaskiert(gruende, opt = {}) {
  if (!Array.isArray(gruende)) return null;
  return Object.freeze(gruende.map((g) => grundMaskiert(g, opt)));
}

/** Le masque s'applique-t-il à ce profil ? Lu dans la matrice par l'appelant,
 *  jamais décidé ici : ce fichier ne porte que la LISTE des profils masqués,
 *  et cette liste est une donnée du concept, pas un droit d'écriture.
 *
 *  Wortlaut 286, réponse 9 : le masque s'applique au Qualitätsmanagement. Les
 *  profils qui tiennent le dossier du personnel voient les pièces en clair
 *  (c'est leur métier) ; tout profil ajouté ici plus tard doit l'être par une
 *  parole de le propriétaire, parce qu'ouvrir une donnée de santé ne se déduit pas. */
export const MEDIZIN_MASKE_FUER = Object.freeze(["qm"]);

/** Ce profil lit-il les pièces masquées ? `false` pour tout ce qui n'est pas
 *  nommé, y compris un héritage d'Object. */
export const maskeFuer = (drole) => MEDIZIN_MASKE_FUER.includes(String(drole || ""));
