// ============================================================
//  TUTORIAL INTÉGRÉ · L'AMORCE D'UN ÉCRAN. (LAUF 4, lot K16, phase 1 ;
//  concept docs/KONZEPT-TUTORIAL-INTEGRIERT-2026-10-12.md, section 8.)
//
//  Le déclencheur discret posé SUR l'écran lui-même : il dit que des
//  chapitres expliquent CET écran, et où l'on en est. Un toucher remet la
//  main au chemin qui existe déjà (`onOeffnen(sicht)`, le même geste que
//  l'entrée de menu d'aujourd'hui) : la feuille s'ouvre sur « Diese Seite
//  erklären », et le monde d'exercice fait le reste. Cette amorce ne joue
//  rien elle-même, ne pose aucun ordre, n'écrit rien.
//
//  28.10.2026 · Wortlaut 346 : « chaque profil doit pouvoir avoir en haut un
//  onglet tutorial où tout lui est expliqué, même avec les animations »,
//  sur les données de démonstration. Wortlaut 347 : le concept du Tutorial,
//  version 1, est accepté et se programme (docs/KONZEPT-TUTORIAL-V1.md).
//  Wortlaut 363 : le point « Tutorial » du menu doit être mieux présenté.
//  Citation seulement : aucune logique n'a bougé.
//
//  DRAPEAU FERMÉ, ELLE REND NULL : le rendu de chaque écran est inchangé
//  tant que la phase 2 n'a pas ouvert la bascule (l'audit d'harmonie du
//  lot M3 tourne pendant ce temps). Une vue sans chapitre rend null aussi :
//  un déclencheur qui n'ouvre rien n'est pas discret, il est mort.
//
//  PAS UN QUATRIÈME ÉCRAN DU TUTORIAL : ce fichier vit hors de
//  src/modules/tutorial, dont le banc des cinq langues fige les trois
//  joueurs. Il n'affiche AUCUN texte neuf : « Diese Seite erklären » est
//  déjà traduit chez TutorialStart, les nombres ne se traduisent pas.
//  Aucune clé i18n n'est créée, donc aucune ne peut mourir.
//
//  Le stockage est INJECTABLE (`speicher`) pour le banc ; à l'écran, c'est
//  la mémoire de l'appareil, et un stockage illisible vaut drapeau fermé.
// ============================================================
import { tt } from "../../i18n.js";
import { integriertAktiv, sichtKapitel } from "../../lib/tutorial/sichtRegister.js";
import { fortschrittLesen, profilStand } from "../../lib/tutorial/lauf.js";

const geraet = () => { try { return window.localStorage; } catch { return null; } };

export default function TutorialAnstoss({ profil, sicht, onOeffnen, speicher }) {
  const lager = speicher === undefined ? geraet() : speicher;
  if (!integriertAktiv(lager)) return null;
  const kapitel = sichtKapitel(profil, sicht);
  if (!kapitel.length) return null;
  // Le progrès peut être illisible : alors l'amorce ne montre AUCUN compte,
  // au lieu d'un faux « 0 / n » (un progrès non lu n'est pas un progrès vide).
  const stand = profilStand(fortschrittLesen(lager), kapitel);
  // 12.10.2026 · décision ③ (K16-PHASE2-ENTSCHEIDUNGEN.md ; concept §11, point 3) :
  // le compte DISPARAÎT quand tout est vu, parce qu'un tutoriel fini ne décore
  // pas. Le bouton reste : le tutoriel s'ouvre à tout moment (décision ④).
  const zeigtStand = stand.gemessen && stand.gesehen < stand.von;
  return (
    <button type="button" className="tut-anstoss no-print" data-anker="tutorial.anstoss" data-sicht={sicht}
      title={tt("Diese Seite erklären")} aria-label={tt("Diese Seite erklären")}
      onClick={() => onOeffnen && onOeffnen(sicht)}>
      <span aria-hidden="true">🎓</span>
      {zeigtStand ? <span className="tut-anstoss-stand">{stand.gesehen} / {stand.von}</span> : null}
    </button>
  );
}
