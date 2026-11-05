// ============================================================
//  TUTORIAL INTÉGRÉ · L'AMORCE D'UN ÉCRAN. (LAUF 4, lot K16, phase 1 ;
//  concept docs/KONZEPT-TUTORIAL-INTEGRIERT-2026-10-12.md, section 8.)
//
//  Le déclencheur discret posé SUR l'écran lui-même, dans la barre du haut
//  (le bureau) ou la tête de l'app (le Mitarbeiter) : toujours au même
//  endroit, à côté de la cloche et de la loupe.
//
//  28.10.2026 · Wortlaut 346 : « chaque profil doit pouvoir avoir en haut un
//  onglet tutorial où tout lui est expliqué, même avec les animations ».
//  Wortlaut 347 : le concept du Tutorial, version 1. Wortlaut 363 : le point
//  « Tutorial » du menu doit être mieux présenté.
//
//  05.11.2026 · PHASE 2, ordre de Wilfrid : « le système de tutorium doit être
//  actualisé... ça ne doit pas être un module séparé mais un tutoriel qui vit
//  sur chaque écran et qui peut être activable sur chaque écran ».
//   · LE DRAPEAU EST OUVERT (`integriertAktiv`, seul un « 0 » le ferme) ;
//   · l'amorce se montre sur CHAQUE écran, avec ou sans chapitre : un écran
//     sans chapitre a sa visite générée depuis ses ancres (lib/tutorial/
//     seiten.js) ;
//   · un toucher active la visite SUR PLACE : `onOeffnen(sicht)` est le même
//     geste que l'entrée de menu, et l'hôte (TutorialHost) monte la surcouche
//     SeitenFuehrung par-dessus l'écran ; on ne quitte pas l'écran ;
//   · la forme est celle des boutons voisins (une icône au trait, 44 px) ;
//   · l'invitation de la première fois est un PULSE unique sur ce bouton,
//     jamais un modal (K16-PHASE2-ENTSCHEIDUNGEN.md, décision ④) : montré une
//     fois pour ce profil sur cet écran, il s'éteint. `?tutorial=aus`
//     l'éteint pour les joueurs de recette.
//
//  PAS UN QUATRIÈME ÉCRAN DU TUTORIAL : ce fichier vit hors de
//  src/modules/tutorial, dont le banc des cinq langues fige les trois
//  joueurs. Il n'affiche AUCUN texte neuf : « Diese Seite erklären » est
//  déjà employé chez TutorialStart, les nombres ne se traduisent pas.
//
//  Le stockage est INJECTABLE (`speicher`) pour le banc ; à l'écran, c'est
//  la mémoire de l'appareil.
// ============================================================
import { useEffect, useState } from "react";
import { tt } from "../../i18n.js";
import { integriertAktiv, sichtKapitel, seiteId } from "../../lib/tutorial/sichtRegister.js";
import { fortschrittLesen, profilStand, kapitelStand } from "../../lib/tutorial/lauf.js";
import { seiteAngeboten, seiteAngebotenMerken } from "../../lib/tutorial/seiten.js";
import LinienIcon from "../gemeinsam/LinienIcon.jsx";

const geraet = () => { try { return window.localStorage; } catch { return null; } };
const pulsAus = () => { try { return /[?&]tutorial=aus\b/.test(window.location.search); } catch { return true; } };

export default function TutorialAnstoss({ profil, sicht, onOeffnen, speicher }) {
  const lager = speicher === undefined ? geraet() : speicher;
  const id = seiteId(profil, sicht);
  const aktiv = integriertAktiv(lager);
  // Le pulse se décide UNE fois par écran (à chaque changement de vue) : jamais
  // vu, jamais proposé. Il se note aussitôt comme proposé : au prochain
  // passage, il ne revient pas. Au banc (sans fenêtre), jamais de pulse.
  const pulsNeu = () => !!id && aktiv && !pulsAus()
    && seiteAngeboten(lager, id) === false && kapitelStand(fortschrittLesen(lager), id) === "offen";
  const [puls, setPuls] = useState(() => ({ id, an: pulsNeu() }));
  let an = puls.an;
  if (puls.id !== id) { an = pulsNeu(); setPuls({ id, an }); }
  useEffect(() => { if (an && id) seiteAngebotenMerken(lager, id); }, [an, id, lager]);
  if (!aktiv || !id) return null;
  const kapitel = sichtKapitel(profil, sicht);
  // Le progrès peut être illisible : alors l'amorce ne montre AUCUN compte,
  // au lieu d'un faux « 0 / n » (un progrès non lu n'est pas un progrès vide).
  const stand = profilStand(fortschrittLesen(lager), kapitel);
  // 12.10.2026 · décision ③ (K16-PHASE2-ENTSCHEIDUNGEN.md ; concept §11, point 3) :
  // le compte DISPARAÎT quand tout est vu, parce qu'un tutoriel fini ne décore
  // pas. Le bouton reste : le tutoriel s'ouvre à tout moment (décision ④).
  const zeigtStand = kapitel.length > 0 && stand.gemessen && stand.gesehen < stand.von;
  return (
    <button type="button" className={"tut-anstoss no-print" + (an ? " tut-anstoss-neu" : "")} data-anker="tutorial.anstoss" data-sicht={sicht}
      title={tt("Diese Seite erklären")} aria-label={tt("Diese Seite erklären")}
      onClick={() => { setPuls({ id, an: false }); if (onOeffnen) onOeffnen(sicht); }}>
      <LinienIcon name="hut" size={20} />
      {zeigtStand ? <span className="tut-anstoss-stand">{stand.gesehen} / {stand.von}</span> : null}
    </button>
  );
}
