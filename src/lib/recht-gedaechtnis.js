// ============================================================
//  14.10.2026 — UN REFUS DE DROIT APPARTIENT À LA SESSION QUI L'A ESSUYÉ.
//
//  LA RÈGLE QUI EXISTE DÉJÀ, et qui est bonne : quand le serveur répond
//  « Keine Berechtigung » (42501) à `stammdaten_fichen_lesen` ou à
//  `lohnsatz_schreiben`, le client le RETIENT et ne redemande pas. Un refus
//  de droit ne réussira jamais pour ce profil : le redemander à chaque geste
//  coûte un aller-retour pour rien, et c'est ce que la production a payé le
//  13.10 (huit refus en quelques minutes sur le compte d'un salarié).
//
//  LE TROU, mesuré à la lecture le 14.10 : ce souvenir vivait dans le MODULE
//  (`lohnsaetze.js`, deux drapeaux), et un module vit aussi longtemps que la
//  PAGE — pas aussi longtemps que la session. Sur un appareil partagé, un
//  salarié se déconnecte et une Verwaltung se connecte dans le même onglet,
//  sans rechargement : le drapeau de l'homme d'avant était encore levé, et
//  la Verwaltung — qui a pourtant `mitarbeiter.write` — ne touchait plus une
//  seule ligne `mitarbeiter` tant que personne ne rechargeait la page. Rien
//  n'était perdu (le bloc `app:stammdaten` part toujours, et c'est lui que
//  les écrans lisent), mais les lignes vieillissaient en silence.
//
//  C'EST LA MÊME FAMILLE QUE LE S57 (`profilVergessen`) ET QUE LA FILE P8
//  (`ausstand`, storage.js) : une mémoire d'appareil qui ne porte pas le nom
//  de son compte finit par servir au suivant. La réponse est la même aussi —
//  on nomme le compte, et ce qui appartenait à l'autre tombe.
//
//  POURQUOI CE MODULE EXISTE, ET POURQUOI IL N'IMPORTE RIEN. La porte doit
//  être appelée par `AuthGate.jsx`, qui est le seul endroit à voir arriver
//  une session. Si cet écran importait `lohnsaetze.js` pour atteindre les
//  deux drapeaux, il emporterait au démarrage toute la couche des Stammdaten
//  et du Verlauf — et la page de connexion est précisément ce qu'on a allégé
//  le 14.09 (94 `modulepreload` et 5 405 ko ramenés à 3 et 1 406 ko). La
//  règle vit donc dans son module, SANS IMPORT, comme ses sœurs
//  `profil-laden.js`, `sitzung-tot.js` et `anmelde-stille.js` : l'écran la
//  joint pour rien, et un banc la lit sans DOM, sans React et sans Supabase.
//
//  CE QU'ON NE FAIT PAS. On n'oublie RIEN au rafraîchissement du jeton : il
//  arrive toutes les heures, pour le même homme, avec les mêmes droits —
//  l'oubli y rejouerait le refus de production huit fois par journée. Et on
//  n'oublie rien non plus au simple départ (`SIGNED_OUT`, qui annonce un
//  compte nul) : tant que personne d'autre n'est entré, le souvenir reste
//  juste. SEULE une identité de compte DIFFÉRENTE vide la mémoire.
// ============================================================

/** Les deux domaines dont le refus se retient. Ce sont des NOMS, pas des
 *  clés de magasin : rien de ceci ne survit au rechargement de la page, et
 *  c'est voulu — une page neuve redemande, c'est son droit. */
export const RECHT_FICHEN = "fichen";
export const RECHT_LOHN = "lohn";

/** Les domaines où le serveur a dit non à CETTE session. */
const verweigert = new Set();
/** FAUTE-A2-droits-05 (13.11.2026) : parmi eux, ceux refusés pour un DROIT
 *  (42501 / « kein_recht »). Depuis W4, l'Administrator règle les droits en
 *  direct (`rechte_setzen`, temps réel) : un tel refus n'est plus « pour
 *  toujours », il tombe quand la table des droits CHANGE (`rechteGeaendert`). */
const ausRecht = new Set();
/** Le dernier compte ANNONCÉ, jamais un compte nul : « personne n'est là »
 *  n'est pas une identité, et ne doit donc pas servir de point de
 *  comparaison au suivant. */
let letztesKonto = null;

/** Le serveur vient de refuser ce domaine : on ne le redemandera plus. */
export function rechtVerweigertMerken(bereich) { verweigert.add(bereich); ausRecht.add(bereich); }

/** Ce domaine a-t-il déjà été refusé à cette session ? */
export function rechtVerweigert(bereich) { return verweigert.has(bereich); }

/** Oublie le refus d'un domaine — on redemandera une fois. Sans argument :
 *  les deux domaines. Les bancs s'en servent pour repartir d'une page neuve. */
export function rechtWiederFragen(bereich) {
  if (bereich === undefined) { verweigert.clear(); rueckschlag.clear(); ausRecht.clear(); }
  else { verweigert.delete(bereich); rueckschlag.delete(bereich); ausRecht.delete(bereich); }
}

/** FAUTE-A2-droits-05 (13.11.2026) : la table des droits a CHANGÉ (pas une
 *  simple relecture à l'identique — l'appelant compare). Seuls les refus de
 *  DROIT tombent : on redemandera une fois, pour le droit peut-être rendu. Les
 *  reculs des autres refus (40001, 28000 …) restent, mot pour mot la règle du
 *  21.10. Rend vrai si un refus a été oublié ici. */
export function rechteGeaendert() {
  if (!ausRecht.size) return false;
  for (const b of ausRecht) { verweigert.delete(b); rueckschlag.delete(b); }
  ausRecht.clear();
  return true;
}

/** FAUTE-A2-droits-05 : une PANNE RÉSEAU n'est pas un refus du serveur (même
 *  règle que `netzFehler`, lib/schreibZeile.js — recopiée : ce module n'importe
 *  rien). Sans code d'erreur, et un texte de transport. */
export function istNetzAusfall(error) {
  const m = String((error && error.message) || error || "");
  return !(error && error.code) && /fetch|network|netz|load failed|timeout/i.test(m);
}

// ============================================================
//  21.10.2026 — TOUT REFUS SE RETIENT, PAS SEULEMENT LE REFUS DE DROIT.
//
//  CE QUE LA PRODUCTION A PAYÉ. Du 14.10 au 21.10 au moins, sans une heure de
//  répit, la base a reçu 780 appels par seconde à `stammdaten_fiche_schreiben`,
//  tous refusés en 40001 `fiche_geaendert`, sur DEUX lignes seulement
//  (`rbz4cl6`, `1nap0aq`). 293 millions de transactions annulées contre 3,9
//  millions validées : 98,7 % du travail de la base, pour rien. La règle
//  ci-dessus ne retenait qu'UN refus, le 42501 ; un 40001, un 28000, un 22023
//  repartaient au passage suivant, sans mémoire et sans recul. Un refus qui ne
//  réussira jamais était traité comme une panne passagère.
//
//  LA RÈGLE, mot pour mot celle de Proprietaire : tout refus se retient pour la
//  session, et deux essais sont séparés par un recul. Le recul grandit d'un
//  facteur trois à chaque refus d'affilée (5 s, 15 s, 45 s, 2 min 15, 6 min 45,
//  20 min 15) ; au septième refus d'affilée, le domaine est refusé pour la
//  session, comme un 42501. Un succès efface le compte : une panne réseau d'une
//  minute ne condamne pas la journée.
//
//  CE QU'ON NE PERD PAS. Ce domaine ne porte que la COPIE en lignes : le bloc
//  `app:stammdaten` (et `state:lohnsaetze`) part toujours, et c'est lui que les
//  écrans lisent. Le recul ne retient aucune saisie, il retient un aller-retour.
//
//  CE QU'ON NE FAIT PAS : retenir un refus au-delà de la page, ni pour un autre
//  compte. `kontoMelden` vide le recul avec les refus, pour la même raison.
// ============================================================

/** Les reculs successifs, en millisecondes. Après le dernier, le domaine est
 *  refusé pour la session. */
export const RUECKSCHLAG_STUFEN = Object.freeze([5_000, 15_000, 45_000, 135_000, 405_000, 1_215_000]);

/** domaine → { anzahl : refus d'affilée, frueheste : instant du prochain essai }. */
const rueckschlag = new Map();

/** Le serveur vient de refuser ce domaine, quelle que soit la raison. Rend le
 *  recul posé en millisecondes, ou `Infinity` quand le domaine est désormais
 *  refusé pour la session.
 *  FAUTE-A2-droits-05 (13.11.2026) : `{ netz: true }` = le serveur n'a RIEN dit
 *  (panne réseau). Le recul grandit pareil, mais s'arrête au dernier palier
 *  (20 min 15) : une panne d'une demi-heure ne ferme plus le domaine pour la
 *  session ; au retour du réseau, le premier succès efface le compte. */
export function rueckschlagMerken(bereich, jetzt = Date.now(), { netz = false } = {}) {
  const vorher = rueckschlag.get(bereich);
  const anzahl = (vorher ? vorher.anzahl : 0) + 1;
  if (netz && anzahl > RUECKSCHLAG_STUFEN.length) {
    const pause = RUECKSCHLAG_STUFEN[RUECKSCHLAG_STUFEN.length - 1];
    rueckschlag.set(bereich, { anzahl: RUECKSCHLAG_STUFEN.length, frueheste: jetzt + pause });
    return pause;
  }
  if (anzahl > RUECKSCHLAG_STUFEN.length) {
    verweigert.add(bereich);
    rueckschlag.set(bereich, { anzahl, frueheste: Infinity });
    return Infinity;
  }
  const pause = RUECKSCHLAG_STUFEN[anzahl - 1];
  rueckschlag.set(bereich, { anzahl, frueheste: jetzt + pause });
  return pause;
}

/** Le serveur a accepté : le compte des refus d'affilée repart de zéro. */
export function erfolgMerken(bereich) { rueckschlag.delete(bereich); }

/** Faut-il s'abstenir MAINTENANT ? Vrai si le domaine est refusé pour la
 *  session, ou si son recul n'est pas écoulé. C'est la seule question que les
 *  chemins d'écriture posent avant de partir au serveur. */
export function nichtJetzt(bereich, jetzt = Date.now()) {
  if (verweigert.has(bereich)) return true;
  const r = rueckschlag.get(bereich);
  return !!r && jetzt < r.frueheste;
}

/** Pour les bancs et le journal : combien de refus d'affilée, et jusqu'à quand. */
export function rueckschlagStand(bereich) {
  const r = rueckschlag.get(bereich);
  return r ? { anzahl: r.anzahl, frueheste: r.frueheste } : { anzahl: 0, frueheste: 0 };
}

/**
 *  LA PORTE DU CHANGEMENT DE COMPTE. `AuthGate.jsx` l'appelle partout où une
 *  session ARRIVE — au premier `getSession()` comme à chaque événement de la
 *  bibliothèque. Elle ne décide rien d'autre : elle compare une identité à
 *  celle d'avant, et vide la mémoire des refus quand ce n'est plus le même
 *  homme.
 *
 *  Trois cas, et un seul oublie :
 *    · pas de compte (départ, visiteur, session morte) → on ne compare rien,
 *      on ne retient rien de neuf, et la mémoire TIENT ;
 *    · le même compte (jeton rafraîchi toutes les heures) → la mémoire TIENT ;
 *    · un AUTRE compte → la mémoire des refus tombe, et le nouveau profil
 *      redemandera une fois, pour lui.
 *
 *  @param {string|null|undefined} kontoId `session.user.id`, ou rien.
 *  @returns {boolean} vrai si un souvenir de refus a été effacé ici — la
 *    preuve du geste, que le banc mesure, et jamais une promesse.
 */
export function kontoMelden(kontoId) {
  const id = typeof kontoId === "string" && kontoId ? kontoId : null;
  if (!id || id === letztesKonto) return false;
  letztesKonto = id;
  const gab = verweigert.size > 0 || rueckschlag.size > 0;
  verweigert.clear();
  rueckschlag.clear();
  ausRecht.clear();
  return gab;
}

/** Le compte que cette page a vu en dernier, ou null. Pour les bancs et pour
 *  dire au journal QUI a essuyé le refus qu'on garde. */
export const gemeldetesKonto = () => letztesKonto;

/** Uniquement pour les bancs : une page vraiment neuve — ni refus retenu, ni
 *  compte connu. Sans le second, un banc qui annonce deux fois le même compte
 *  hériterait du compte posé par le banc d'avant. */
export function rechtGedaechtnisVergessen() {
  verweigert.clear();
  rueckschlag.clear();
  ausRecht.clear();
  letztesKonto = null;
}
