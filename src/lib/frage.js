// ============================================================
//  frage() — poser une question à l'utilisateur SANS fenêtre système.
//
//  Test final 10.08 · observation de clôture : l'app comptait encore
//  47 `window.confirm` / `window.prompt` (27 dans `legacy/App.jsx`, 20 dans
//  les modules). La boîte de la maison — `components/Bestaetigen.jsx` —
//  existait déjà, et ne servait qu'à UN seul endroit.
//
//  Ce que la fenêtre système coûte, et qui est écrit depuis le 25.07 en tête
//  de `Bestaetigen.jsx` :
//    · elle DISPARAÎT dans une WebView native (l'app part vers l'App Store) ;
//    · elle n'affiche qu'une ligne : impossible de dire CE QU'ON PERD ;
//    · sur un téléphone, elle se valide d'un geste distrait.
//
//  Et ce dernier point est le vrai danger : certaines de ces confirmations
//  gardent des actes lourds et IRRÉVERSIBLES — envoyer un message à tous les
//  Mitarbeiter, effacer toutes les semaines importées. Un « OK » réflexe ne
//  doit pas suffire là où rien ne se répare.
//
//  Ce module ne contient AUCUN JSX : juste la file d'attente et la promesse.
//  L'hôte (`components/FrageHost.jsx`) s'abonne et rend la boîte. Les appelants
//  écrivent `if (!await frage({…})) return;` — un remplacement mot pour mot
//  de `if (!confirm(…)) return;`.
// ============================================================

import { frageStattGrund } from "./monatUngelesen1224.js";
let abonnent = null;      // l'hôte monté, ou null (tests, rendu serveur)
let darunter = [];        // 23.12.2026 : les hôtes d'avant. Une feuille au premier plan (<dialog>) prête sa place, puis la rend.
const warteschlange = []; // questions posées avant que l'hôte n'existe

/** L'hôte s'annonce au montage et se retire au démontage. */
export function frageHostSetzen(fn) {
  if (fn && abonnent && abonnent !== fn) darunter.push(abonnent);
  abonnent = fn;
  if (abonnent) while (warteschlange.length) abonnent(warteschlange.shift());
  return () => { darunter = darunter.filter((x) => x !== fn); if (abonnent === fn) abonnent = darunter.pop() || null; };
}

/** Question ouverte : true si l'utilisateur confirme, false sinon.
 *
 *  { titel, text, details, okLabel, abbrechenLabel, gefahr, wort, eingabe }
 *
 *  `wort` — le mot à SAISIR pour débloquer le bouton. Réservé aux actes
 *  irréversibles ou massifs : taper « LÖSCHEN » est un acte volontaire,
 *  toucher un bouton ne l'est pas toujours.
 *
 *  `eingabe` — { label, pflicht?, mehrzeilig?, platzhalter? } : la boîte
 *  capture aussi un TEXTE, et remplace alors un `window.prompt`. La réponse
 *  devient `{ ok, text }` — jamais la chaîne nue : un texte facultatif laissé
 *  vide vaut `""`, qui est faux, et `if (!await frage(…))` aurait lu une
 *  annulation là où la personne avait dit oui. C'est exactement le genre de
 *  confusion que ce test a passé sa journée à débusquer.
 *
 *  Sans hôte monté, la promesse attend : on ne devine JAMAIS un « oui » à la
 *  place de quelqu'un. Un test qui n'attend pas la réponse n'en reçoit pas.
 */
export function frage(optionen = {}) { return frageStattGrund(optionen, stellen) || stellen(optionen); }   // 24.12 (fix:monat_ungelesen_1224) : un motif ne se demande pas sur un mois pas lu
let offen = 0;
/** Steht gerade eine Frage auf dem Schirm (oder wartet eine)? Wer danach berichtet, wartet so lange (Planungsassistent, 25.12.2026). */
export const frageOffen = () => offen > 0;
const stellen = (optionen) => { offen += 1; const p = stellenEine(optionen), zu = () => { offen = Math.max(0, offen - 1); }; p.then(zu, zu); return p; };
function stellenEine(optionen) { return new Promise((fertig) => {
    // LA FORME DE LA RÉPONSE SE DÉCIDE ICI, pas dans l'hôte.
    //
    // Elle vivait dans `FrageHost.jsx` : le contrat dépendait donc de QUI
    // rendait la boîte. Un autre hôte — un test, un rendu serveur, une
    // seconde implémentation — aurait rendu autre chose pour le même appel.
    // C'est la faute que ce test final a rencontrée une dizaine de fois : la
    // règle écrite ailleurs que là où elle est lue. `aufloesen(ja, texte)`
    // est l'interface de l'hôte ; la traduction en réponse appartient au
    // module qui définit le contrat.
    const aufloesen = (ja, texte) => fertig(
      optionen && optionen.eingabe
        ? { ok: !!ja, text: ja ? String(texte == null ? "" : texte) : "" }
        : !!ja,
    );
    const eintrag = { ...optionen, aufloesen };
    if (abonnent) abonnent(eintrag);
    else warteschlange.push(eintrag);
  }); }

/** Le mot de sécurité est-il correctement saisi ?
 *
 *  Sans mot exigé, rien ne bloque. Avec, la comparaison ignore la casse et
 *  les espaces autour — pas le mot lui-même : « LOSCHEN » ne vaut pas
 *  « LÖSCHEN », l'accent porte du sens.
 *
 *  `toUpperCase()` et non `toLocaleUpperCase()` : ce dernier dépend de la
 *  langue de l'APPAREIL, si bien que la même saisie serait acceptée sur un
 *  téléphone et refusée sur un autre. Le i turc est ensuite ramené à la main —
 *  le mot affiché est « SİL », et un clavier turc produit « sil » : refuser
 *  cette saisie-là serait une brimade, pas une sécurité.
 */
const normWort = (x) => String(x == null ? "" : x).trim().toUpperCase()
  .replace(/[İı]/g, "I");   // İ (I point suscrit) et ı (i sans point)

export function wortStimmt(verlangt, eingabe) {
  if (!verlangt) return true;
  return normWort(eingabe) === normWort(verlangt);
}

/** Pour les tests : vider la file et l'abonné. */
export function _frageZuruecksetzen() { offen = 0;
  abonnent = null; darunter = [];
  warteschlange.length = 0;
}

/** Pour les tests : combien de questions attendent un hôte. */
export function _warteschlangeLaenge() { return warteschlange.length; }
