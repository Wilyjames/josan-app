// ============================================================
//  LES CLÉS DE L'APPAREIL — ET CE QU'ELLES SONT.
//
//  Trois clés vivent dans le `localStorage` du poste sans appartenir au
//  magasin de l'entreprise. Elles se ressemblent toutes les trois ; elles ne
//  sont pas de la même nature, et c'est cette différence qui compte :
//
//    · `josan:anzeige` et `josan_login_lang` sont des DÉCISIONS. Personne
//      d'autre ne les garde : le serveur ne sait rien du thème, de la taille,
//      de la police ni de la langue choisis sur ce poste depuis le 12.09
//      (Wortlaut 207 et 208). Les effacer, ce n'est pas vider un cache, c'est
//      perdre le choix de quelqu'un — et pour la langue, c'est le lui
//      reprendre sans le lui dire.
//    · `josan_profil_offline` est une COPIE. Un rôle déjà lu, gardé pour un
//      démarrage dans le tunnel ; le serveur en garde l'original. L'effacer
//      ne coûte qu'un aller-retour de plus.
//
//  POURQUOI CE MODULE, ET POURQUOI SANS AUCUN IMPORT. Ces noms s'écrivaient
//  à trois endroits (AuthGate.jsx, ui-schrift.js, la liste des préfixes de la
//  diagnose) : trois autorités pour un seul fait, et le 13.09 en a montré le
//  prix — la liste de la diagnose ignorait `josan:anzeige` et l'a dénoncée
//  comme une intruse pendant cinq semaines. Le nom se dit ici, une fois. Sans
//  import, pour qu'un banc lise la règle sans DOM, sans React et sans styles.
// ============================================================

/** Le réglage d'affichage de CET appareil : thème, taille, police, langue. */
export const UI_LOKAL_KEY = "josan:anzeige";
/** La langue de l'écran de connexion — choisie avant qu'un compte existe.
 *  Une exception assumée : `index.html` la relit AUSSI, en toutes lettres,
 *  dans le petit script de démarrage qui pose la langue avant que le premier
 *  module ne soit chargé. Ce script ne peut rien importer ; le banc
 *  agenten-axe-r24-a7 garde ce morceau là, à sa place. */
export const LOGIN_SPRACHE_KEY = "josan_login_lang";
/** Le rôle déjà lu, gardé pour un démarrage hors ligne. Une copie. */
export const PROFIL_OFFLINE_KEY = "josan_profil_offline";
/** 24.09.2026 — QUI, SUR CET APPAREIL, A CONSENTI AU PUSH EN DERNIER.
 *  Une COPIE, comme `josan_profil_offline` : le serveur garde l'abonnement
 *  et tranche ; cette ligne-ci évite seulement de repousser une notification
 *  vers le compte d'avant quand deux personnes se relaient sur un téléphone.
 *  Elle est née le jour même dans `modules/notifications/push.js` et n'était
 *  passée par aucune des deux listes qui nomment les clés du poste — la
 *  diagnose la dénonçait comme une intruse (« 1 Schlüssel außerhalb des
 *  Schemas »), exactement la récidive que ce module existe pour empêcher. */
export const PUSH_INHABER_KEY = "josan:push:inhaber";
/** 01.10.2026 · L5, concept LN digital §3.5 — LE MODE CLIENT EST OUVERT SUR
 *  CET APPAREIL. Ni une décision ni une copie : un VERROU. Le téléphone est
 *  dans la main d'un client, et un rechargement (le geste « tirer pour
 *  rafraîchir » d'un téléphone suffit) ne doit pas lui rendre le profil du
 *  Sakra. La clé dit quel document était présenté et pour quel Sakra ; seule
 *  la sortie du mode (le Sakra se reconnecte, ou se déconnecte) l'efface.
 *  Elle n'est PAS du cache : vider le cache de l'app ne lève pas un verrou,
 *  et `wirdVomCacheGeleert` le sait déjà, puisqu'il ne nomme que ce qui part. */
export const KUNDENMODUS_KEY = "josan:kundenmodus";
/** 14.10.2026 · URGENCE (le propriétaire) — LE MONDE CHOISI À LA PORTE.
 *  « Mitarbeiter » ou « Disposition », l'onglet de l'Anmeldung, lié à
 *  l'adresse saisie (lib/profil-laden.js, `merkbareWelt`). Ni une décision ni
 *  une copie : un VERROU, comme le mode client. Il tient la session dans le
 *  monde choisi à travers un rechargement ; chaque départ, voulu ou subi,
 *  l'efface. Pas du cache : vider le cache ne change pas de monde. */
export const ANMELDE_WELT_KEY = "josan:anmelde-welt";
/** 30.10.2026 · K3-FIX-W1M-RECHTE (Audit 20-K4) — la table des droits lue en
 *  dernier, liée au COMPTE qui l'a lue. Une COPIE, comme le profil hors ligne :
 *  le serveur garde l'original (`role_permissions`). Elle ne sert que hors
 *  ligne ou quand la lecture échoue — sans elle, chaque porte reprenait le
 *  standard du code, c'est-à-dire des menus que le propriétaire a retirés. */
export const RECHTE_STAND_KEY = "josan:rechte-stand";
/** 07.10.2026 · Wortlaut 374 (concept §7.4) — la densité du Wochenplan en
 *  lignes (Übersicht, Normal, Detail), choisie sur CET appareil : un écran de
 *  bureau et un téléphone n'ont pas la même. Une préférence d'affichage, pas
 *  du cache, et rien qu'un autre appareil doive voir. */
export const WOCHENPLAN_DICHTE_KEY = "josan:wochenplan:dichte";
/** 31.10.2026 · r363.6 (Wochenplan am Telefon) — die Ansicht am Telefon :
 *  « tag » (ein Tag im Fokus, die Schichten untereinander) oder « woche »
 *  (die sieben Tage nebeneinander, wie vorher). Eine Anzeige-Vorliebe dieses
 *  Geräts wie die Dichte, kein Cache. */
export const WOCHENPLAN_ANSICHT_KEY = "josan:wochenplan:ansicht";
/** 01.10.2026 · L6, concept LN digital §8 — LE TERRAIN SANS RÉSEAU. Trois
 *  clés de nature différente, et c'est pourquoi elles ne sont PAS du cache :
 *    · la Mappe du jour est une COPIE de lecture, mais datée et liée à un
 *      compte ; elle s'efface à minuit, à la déconnexion et au changement de
 *      compte (lib/unterwegs-mappe.js), pas au vidage du cache ;
 *    · la file des gestes porte des signatures que le serveur n'a pas encore
 *      vues : la vider perdrait une preuve (doctrine B) ;
 *    · le panier garde les gestes écartés par un humain, avec son motif.
 *  Conception : docs/AUTOPILOT/PHASE-L/L6-STOCKAGE-LOCAL-HORS-LIGNE.md. */
export const UNTERWEGS_MAPPE_KEY = "unterwegs:mappe";
export const UNTERWEGS_GESTEN_KEY = "unterwegs:gesten";
export const UNTERWEGS_PAPIERKORB_KEY = "unterwegs:papierkorb";

/** Ce que le poste a DÉCIDÉ — rien d'autre ne le garde. */
export const EINSTELLUNGEN_DES_GERAETS = [UI_LOKAL_KEY, LOGIN_SPRACHE_KEY];

/** Les magasins recopiés du serveur : le cache, au sens propre. */
export const CACHE_PREFIXE = /^(app:|state:|plan:|file:)/i;
/** Et la seule clé isolée qui soit une copie, elle aussi. */
export const CACHE_SCHLUESSEL = [PROFIL_OFFLINE_KEY];

/**
 * Cette clé part-elle quand on vide le cache de l'app ?
 *
 * « App-Cache leeren » promet à l'écran que les données de la base restent :
 * un cache est une copie de ce qui existe ailleurs. Un réglage d'affichage
 * n'existe nulle part ailleurs — il ne peut donc pas être du cache, et le
 * balayage s'arrête devant lui. Sinon, vider le cache remettrait la langue
 * de tout le monde à l'allemand sans l'avoir annoncé.
 *
 * LA RÈGLE EST ÉCRITE À L'ENDROIT : on nomme ce qui PART, jamais ce qui
 * reste. Le balayage d'origine disait l'inverse — il visait `josan` en
 * préfixe, c'est-à-dire tout ce qui porterait ce nom un jour, y compris ce
 * qui n'existait pas encore quand il a été écrit. C'est exactement ainsi
 * qu'il a fini par emporter `josan:anzeige`, née cinq semaines plus tard.
 * Devant une clé inconnue, la bonne réponse d'un effaceur est « non ».
 *
 * NE SONT PAS DU CACHE NON PLUS, et n'ont jamais été visés : `ausstand:*`
 * (des écritures qui n'ont pas encore atteint le serveur — les balayer
 * perdrait du travail saisi), `spiegel:*` et `spiegelstand:*` (le miroir se
 * reconstruit seul), `diag:*` (la seule mémoire des pannes), `v2:*` (dont
 * les brouillons de saisie) et le jeton de session `sb-*`.
 */
export function wirdVomCacheGeleert(schluessel) {
  const k = String(schluessel || "");
  if (EINSTELLUNGEN_DES_GERAETS.includes(k)) return false;
  return CACHE_SCHLUESSEL.includes(k) || CACHE_PREFIXE.test(k);
}
