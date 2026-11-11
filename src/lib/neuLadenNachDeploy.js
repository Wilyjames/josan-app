// ============================================================
//  HOTFIX NEU-LADEN · 11.11.2026 (ordre du propriétaire) — APRÈS UN
//  DÉPLOIEMENT, L'ÉCRAN SE RÉPARE SEUL.
//
//  VU EN PROD, « très souvent », un jour à dix déploiements : la page entière
//  blanche, « Neue Version verfügbar — dieser Bereich muss neu geladen
//  werden » et un bouton à cliquer.
//
//  CAUSE. Le rechargement automatique existait (lib/neuladung.js pour
//  `vite:preloadError`, FaulerBildschirm.versucheNeuLaden pour la barrière),
//  mais sa garde était `saisieLaeuftIrgendwo()`, qui compte comme « saisie »
//  toute main posée sur la page depuis moins de 45 s (handWarGeradeDa,
//  RUHE_MS). Or un chunk périmé ne manque QU'AU MOMENT où l'on ouvre un écran
//  jamais visité — c'est-à-dire juste après un clic. La garde disait donc
//  « occupé » presque à chaque fois : pas de rechargement, l'écran bloquant,
//  et l'attente (nachDerEingabe) ne partait qu'après 45 s sans toucher la
//  page — que personne n'attend devant un écran blanc.
//
//  LA RÈGLE ICI. Ce qui se perd au rechargement, ce n'est pas un geste : c'est
//  du texte pas encore enregistré. La garde du chunk périmé ne retient donc que
//    · un formulaire inscrit (eingabeBeginnt — LN, saisies longues) ;
//    · un champ texte qui a le focus ET une valeur (on attend le blur) ;
//    · un texte tapé à la main, encore dans la page (entwurfLiegt, 10 min) ;
//    · une prise de photo / un choix de fichier ouvert.
//  Un clic, un défilement, un tiroir ouvert ne retiennent plus rien : l'écran
//  qu'ils ouvraient est de toute façon remplacé par la barrière.
//
//  ANTI-BOUCLE. Deux chemins rechargent (neuladung.js et la barrière), chacun
//  avec SA marque de session. Lus séparément, un build vraiment cassé
//  rechargeait deux fois de suite. `zuletztNeuGeladen` lit les deux : jamais
//  plus d'un rechargement automatique par minute et par onglet.
//
//  PENDANT LE RECHARGEMENT. hartNeuLaden peut prendre jusqu'à 2,5 s (question
//  au Service Worker, caches) : la barrière montrait pendant ce temps le texte
//  bloquant et son bouton. `neuladenBeginnt` le dit, la barrière montre le
//  gabarit d'attente « Neue Version wird geladen … ».
//
//  Hors ligne : rien ne change ici (neuladung.js et la barrière attendent
//  `online` avant toute décision).
// ============================================================
import { eingabeLaeuft, eingabeImDom, dateiWahlLaeuft, entwurfLiegt } from "../modules/pwa/neue-version.js";

/** Les deux marques de session des rechargements automatiques. */
export const NEULADEN_MARKEN = Object.freeze(["diag:neuladen", "josan-chunk-neuladung"]);

/** Vrai si recharger MAINTENANT perdrait du texte pas encore enregistré. */
export function eingabeGehtVerloren(dokument) {
  return eingabeLaeuft() || eingabeImDom(dokument) || dateiWahlLaeuft() || entwurfLiegt();
}

const sitzung = () => { try { return typeof sessionStorage === "undefined" ? null : sessionStorage; } catch { return null; } };

/** L'horodatage du dernier rechargement automatique de cet onglet, quel que soit le chemin. */
export function zuletztNeuGeladen(lager = sitzung()) {
  let t = 0;
  for (const k of NEULADEN_MARKEN) {
    try { t = Math.max(t, +(lager && lager.getItem(k)) || 0); } catch { /* stockage bloqué */ }
  }
  return t;
}

// Un rechargement est parti sur cette page (lib/neuladung.js) : la barrière
// qui attrape ensuite le module vide n'en lance pas un second et ne montre
// pas le bouton — la page part de toute façon.
let unterwegs = 0;
const hoerer = new Set();

let angekuendigt = 0;
const melde = () => { for (const h of Array.from(hoerer)) { try { h(); } catch { /* un écouteur n'en bloque pas un autre */ } } };

/** lib/neuladung.js : la page repart (la barrière ne relance pas, elle montre l'attente). */
export function neuladenBeginnt(jetzt = Date.now()) {
  unterwegs = jetzt;
  angekuendigt = jetzt;
  melde();
}

/** La barrière a lancé le rechargement : seulement l'AFFICHAGE (gabarit d'attente au lieu du bouton). */
export function neuladenAnkuendigen(jetzt = Date.now()) {
  angekuendigt = jetzt;
  melde();
}

/** Faut-il montrer « Neue Version wird geladen … » plutôt que le texte et son bouton ? */
export function neuladenAngekuendigt(jetzt = Date.now()) {
  return angekuendigt > 0 && jetzt - angekuendigt < UNTERWEGS_MS;
}

/** Délai après lequel un rechargement annoncé mais jamais arrivé ne compte plus. */
export const UNTERWEGS_MS = 15_000;

export function neuladenUnterwegs(jetzt = Date.now()) {
  return unterwegs > 0 && jetzt - unterwegs < UNTERWEGS_MS;
}

export function beobachteNeuladen(fn) {
  if (typeof fn !== "function") return () => {};
  hoerer.add(fn);
  return () => { hoerer.delete(fn); };
}

/** Banc seulement. */
export function neuladenVergessen() { unterwegs = 0; angekuendigt = 0; hoerer.clear(); }
