// ------------------------------------------------------------
//  03.09.2026, R23 · batterie A5/A7/A8 jouee en machine — CE MODULE EST NE
//  D UN DEPLACEMENT, PAS D UNE REECRITURE. La regle vivait dans le corps de
//  `AuthGate` : elle ne lisait aucun etat de React, elle etait seulement
//  INJOUABLE — ce depot n a ni jsdom ni testing-library, donc personne ne
//  pouvait lui donner un vrai objet d erreur, et le tick du 02.09 avait du se
//  rabattre sur la LECTURE du fichier. Elle vit desormais ici, sans aucun
//  import hors du traducteur, comme ses voisines `profil-laden.js` et
//  `sitzung-tot.js` : « une regle qu un test ne peut pas lire est une regle
//  que personne ne relit. » Son corps n a pas bouge d un caractere.
//  Preuve : src/__tests__/agenten-axe-r23-a7-die-panne-beschuldigt-niemanden.test.js
// ------------------------------------------------------------
import { tt } from "../i18n.js";
import { istSpeicherVoll } from "./sitzungsmagazin.js";

// ============================================================
//  02.09.2026, agents — « La connexion accuse la personne dès qu'elle
//  échoue, quelle qu'en soit la cause », et « le message du serveur sort
//  BRUT, en anglais, sur un écran à six langues ».
//  L'objet `error` n'était jamais interrogé — ni status, ni name, ni code :
//  un câble tombé, un compte invité jamais activé et le rate-limit d'auth
//  disaient tous « E-Mail oder Passwort falsch. » Le Teamleiter retapait,
//  se croyait fautif, appelait la Disposition qui ne trouvait rien. Même
//  famille que les n°57 et n°165, qui ont appris cela à cet écran APRÈS la
//  connexion — ici c'est AVANT.
//  La phrase du câble est celle que i18n.js porte déjà dans les six langues
//  (n°165) ; les deux autres étaient en allemand SANS tt(), faute de clef
//  existante — le banc interdisait d'en créer une, la demande partait au
//  module i18n.
//
//  03.09.2026 — PROPRIETAIRE TRANCHE (Q24) : « le plafond de dette compte ce qui
//  est DÛ ». Une phrase que l'écran affiche en allemand à un Polonais est une
//  dette ; la cacher hors de tt() pour garder le banc vert, c'est une dette
//  que le plafond ne compte pas — donc une dette invisible. Les TROIS phrases
//  d'erreur encore en dur (429, compte non activé, service coupé) entrent
//  dans tt() ici et maintenant. Fait mesuré : trois clefs de plus dans
//  l'écran, muettes en fr/en/tr/pl/ro tant que la session n'a pas posé leurs
//  traductions dans i18n.auto.js — c'est pourquoi le plafond nommé des deux
//  bancs (GATE_SCHULD_KEYS et DETTE_PLAFOND) monte de 0 à 3, les trois clefs
//  y étant NOMMÉES. Il retombera à zéro le jour où les traductions seront
//  posées : ⑤bis rougit tant qu'une clef payée reste inscrite à la dette.
//
//  Lecture prudente d'un choix secondaire non tranché : on n'invente aucune
//  clef courte ni aucun regroupement des trois messages en un seul — chaque
//  cause garde sa phrase, car les trois conduites à tenir diffèrent (attendre,
//  ouvrir le lien d'invitation, prévenir l'exploitant).
// ============================================================
export const anmeldeFehlerText = (error) => {
  const st = Number(error && error.status) || 0;
  const wortlaut = `${(error && error.name) || ""} ${(error && error.code) || ""} ${(error && error.message) || ""}`;
  //  23.10.2026 — URGENCE PRODUCTION (voir lib/sitzungsmagazin.js) : le
  //  `QuotaExceededError` du NAVIGATEUR (« … exceeded the quota ») tombait
  //  dans la branche du 402 par le seul mot « quota », et l'écran annonçait un
  //  service coupé pendant que Supabase répondait normalement. Le magasin
  //  plein de CET appareil n'est ni une panne du service ni un mot de passe
  //  faux : il a sa propre phrase, lue AVANT toutes les autres.
  if (istSpeicherVoll(error))
    return tt("Der Speicher dieses Browsers ist voll — das liegt NICHT an deinem Passwort. Bitte den Betreiber informieren.");
  // S081-3 — « PAS DE CONNEXION » REPONDAIT A TOUT CE QUI N'AVAIT PAS DE
  // STATUT. Le `st === 0` passait AVANT les trois autres causes, et `status`
  // manque sur beaucoup d'erreurs de `@supabase/auth-js` : une limite de
  // frequence, un compte non active ou un service coupe s'annoncaient donc
  // « Bitte Internet prüfen » — et la personne allait regarder son wifi
  // pendant que la vraie cause attendait une autre conduite (patienter,
  // ouvrir le lien d'invitation, prevenir l'exploitant). Le MOTIF se lit
  // d'abord ; le `st === 0` nu ne tranche qu'en dernier, quand rien d'autre
  // ne s'est reconnu.
  if (/Retryable|Failed to fetch|NetworkError|fetch/i.test(wortlaut))
    return tt("Dein Konto ist in Ordnung — nur die Verbindung fehlt. Bitte Internet prüfen und erneut versuchen.");
  if (st === 429 || /rate limit|too many|security purposes/i.test(wortlaut))
    // 03.09.2026 — PROPRIETAIRE TRANCHE (Q24) : la phrase entre dans tt(), la dette devient comptable.
    return tt("Zu viele Versuche — bitte einen Moment warten und erneut versuchen.");
  if (/not confirmed|nicht bestätigt/i.test(wortlaut))
    // 03.09.2026 — PROPRIETAIRE TRANCHE (Q24) : idem — un compte non activé se dit dans la langue du lecteur.
    return tt("Dieses Konto ist noch nicht aktiviert — bitte den Einladungslink öffnen.");
  //  03.09.2026, tick R12/A1 — mesuré à l'écran en production : le service
  //  était coupé (402, « Service for this project is restricted …
  //  exceed_egress_quota ») et l'écran répondait « E-Mail oder Passwort
  //  falsch. » à TOUT LE MONDE en même temps. Une panne de service n'est pas
  //  un mot de passe faux : elle frappe les 69 d'un coup, et l'accusation
  //  envoie chacun retaper ce qui n'a jamais été faux — pendant que la vraie
  //  panne n'est signalée par personne. Même famille que les n°57 et n°165.
  if (st === 402 || st >= 500 || /restricted|quota|exceed_egress|spend cap/i.test(wortlaut))   // revue 11.11 (l-revue-d S1) : un 5xx du service d'authentification (« Database error querying schema ») n'est pas un mot de passe faux non plus — même phrase, déjà traduite
    // 03.09.2026 — PROPRIETAIRE TRANCHE (Q24) : la phrase qui frappe les 69 d'un coup
    // est celle qu'il faut le moins laisser en allemand — elle entre dans tt().
    return tt("Der Dienst ist vorübergehend gesperrt — das liegt NICHT an deinem Passwort. Erneutes Eingeben hilft nicht; bitte den Betreiber informieren.");
  // S081-3, suite : le repli reseau, apres les trois causes nommees. Une
  // erreur sans aucun statut et sans aucun mot reconnaissable reste le plus
  // souvent un reseau coupe — mais elle ne prime plus sur ce qui se nomme.
  if (st === 0)
    return tt("Dein Konto ist in Ordnung — nur die Verbindung fehlt. Bitte Internet prüfen und erneut versuchen.");
  return tt("E-Mail oder Passwort falsch.");
};
