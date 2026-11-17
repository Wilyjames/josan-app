// ============================================================
//  T44 · 41 P47 — LA PART ÉCRAN DU QCM P1, DERRIÈRE UNE SEULE CLÉ.
//
//  CE QUI EST MESURÉ : les 18 lignes de `travail/M4/lignes/T41/P3-P47.txt`
//  ne sont pas posées (0/18). Les modules, eux, SONT au gel —
//  `ErsatzListe.jsx`, `praesenzSchlag.js`, `postAufbewahrung.js` et le juge
//  `ersatzListe.js` existent, prouvés par leurs bancs, et ne sont importés
//  nulle part. Quatre décisions du QCM du 30.10.2026 restent donc muettes :
//   · PK.1 — « seulement la liste des remplaçants », au plan ;
//   · W1K.3 — la présence LUE même quand l'écriture est refusée ;
//   · F15  — « ouverture directe sur le Plan, en option dans son profil,
//            désactivée par défaut » ;
//   · PK.2 — la durée de conservation, écrite là où la post se lit.
//
//  UNE SEULE CLÉ, ÉTEINTE : `schale:qcm_p1_schirm`. Les quatre gestes sont
//  la part ÉCRAN d'un même jeton, posés d'un bloc ou pas du tout ; une clé
//  par geste aurait donné quatre interrupteurs pour un seul acte de pose.
//   AUS (absente, autre valeur, carte illisible) : l'écran du gel, ligne
//     pour ligne — la liste n'est pas rendue, la chaîne de la présence
//     reste celle d'avant (le refus du SETZEN mange encore le LESEN), la
//     coche du profil n'existe pas et n'est jamais écrite, la phrase de
//     conservation n'est pas affichée.
//   AN : les quatre gestes du jeton.
//
//  CE QUE LA CLÉ NE GARDE PAS, parce qu'il n'y a RIEN à garder :
//  `roles.js#startAnsicht(drole, wahl)` gagne un second paramètre. Sans
//  `wahl` — et personne ne le passe sous AUS — la fonction rend exactement
//  ce qu'elle rendait. Le jeton le dit lui-même : « sans `wahl` rien ne
//  change ». Mettre une clé sur une signature inerte aurait été du décor.
//
//  Les quatre modules du gel ne sont PAS retouchés : ce lot les branche.
//  Fiche : docs/schalter/schale-qcm-p1-schirm.md
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const QCM_P1_SCHIRM_SCHALTER = "schale:qcm_p1_schirm";

let forciert = null;

/** Vrai seulement si la carte porte la clef (ou si un banc l'a forcée). */
export function qcmP1SchirmAn() {
  if (forciert !== null) return forciert;
  try { return schalterAn(QCM_P1_SCHIRM_SCHALTER) === true; } catch { return false; }
}
/** Banc seulement : `true`/`false` force la clef, `null` rend la main à la carte. */
export function qcmP1SchirmSetzen(an) { forciert = an == null ? null : !!an; }
