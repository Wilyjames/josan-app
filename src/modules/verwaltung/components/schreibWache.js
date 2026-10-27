// ============================================================
//  LA GARDE, LUE PAR L'ECRAN QUI LA POUSSE.
//
//  POURQUOI CE FICHIER EXISTE (SIM5, 22.10.2026, decision de coordination de
//  07 h selon la recommandation d'O4 — SOLL-TO-DECIDE-S010-DROIT-01, consignes
//  SIM5 §0 bis). La mesure S010 a montre un ecran de la Verwaltung qui offre
//  « ＋ Typ », « Speichern », la bascule Pflicht et la corbeille a TOUT profil
//  qui a le droit de VOIR l'ecran (`DISPO_ALLOW`, roles.js), sans jamais
//  demander a la garde qui tient la porte si elle laissera passer. C'est la
//  famille « une porte insatisfaisable est un mur » : au mieux, le refus
//  arrive apres coup, en toast de trois secondes.
//
//  AUCUN DROIT NE BOUGE. La decision le dit mot pour mot : creer un
//  Dokumenttyp reste a master, chefin et verwaltung, exactement comme
//  aujourd'hui. Ce qui change est l'ECRAN — il pose la question AVANT le clic
//  et affiche le refus A DEMEURE.
//
//  UNE SEULE SOURCE DE VERITE. On n'ecrit pas ici une seconde liste de roles :
//  on appelle `torWache(bereich)` — LA MEME garde que le repository pousse
//  (lib/torwache.js). Elle lit l'acteur de session (`verlaufAkteur`), la
//  matrice (`darfSchreiben`) ET la surcharge des Stammdaten
//  (`schreibRechteAktuell`), et c'est ELLE qui redige la phrase. Une liste
//  recopiee a l'ecran diverge le jour ou la surcharge retire un profil d'un
//  domaine — et l'ecran redeviendrait un mur sans le dire.
//
//  ELLE SE TAIT COMME LA GARDE. Hors session (pas de `drole`) et devant un
//  non-profil (« mitarbeiter »), `torWache` rend `null` — et l'ecran rend donc
//  exactement ce qu'il rendait hier. C'est ce qui fait que cette regle ne
//  retire un ecran a PERSONNE : ni aux bancs, ni aux semis, ni au Mitarbeiter.
//
//  27.10.2026 · Release 3.1 — OUVRIR UN ECRAN N'ECRIT PLUS. Jusqu'ici la
//  question passait par `torWache`, qui consigne chaque refus : ouvrir le
//  Baustellen-Postfach ou les Stundenloehne avec un profil en lecture seule
//  ecrivait une ligne `zugriff_verweigert` (smoke 16 profils, staging). Savoir
//  d'avance qu'on ne peut pas ecrire n'est pas une tentative : la question
//  passe desormais par `torGrundStill` (meme matrice, meme surcharge, meme
//  phrase), SANS trace. La PORTE, elle, consigne toujours le refus de qui
//  tente vraiment d'ecrire.
// ============================================================
import { useMemo } from "react";
import { torGrundStill } from "../../../lib/torwache.js";
import { verlaufAkteur } from "../../../lib/verlauf.js";
import { schreibRechteAktuell } from "../../../lib/roles.js";

/** Le mot de la garde pour CETTE porte, ou `null` si elle laisse passer.
 *
 *  @param bereich  le domaine de la matrice (roles.js, SCHREIB_BEREICHE)
 *  @param porte    le nom de la porte que l'ecran pousse — le MEME nom que le
 *                  repository, pour que `je` et `ohneWache` jouent pareil.
 *
 *  Une garde qui tombe ne ferme pas un ecran : `torWache` ne leve pas, mais si
 *  elle le faisait un jour, un ecran mort serait un degat plus grand qu'un
 *  bouton de trop — et la PORTE, elle, refuse toujours. */
export function schreibWacheFehler(bereich, porte) {
  try { return torGrundStill(bereich, porte) || null; }
  catch { return null; }
}

/** La meme question, posee une fois par session et par surcharge.
 *
 *  `drole` et `rechte` ne sont pas LUS dans le calcul — la garde les relit
 *  elle-meme a la source. Ils sont en dependance parce qu'ils sont exactement
 *  ce qui fait changer sa reponse. */
export function useSchreibWache(bereich, porte) {
  const a = verlaufAkteur();
  const drole = a && a.drole ? String(a.drole).trim() : "";
  const rechte = schreibRechteAktuell();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => schreibWacheFehler(bereich, porte), [bereich, porte, drole, rechte]);
}
