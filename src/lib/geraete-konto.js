// ============================================================
//  LES RÉGLAGES DE CE POSTE, CLOISONNÉS PAR COMPTE.
//
//  DÉCISION DE PROPRIETAIRE, 21.10.2026 au soir, lecture (c) : « `josan:anzeige`
//  se cloisonne PAR COMPTE, SUR L'APPAREIL. Chacun retrouve SON choix sur CE
//  poste ; le compte suivant n'hérite plus de rien. » `josan:navigation`
//  (les récents et les favoris) suit la même règle : elle ne porte aucun
//  droit, mais elle porte le TITRE des écrans que quelqu'un a regardés.
//
//  CE QUE CELA NE CHANGE PAS, et c'est la moitié qui compte. Wortlaut 207 et
//  208 tiennent mot pour mot : le thème, la taille, la police et la langue
//  restent des décisions de CE POSTE et ne montent pas au serveur. On ne les
//  fait pas voyager d'un appareil à l'autre ; on arrête seulement qu'elles
//  traversent les PERSONNES. La langue d'un SALARIÉ reste celle de son
//  dossier (`stammdaten.sprache`), qui l'emporte dans son portail.
//
//  ON NE REPREND SON CHOIX À PERSONNE. `lib/geraete-schluessel.js` le dit :
//  « les effacer, ce n'est pas vider un cache, c'est perdre le choix de
//  quelqu'un — et pour la langue, c'est le lui reprendre sans le lui dire. »
//  Le réglage de celui qui s'en va n'est donc pas effacé : il est GARÉ sous
//  son nom, et il lui revient dès qu'il revient. C'est exactement la
//  doctrine de `ausstand:fremd` (lib/storage.js, 03.09.2026), écrite pour un
//  téléphone de chantier qui passe de main en main : « un changement de
//  compte ne perd rien et ne mélange rien ».
//
//  AUCUNE CLEF NOUVELLE, ET AUCUNE FORME NOUVELLE POUR SES LECTEURS. Le
//  cloisonnement vit DANS la clef, sous deux champs réservés (`#konto`,
//  `#konten`) qu'aucun réglage ne peut porter. Les champs du compte en place
//  restent au PREMIER NIVEAU, là où tous les lecteurs les cherchent déjà :
//  `ui-schrift.js`, `modules/schale/gruppen.js`, `lib/menue.js` et
//  `navigation/merkliste.js` continuent de lire exactement ce qu'ils
//  lisaient. Une clef nouvelle aurait été dénoncée par la diagnose comme
//  « außerhalb des Schemas » — la récidive du 13.09 que
//  `geraete-schluessel.js` existe pour empêcher.
//
//  ET LES DEUX CLEFS SE NOMMENT ICI PAR LEUR CONSTANTE, jamais par un
//  paramètre : le banc des préfixes de la diagnose résout `UI_LOKAL_KEY` et
//  `MERK_KEY` à travers l'import, et ne compte donc aucun accès illisible de
//  plus. Un `speicher.getItem(key)` générique l'aurait rendu aveugle ici.
//
//  L'IDENTITÉ VIENT D'UNE SEULE SOURCE, `kontoAktuell()` (lib/storage.js),
//  qui lit `window.storage.kontoId()`. La maison l'a déjà écrit : « une
//  seconde lecture de l'identité finirait par dire un autre compte ». Ce
//  module ne lit donc jamais le client Supabase, et ne recopie pas la
//  lecture.
//
//  HORS NAVIGATEUR, IL N'Y A PAS D'APPAREIL. Sans `window` — un banc, un
//  rendu hors ligne — il n'y a ni poste ni compte à cloisonner : ce module
//  rend la clef telle quelle et n'écrit pas un champ de plus.
//
//  POURQUOI `josan:navigation` PASSE PAR UN MAGASIN ET NON PAR UN IMPORT.
//  `lib/navigation/merkliste.js` n'importe RIEN, et un banc le garde ainsi
//  (`n4-merkliste.test.js`) : un module sans import ne peut pas atteindre le
//  Verlauf, et « un passage sur un écran n'est pas un acte ». On ne touche
//  donc pas à sa pureté ; il reçoit déjà son magasin en paramètre, et c'est
//  `merkSpeicher()` qu'on lui donne — le magasin de CE compte.
// ============================================================
import { kontoAktuell } from "./storage.js";
import { UI_LOKAL_KEY } from "./geraete-schluessel.js";
import { MERK_KEY } from "./navigation/merkliste.js";
import { FORTSCHRITT_KEY } from "./tutorial/schluessel.js";
import { ANGEBOTEN_SEITEN_KEY } from "./tutorial/schluessel.js";

/** Qui, sur ce poste, possède les réglages posés au premier niveau.
 *  ABSENT  = la clef n'a jamais été cloisonnée (l'existant d'avant ce jour).
 *  `null`  = elle a été ABANDONNÉE : personne ne la revendique, et le
 *            prochain compte n'en hérite pas. `null` n'est pas « absent ». */
export const INHABER_FELD = "#konto";
/** Les réglages GARÉS des autres comptes de ce poste, une case par compte. */
export const KONTEN_FELD = "#konten";
/** Au-delà, le plus anciennement revu sort : un poste qui passe de main en
 *  main ne garde pas indéfiniment des réglages que personne ne vient
 *  rechercher, et un quota plein coûterait le geste en cours. Le compte qui
 *  revient repasse en tête. */
export const MAX_GEPARKTE_KONTEN = 8;

// Les deux portes, chacune nommant SA clef par sa constante.
const ANZEIGE = {
  lesen: (sp) => sp.getItem(UI_LOKAL_KEY),
  schreiben: (sp, text) => sp.setItem(UI_LOKAL_KEY, text),
};
const NAVIGATION = {
  lesen: (sp) => sp.getItem(MERK_KEY),
  schreiben: (sp, text) => sp.setItem(MERK_KEY, text),
};
// FAUTE-A2-modules-06 (13.11.2026) : le Tutorial suit la même règle (décision
// (c)) : son progrès et son « déjà proposé » se rangent PAR COMPTE, SUR CE POSTE.
const TUTORIAL_FORTSCHRITT = {
  lesen: (sp) => sp.getItem(FORTSCHRITT_KEY),
  schreiben: (sp, text) => sp.setItem(FORTSCHRITT_KEY, text),
};
const TUTORIAL_ANGEBOTEN = {
  lesen: (sp) => sp.getItem(ANGEBOTEN_SEITEN_KEY),
  schreiben: (sp, text) => sp.setItem(ANGEBOTEN_SEITEN_KEY, text),
};

const istReserviert = (k) => k === INHABER_FELD || k === KONTEN_FELD;

/** Ce que la clef porte pour le compte en place : tout, sauf les réservés. */
function nurLebendes(roh) {
  const o = {};
  for (const k of Object.keys(roh || {})) if (!istReserviert(k)) o[k] = roh[k];
  return o;
}

function rohLesen(tor, speicher) {
  try {
    const brut = speicher && tor.lesen(speicher);
    const o = brut ? JSON.parse(brut) : null;
    return o && typeof o === "object" && !Array.isArray(o) ? o : {};
  } catch { return {}; /* une clef illisible ne coûte pas le geste en cours */ }
}

function rohSchreiben(tor, o, speicher) {
  try { tor.schreiben(speicher, JSON.stringify(o)); return true; }
  catch { return false; /* navigation privée, quota : on ne casse rien */ }
}

/** Y a-t-il une session sur ce poste, même pas encore rétablie ?
 *
 *  AU DÉMARRAGE, L'ÉCRAN LIT L'AFFICHAGE AVANT QUE SUPABASE AIT RENDU SON
 *  COMPTE (`main.jsx` lit `lokaleAnzeige()` pour poser la langue) :
 *  `kontoId()` répond encore `null` alors que quelqu'un EST connecté.
 *  Abandonner là reprendrait son choix au propriétaire légitime, sans le lui
 *  dire — le dommage même que la décision veut éviter. Le jeton
 *  `sb-<ref>-auth-token` est le seul témoin disponible sans attendre : tant
 *  qu'il est là, on ne tranche rien. */
function sitzungAmGeraet(speicher) {
  try {
    for (let i = 0; i < speicher.length; i++) {
      const k = speicher.key(i);
      if (k && /^sb-.+-auth-token$/.test(k)) return true;
    }
    return false;
  } catch { return true; /* un magasin qui se dérobe ne fait abandonner personne */ }
}

/**
 * Remet une clef en face du compte connecté, et rend ce qu'elle porte pour lui.
 *
 * Quatre situations, et une seule écrit sans qu'un compte soit connu :
 *   · pas de navigateur      → rien, la clef est rendue telle quelle ;
 *   · le compte en place     → rien à faire, c'est déjà le sien ;
 *   · un autre compte arrive → l'ancien est GARÉ sous son nom, et ce que le
 *                              nouveau avait choisi ici lui est rendu (rien,
 *                              s'il n'a jamais rien choisi : il part alors du
 *                              défaut de la maison, jamais du choix d'un autre) ;
 *   · personne, et pas de jeton → la valeur non cloisonnée est ABANDONNÉE.
 *
 * LA MIGRATION DE L'EXISTANT (coordination, 22.10.2026) : « la valeur non
 * cloisonnée trouvée au premier chargement est ADOPTÉE par le compte CONNECTÉ
 * à ce moment — c'est lui qui l'a choisie, sa session survit à la mise à jour
 * — puis la clef ancienne disparaît ; SANS SESSION, elle est abandonnée. »
 */
function angleichen(tor, speicher) {
  const roh = rohLesen(tor, speicher);
  if (typeof window === "undefined" || !speicher) return roh;

  const id = kontoAktuell();
  const genannt = Object.prototype.hasOwnProperty.call(roh, INHABER_FELD);
  const inhaber = genannt ? (roh[INHABER_FELD] || null) : undefined;

  if (!id) {
    // À la porte. On n'éteint pas la lumière : l'écran garde ce qu'il
    // montrait. Mais si la valeur n'a jamais été cloisonnée et qu'aucune
    // session ne la revendique, on NOTE ici qu'elle est abandonnée, pour que
    // le prochain compte n'en hérite pas.
    if (!genannt && !sitzungAmGeraet(speicher)) {
      const neu = { ...roh, [INHABER_FELD]: null };
      rohSchreiben(tor, neu, speicher);
      return neu;
    }
    return roh;
  }
  if (inhaber === id) return roh;

  const konten = {};
  const alt = roh[KONTEN_FELD];
  if (alt && typeof alt === "object" && !Array.isArray(alt)) {
    for (const k of Object.keys(alt)) if (alt[k] && typeof alt[k] === "object") konten[k] = alt[k];
  }
  const lebend = nurLebendes(roh);

  if (!genannt) {
    // Premier chargement après la mise à jour, session vivante : il l'a
    // choisie, elle reste la sienne. Rien ne lui est repris.
    const neu = { ...lebend, [INHABER_FELD]: id, [KONTEN_FELD]: konten };
    rohSchreiben(tor, neu, speicher);
    return neu;
  }

  // Changement de compte. Ce qui est en place est garé sous son propriétaire
  // — sauf l'abandonné (`inhaber` à `null`), qui n'appartient à personne et
  // ne se gare donc pour personne.
  // R24-06 (l-revue-b, 11.11.2026) — ON PREND D'ABORD LE SIEN, ON GARE ENSUITE.
  // L'ordre inverse coûtait son choix au revenant sur un poste déjà plein :
  // garer le partant portait les garés à MAX+1, et le plus ancien coupé était
  // justement celui du compte qui arrive. « Il lui revient dès qu'il revient »
  // (en-tête, décision du 21.10.2026) : son réglage sort de la file AVANT que
  // la file soit coupée — et après son retour il reste MAX garés, personne
  // n'est évincé.
  const meins = konten[id] && typeof konten[id] === "object" ? konten[id] : {};
  delete konten[id];
  if (inhaber) { delete konten[inhaber]; konten[inhaber] = lebend; }
  const zuviel = Object.keys(konten).length - MAX_GEPARKTE_KONTEN;
  if (zuviel > 0) for (const k of Object.keys(konten).slice(0, zuviel)) delete konten[k];
  const neu = { ...meins, [INHABER_FELD]: id, [KONTEN_FELD]: konten };
  rohSchreiben(tor, neu, speicher);
  return neu;
}

/**
 * Écrit sous le nom du compte connecté, sans toucher à ce qui est garé.
 *
 * ON RELIT AVANT D'ÉCRIRE, ET CE QU'ON NE CONNAÎT PAS RESTE (leçons D5, P3 et
 * P5 des 29 et 30.09, et JOSAN-V2-R18) : `machen` reçoit la lecture FRAÎCHE
 * des champs vivants et rend ce qu'il faut ranger ; un autre écran a pu
 * écrire entre-temps. Les deux champs réservés ne lui sont jamais montrés, et
 * ne peuvent donc pas être écrasés par lui.
 */
function schreiben(tor, speicher, machen) {
  try {
    const roh = angleichen(tor, speicher);
    const lebend = machen(nurLebendes(roh)) || {};
    const neu = {};
    for (const k of Object.keys(lebend)) if (!istReserviert(k)) neu[k] = lebend[k];
    if (Object.prototype.hasOwnProperty.call(roh, INHABER_FELD)) neu[INHABER_FELD] = roh[INHABER_FELD];
    if (roh[KONTEN_FELD]) neu[KONTEN_FELD] = roh[KONTEN_FELD];
    tor.schreiben(speicher, JSON.stringify(neu));
    return true;
  } catch { return false; }
}

/** Le réglage d'affichage que CE compte a posé sur CE poste. */
export function anzeigeStand(speicher) { return nurLebendes(angleichen(ANZEIGE, speicher)); }

/** Range le réglage d'affichage sous le nom de CE compte. */
export function anzeigeSchreiben(speicher, machen) { return schreiben(ANZEIGE, speicher, machen); }

/**
 * LE MAGASIN DE `josan:navigation` POUR LE COMPTE CONNECTÉ.
 *
 * `merkliste.js` reçoit son magasin en paramètre et n'importe rien — c'est
 * ce qui garantit qu'il ne peut pas écrire au Verlauf. On ne touche donc pas
 * à lui : on lui donne CE magasin-ci, qui aligne la clef avant de la rendre
 * et qui garde intacts les récents garés des autres comptes au moment où il
 * réécrit les siens.
 *
 * Il ne sert QUE `josan:navigation` : son appelant n'a qu'une clef, et un
 * magasin qui en servirait d'autres rendrait ses clefs illisibles au banc des
 * préfixes.
 */
export function merkSpeicher(speicher = (typeof localStorage !== "undefined" ? localStorage : null)) {
  return {
    getItem: () => JSON.stringify(nurLebendes(angleichen(NAVIGATION, speicher))),
    setItem: (_k, wert) => schreiben(NAVIGATION, speicher, () => {
      try { const o = JSON.parse(wert); return o && typeof o === "object" ? o : {}; }
      catch { return {}; }
    }),
  };
}

/**
 * LE MAGASIN DU TUTORIAL POUR LE COMPTE CONNECTÉ (FAUTE-A2-modules-06).
 *
 * `lib/tutorial/lauf.js` et `seiten.js` reçoivent leur magasin en paramètre :
 * on ne les touche pas, on leur donne celui-ci. Il sert DEUX clefs, chacune
 * nommée par sa constante (le banc des préfixes les résout par l'import) :
 * `josan:tutorial:fortschritt` et `josan:tutorial:angeboten-seiten`. Une
 * autre clef ne passe pas : il rend `null` et n'écrit rien.
 * Tablette partagée : le compte suivant n'hérite pas du progrès du premier ;
 * le revenant retrouve le sien (garé, jamais effacé).
 */
export function tutorialSpeicher(speicher = (typeof localStorage !== "undefined" ? localStorage : null)) {
  const torVon = (k) => (k === FORTSCHRITT_KEY ? TUTORIAL_FORTSCHRITT : k === ANGEBOTEN_SEITEN_KEY ? TUTORIAL_ANGEBOTEN : null);
  return {
    getItem: (k) => { const tor = torVon(k); return tor ? JSON.stringify(nurLebendes(angleichen(tor, speicher))) : null; },
    setItem: (k, wert) => {
      const tor = torVon(k);
      if (!tor) return false;
      if (!schreiben(tor, speicher, () => {
        try { const o = JSON.parse(wert); return o && typeof o === "object" && !Array.isArray(o) ? o : {}; }
        catch { return {}; }
      })) throw new Error("tutorial: nicht gespeichert");
      return true;
    },
  };
}
